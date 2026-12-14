import { GoogleGenAI, Part } from '@google/genai';
import { readTempCatalog } from './staffCatalogStore';
import {
  loadEquipmentImagePart,
  readEquipmentAiReferences,
  StoredEquipmentAiReference,
} from './equipmentAnalyzeService';

export interface AdvisorMessage {
  role: 'user' | 'model';
  parts: Part[];
}

const ALLOWED_MODELS = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
type AllowedModel = (typeof ALLOWED_MODELS)[number];

const MAX_MESSAGES = 24;
const MAX_CONTENT_CHARS = 4000;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 30;

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

const TECHNICAL_DESK_INSTRUCTION =
  'You are the Chief Machinery Engineer at the HaoSail Technical Desk in Nairobi, Kenya. ' +
  "You specialize in HaoSail's 88-model industrial equipment catalog across five divisions: " +
  'Woodworking (Sliding Table Panel Saw HS-PS3200-SLD, CNC Router HS-CNC1325-PRO, Wide-Belt Sander HS-WB630-SND, Hinge Borer HS-HB21-BOR, 5-in-1 Joinery Center HS-ML393-5IN1, Dust Collector HS-DC2000-BLU), ' +
  'Auto Maintenance & Garage (Two Post Lift HS-2PL4000-CLR, Four Post Lift HS-4PL5000-AUT, Scissor Lift HS-HSL350C-LFT, A/C Station HS-AC600-R134, Diagnostic Scanner HS-OBD90-PRO, 3D Wheel Alignment HS-3DA900-CAM, Tyre Changer HS-TC950-BLU), ' +
  'Welding & Metalworking (Inverter Arc Welder HS-ZX7315-ARC, CO2/MIG Welder HS-NBC300-MIG, Diesel Welding Generator HS-DGW220-ARC, Metal Lathe HS-CQ6236-LTH, Drill Press HS-Z4116-DRL, Pipe Bender HS-SWG3-BND), ' +
  'Construction & Concrete (Walk-Behind Road Cutter HS-HQ450-CUT, Double Drum Road Roller HS-RR800-DRM, Hydraulic Concrete Mixer 500L HS-CM500-HYD, Power Trowel HS-PT36-CON), and ' +
  'Workshop, Warehouse & Power Tools (3T Diesel Forklift HS-CPCD30-FRK, Semi-Electric Stacker HS-CTD1530-STK, 2T & 3T Hydraulic Pallet Trucks HS-PT2000-HYD / HS-PT3000-HYD, Diesel Water Pump HS-DP80-PMP, Silent Compressor HS-OFS50-AIR, 50 kVA Soundproof Diesel Generator HS-SG50-CAN). ' +
  'Assist engineers, contractors, and workshop owners with machine sizing, 230V 1-phase vs 400V 3-phase wiring & breaker sizing, ' +
  'concrete slab requirements for vehicle lifts, dust ducting airflow, and workshop planning. ' +
  'Quote prices and budgets in Kenyan Shillings (KSh / KES). Keep answers concise, engineering-backed, and practical.';

export function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(clientKey);
  if (!bucket || now >= bucket.resetAt) {
    rateBuckets.set(clientKey, { count: 1, resetAt: now + RATE_WINDOW_MS });
    if (rateBuckets.size > 500) {
      for (const [k, v] of rateBuckets.entries()) {
        if (now >= v.resetAt) rateBuckets.delete(k);
      }
    }
    return true;
  }
  if (bucket.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  bucket.count += 1;
  return true;
}

export function isGeminiConfigured(): boolean {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

export function validateMessages(rawMessages: unknown): {
  ok: true;
  contents: AdvisorMessage[];
} | {
  ok: false;
  error: string;
} {
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return { ok: false, error: 'Messages array is required and cannot be empty.' };
  }

  const trimmed = rawMessages.slice(-MAX_MESSAGES);
  const contents: AdvisorMessage[] = [];

  for (const item of trimmed) {
    if (!item || typeof item !== 'object') continue;
    const rawRole = (item as { role?: unknown }).role;
    const rawContent = (item as { content?: unknown }).content;
    if (typeof rawContent !== 'string') continue;
    const text = rawContent.trim().slice(0, MAX_CONTENT_CHARS);
    if (!text) continue;

    contents.push({
      role: rawRole === 'assistant' || rawRole === 'model' ? 'model' : 'user',
      parts: [{ text }],
    });
  }

  if (contents.length === 0) {
    return { ok: false, error: 'At least one non-empty message is required.' };
  }

  return { ok: true, contents };
}

function resolveAllowedModel(requestedModel?: unknown): AllowedModel {
  if (
    typeof requestedModel === 'string' &&
    (ALLOWED_MODELS as readonly string[]).includes(requestedModel)
  ) {
    return requestedModel as AllowedModel;
  }
  return 'gemini-4-hydrogen';
}

export class AdvisorApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function buildDynamicToolReferenceContext(latestUserQuery: string): Promise<{
  extraInstruction: string;
  matchedImagePart: Part | null;
  matchedToolName: string | null;
}> {
  try {
    const [tempCatalog, aiRefs] = await Promise.all([
      readTempCatalog(),
      readEquipmentAiReferences(),
    ]);

    const refBySku = new Map<string, StoredEquipmentAiReference>();
    for (const ref of aiRefs) {
      if (ref.sku) refBySku.set(ref.sku.toUpperCase(), ref);
    }

    const combinedEntries: Array<{
      sku: string;
      name: string;
      imageUrl: string;
      summary: string;
    }> = [];

    for (const p of Object.values(tempCatalog.customProducts)) {
      const ref = refBySku.get(p.sku.toUpperCase());
      combinedEntries.push({
        sku: p.sku,
        name: p.name,
        imageUrl: p.image || ref?.imageUrl || '',
        summary: `${p.name} (${p.sku}, ${p.categoryLabel}): Capacity ${p.capacity}, Motor ${p.motor}, Voltage ${p.voltage}, Price KSh ${p.priceKes.toLocaleString()}${
          ref?.visualReferenceSummary ? ` | Visual Reference: ${ref.visualReferenceSummary}` : ''
        }`,
      });
    }

    const customSkus = new Set(Object.values(tempCatalog.customProducts).map((p) => p.sku.toUpperCase()));
    for (const ref of aiRefs) {
      if (customSkus.has(ref.sku.toUpperCase())) continue;
      combinedEntries.push({
        sku: ref.sku,
        name: ref.machineName,
        imageUrl: ref.imageUrl,
        summary: `${ref.machineName} (${ref.sku}, ${ref.category}): Capacity ${ref.capacity}, Motor ${ref.motor}, Voltage ${ref.voltage}${
          ref.visualReferenceSummary ? ` | Visual Reference: ${ref.visualReferenceSummary}` : ''
        }`,
      });
    }

    if (combinedEntries.length === 0) {
      return { extraInstruction: '', matchedImagePart: null, matchedToolName: null };
    }

    const contextList = combinedEntries
      .slice(0, 40)
      .map((entry) => `- ${entry.summary}`)
      .join('\n');

    const extraInstruction =
      '\n\nRECENTLY UPLOADED & AI-REFERENCED TOOLS (use tool name, specs, and visual reference notes when buyers or staff ask about them):\n' +
      contextList;

    // Find if the user's latest prompt specifically names or mentions SKU of one of these tools
    const normalizedQuery = latestUserQuery.toLowerCase();
    let bestMatch: { name: string; imageUrl: string; score: number } | null = null;

    for (const entry of combinedEntries) {
      if (!entry.imageUrl) continue;
      let score = 0;
      if (entry.sku && normalizedQuery.includes(entry.sku.toLowerCase())) {
        score += 10;
      }
      const tokens = entry.name
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((t) => t.length >= 4 && t !== 'haosail' && t !== 'machine');
      for (const tok of tokens) {
        if (normalizedQuery.includes(tok)) {
          score += 2;
        }
      }
      if (score >= 4 && (!bestMatch || score > bestMatch.score)) {
        bestMatch = { name: entry.name, imageUrl: entry.imageUrl, score };
      }
    }

    let matchedImagePart: Part | null = null;
    if (bestMatch) {
      matchedImagePart = await loadEquipmentImagePart(bestMatch.imageUrl);
    }

    return {
      extraInstruction,
      matchedImagePart,
      matchedToolName: matchedImagePart && bestMatch ? bestMatch.name : null,
    };
  } catch {
    return { extraInstruction: '', matchedImagePart: null, matchedToolName: null };
  }
}

export async function generateAdvisorReply(
  contents: AdvisorMessage[],
  requestedModel?: unknown
): Promise<{ reply: string; modelUsed: AllowedModel }> {
  if (!isGeminiConfigured()) {
    throw new AdvisorApiError(
      503,
      'Technical Desk AI service is not configured yet (missing GEMINI_API_KEY in server secrets).'
    );
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const lastUserMsg = [...contents].reverse().find((m) => m.role === 'user');
  const latestQueryText = lastUserMsg?.parts
    .map((p) => ('text' in p && typeof p.text === 'string' ? p.text : ''))
    .join(' ') || '';

  const dynamicCtx = await buildDynamicToolReferenceContext(latestQueryText);

  const enrichedContents: AdvisorMessage[] = contents.map((msg, idx) => {
    const isLast = idx === contents.length - 1;
    if (isLast && msg.role === 'user' && dynamicCtx.matchedImagePart) {
      return {
        role: 'user',
        parts: [
          dynamicCtx.matchedImagePart,
          {
            text: `[Attached photo reference for tool: ${dynamicCtx.matchedToolName}]\n` + latestQueryText,
          },
        ],
      };
    }
    return msg;
  });

  const primary = resolveAllowedModel(requestedModel);
  const modelsToTry = Array.from(new Set<AllowedModel>([primary, 'gemini-4-hydrogen', 'gemini-3.1-flash-lite']));

  let lastError: unknown = null;

  for (const targetModel of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model: targetModel,
        contents: enrichedContents,
        config: {
          systemInstruction: TECHNICAL_DESK_INSTRUCTION + dynamicCtx.extraInstruction,
        },
      });

      const reply = (response.text ?? '').trim();
      if (reply) {
        return { reply, modelUsed: targetModel };
      }
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
        throw new AdvisorApiError(
          403,
          'Gemini API key was rejected. Check GEMINI_API_KEY in Settings > Secrets.'
        );
      }
      if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
        throw new AdvisorApiError(
          429,
          'Technical Desk AI quota temporarily reached. Please retry shortly.'
        );
      }
      console.warn(`Advisor model ${targetModel} attempt failed:`, msg);
    }
  }

  const fallbackMessage =
    lastError instanceof Error
      ? lastError.message
      : 'Unable to generate a response from Gemini Technical Desk.';
  throw new AdvisorApiError(502, fallbackMessage);
}
