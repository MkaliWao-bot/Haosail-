import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { isGeminiConfigured } from './advisorService';
import { getCatalogMediaById, MACHINERY_UPLOAD_DIR } from './uploadService';

const DATA_DIR =
  process.env.VERCEL === '1'
    ? '/tmp/haosail-data'
    : path.resolve(process.cwd(), 'server', '.data');
const AI_REFS_FILE = path.resolve(DATA_DIR, 'equipment-ai-refs.json');

const ANALYSIS_CACHE_TTL_MS = 10 * 60 * 1000;
const analysisCache = new Map<string, { expiresAt: number; result: EquipmentAnalysisResult }>();

const VALID_CATEGORIES = [
  'woodworking',
  'auto-maintenance',
  'welding-metalworking',
  'construction-concrete',
  'workshop-tools',
] as const;

type ValidCategory = (typeof VALID_CATEGORIES)[number];

const VALID_SUBCATEGORIES: Record<ValidCategory, readonly string[]> = {
  woodworking: [
    'saws',
    'planers-thicknessers',
    'sheet-panel',
    'cnc-shaping',
    'dust-extraction',
    'mortising-drilling',
    'tool-maintenance',
  ],
  'auto-maintenance': [
    'vehicle-lifts',
    'tyre-wheel',
    'wheel-alignment',
    'ac-diagnostics',
    'jacks-hoists',
    'collision-repair',
    'workshop-storage',
    'lubrication',
    'paint-spray-booth',
  ],
  'welding-metalworking': ['welders', 'lathes-drilling', 'cutting-bending'],
  'construction-concrete': [
    'concrete-cutting',
    'compaction',
    'concrete-pouring',
    'concrete-finishing',
    'surface-finishing',
  ],
  'workshop-tools': [
    'material-handling',
    'air-compressors',
    'pumps-water',
    'generators-power',
    'hand-power-tools',
    'pressure-washers',
    'hydraulic-presses',
    'cleaning-vacuums',
  ],
};

const VALID_POWER_SOURCES = [
  '3-phase-400v',
  'corded-230v',
  'engine-manual',
  'cordless-18v',
] as const;

const VALID_FREIGHT_TIERS = [
  'standard-ground',
  'freight-ltl',
  'heavy-freight',
] as const;

export interface EquipmentAnalysisInput {
  imageUrl?: string;
  inlineImageDataUrl?: string;
  fileName?: string;
  machineTitle?: string;
  categoryHint?: string;
}

export interface EquipmentAnalysisResult {
  detectedModelName: string;
  suggestedSku: string;
  subtitle: string;
  category: ValidCategory;
  subCategory: string;
  powerSource: (typeof VALID_POWER_SOURCES)[number];
  freightTier: (typeof VALID_FREIGHT_TIERS)[number];
  motor: string;
  voltage: string;
  amperage: string;
  capacity: string;
  footprint: string;
  weightLbs: number;
  warrantyYears: number;
  estimatedPriceKes: number;
  description: string;
  features: string[];
  includedItems: string[];
  confidenceNote: string;
  visualReferenceSummary: string;
  analyzedImage: boolean;
  analyzedName: boolean;
}

export interface StoredEquipmentAiReference {
  key: string;
  sku: string;
  machineName: string;
  imageUrl: string;
  category: string;
  capacity: string;
  motor: string;
  voltage: string;
  features: string[];
  visualReferenceSummary: string;
  analyzedImage: boolean;
  updatedAtIso: string;
}

export class EquipmentAnalyzeError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function inferMimeFromExt(filePath: string): string | null {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.gif') return 'image/gif';
  return null;
}

function detectMimeFromBuffer(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  const gifSig = buf.subarray(0, 6).toString('ascii');
  if (gifSig === 'GIF87a' || gifSig === 'GIF89a') return 'image/gif';
  return null;
}

function parseInlinePreviewDataUrl(
  rawDataUrl: unknown
): { inlineData: { mimeType: string; data: string }; hash: string } | null {
  if (typeof rawDataUrl !== 'string' || !rawDataUrl.trim()) return null;
  const match = /^data:image\/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=\r\n]+)$/i.exec(
    rawDataUrl.trim()
  );
  if (!match) return null;
  const cleanBase64 = match[2].replace(/[\r\n]/g, '');
  if (cleanBase64.length > 1_200_000) return null;
  const buf = Buffer.from(cleanBase64, 'base64');
  const detectedMime = detectMimeFromBuffer(buf);
  if (!detectedMime || buf.length === 0 || buf.length > 900 * 1024) return null;
  const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 16);
  return {
    inlineData: {
      mimeType: detectedMime,
      data: buf.toString('base64'),
    },
    hash,
  };
}

function isSafeExternalHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.startsWith('[') ||
      /^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function loadEquipmentImagePart(
  imageUrl: string
): Promise<{ inlineData: { mimeType: string; data: string } } | null> {
  const cleanUrl = imageUrl.split('?')[0].trim();
  if (!cleanUrl) return null;

  if (cleanUrl.startsWith('/api/media/')) {
    const mediaId = cleanUrl.slice('/api/media/'.length).split('/')[0]?.trim() || '';
    if (mediaId) {
      const media = await getCatalogMediaById(mediaId);
      if (media && media.buffer.length > 0 && media.buffer.length <= 6 * 1024 * 1024) {
        return {
          inlineData: {
            mimeType: detectMimeFromBuffer(media.buffer) || media.mimeType,
            data: media.buffer.toString('base64'),
          },
        };
      }
    }
    return null;
  }

  const candidatePaths: string[] = [];

  if (cleanUrl.startsWith('/uploads/machinery/')) {
    const baseName = path.basename(cleanUrl);
    if (baseName && baseName !== '.' && baseName !== '..') {
      const candidate = path.resolve(MACHINERY_UPLOAD_DIR, baseName);
      if (candidate.startsWith(MACHINERY_UPLOAD_DIR + path.sep)) {
        candidatePaths.push(candidate);
      }
    }
  } else if (cleanUrl.startsWith('/assets/')) {
    const rel = cleanUrl.slice('/assets/'.length);
    const publicAssetsDir = path.resolve(process.cwd(), 'public', 'assets');
    const srcAssetsDir = path.resolve(process.cwd(), 'src', 'assets');
    const distAssetsDir = path.resolve(process.cwd(), 'dist', 'assets');

    for (const dir of [publicAssetsDir, srcAssetsDir, distAssetsDir]) {
      const candidate = path.resolve(dir, rel);
      if (candidate.startsWith(dir + path.sep)) {
        candidatePaths.push(candidate);
      }
    }

    const baseName = path.basename(cleanUrl);
    if (baseName && !baseName.includes('..')) {
      const srcImagesCandidate = path.resolve(srcAssetsDir, 'images', baseName);
      if (srcImagesCandidate.startsWith(srcAssetsDir + path.sep)) {
        candidatePaths.push(srcImagesCandidate);
      }
    }
  } else if (cleanUrl.startsWith('/src/assets/')) {
    const rel = cleanUrl.slice('/src/assets/'.length);
    const srcAssetsDir = path.resolve(process.cwd(), 'src', 'assets');
    const candidate = path.resolve(srcAssetsDir, rel);
    if (candidate.startsWith(srcAssetsDir + path.sep)) {
      candidatePaths.push(candidate);
    }
  }

  for (const resolvedPath of candidatePaths) {
    const mimeType = inferMimeFromExt(resolvedPath);
    if (!mimeType) continue;
    try {
      const buf = await fs.readFile(resolvedPath);
      if (buf.length > 0 && buf.length <= 6 * 1024 * 1024) {
        return {
          inlineData: {
            mimeType: detectMimeFromBuffer(buf) || mimeType,
            data: buf.toString('base64'),
          },
        };
      }
    } catch {
      // Try next candidate path
    }
  }

  if (isSafeExternalHttpsUrl(imageUrl.trim())) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const res = await fetch(imageUrl.trim(), { signal: controller.signal });
      clearTimeout(timeout);
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer());
        const detectedMime = detectMimeFromBuffer(buf);
        if (detectedMime && buf.length > 0 && buf.length <= 5 * 1024 * 1024) {
          return {
            inlineData: {
              mimeType: detectedMime,
              data: buf.toString('base64'),
            },
          };
        }
      }
    } catch {
      return null;
    }
  }

  return null;
}

export async function readEquipmentAiReferences(): Promise<StoredEquipmentAiReference[]> {
  try {
    const raw = await fs.readFile(AI_REFS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as { items?: Record<string, StoredEquipmentAiReference> };
    if (!parsed.items || typeof parsed.items !== 'object') return [];
    return Object.values(parsed.items).sort(
      (a, b) => Date.parse(b.updatedAtIso || '') - Date.parse(a.updatedAtIso || '')
    );
  } catch {
    return [];
  }
}

export async function saveEquipmentAiReference(entry: {
  sku?: string;
  machineName: string;
  imageUrl?: string;
  category?: string;
  capacity?: string;
  motor?: string;
  voltage?: string;
  features?: string[];
  visualReferenceSummary: string;
  analyzedImage?: boolean;
}): Promise<void> {
  const cleanName = entry.machineName.trim().slice(0, 140);
  if (!cleanName) return;

  const cleanSku = (entry.sku || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 40);
  const keyBase = (cleanSku || cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-')).slice(0, 60);
  if (!keyBase) return;

  await fs.mkdir(DATA_DIR, { recursive: true });

  let existingMap: Record<string, StoredEquipmentAiReference> = {};
  try {
    const raw = await fs.readFile(AI_REFS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as { items?: Record<string, StoredEquipmentAiReference> };
    if (parsed.items && typeof parsed.items === 'object') {
      existingMap = parsed.items;
    }
  } catch {
    existingMap = {};
  }

  existingMap[keyBase] = {
    key: keyBase,
    sku: cleanSku || keyBase.toUpperCase(),
    machineName: cleanName,
    imageUrl: (entry.imageUrl || '').trim().slice(0, 1000),
    category: (entry.category || 'workshop-tools').trim().slice(0, 60),
    capacity: (entry.capacity || '').trim().slice(0, 140),
    motor: (entry.motor || '').trim().slice(0, 120),
    voltage: (entry.voltage || '').trim().slice(0, 100),
    features: Array.isArray(entry.features)
      ? entry.features.map((f) => String(f).trim().slice(0, 140)).filter(Boolean).slice(0, 8)
      : [],
    visualReferenceSummary: entry.visualReferenceSummary.trim().slice(0, 360),
    analyzedImage: Boolean(entry.analyzedImage),
    updatedAtIso: new Date().toISOString(),
  };

  const entries = Object.entries(existingMap).sort(
    ([, a], [, b]) => Date.parse(b.updatedAtIso) - Date.parse(a.updatedAtIso)
  );
  const capped = Object.fromEntries(entries.slice(0, 250));

  const tmpFile = `${AI_REFS_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify({ items: capped }, null, 2), {
    encoding: 'utf-8',
    mode: 0o600,
  });
  await fs.rename(tmpFile, AI_REFS_FILE);
}

const COMPACT_SYSTEM_INSTRUCTION = `Identify this industrial machine for HaoSail Kenya from BOTH the photo and Tool Name. Return concise plain-text JSON only.
Kenya voltage: 230V / Single-Phase 50Hz, 415V / 3-Phase 50Hz, Diesel/Manual, or Cordless 18V/20V.
Valid subCategory by category:
- woodworking: saws, planers-thicknessers, sheet-panel, cnc-shaping, dust-extraction, mortising-drilling, tool-maintenance
- auto-maintenance: vehicle-lifts, tyre-wheel, wheel-alignment, ac-diagnostics, jacks-hoists, collision-repair, workshop-storage, lubrication, paint-spray-booth
- welding-metalworking: welders, lathes-drilling, cutting-bending
- construction-concrete: concrete-cutting, compaction, concrete-pouring, concrete-finishing, surface-finishing
- workshop-tools: material-handling, air-compressors, pumps-water, generators-power, hand-power-tools, pressure-washers, hydraulic-presses, cleaning-vacuums
Keep features to 4 crisp bullet strings, includedItems to 3 items, description to 1-2 short sentences, and visualReferenceSummary to 1 concise sentence combining what is visible + tool name.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    detectedModelName: { type: Type.STRING },
    suggestedSku: { type: Type.STRING },
    subtitle: { type: Type.STRING },
    category: { type: Type.STRING, enum: [...VALID_CATEGORIES] },
    subCategory: { type: Type.STRING },
    powerSource: { type: Type.STRING, enum: [...VALID_POWER_SOURCES] },
    freightTier: { type: Type.STRING, enum: [...VALID_FREIGHT_TIERS] },
    motor: { type: Type.STRING },
    voltage: { type: Type.STRING },
    amperage: { type: Type.STRING },
    capacity: { type: Type.STRING },
    footprint: { type: Type.STRING },
    weightLbs: { type: Type.NUMBER },
    warrantyYears: { type: Type.INTEGER },
    estimatedPriceKes: { type: Type.NUMBER },
    description: { type: Type.STRING },
    features: { type: Type.ARRAY, items: { type: Type.STRING } },
    includedItems: { type: Type.ARRAY, items: { type: Type.STRING } },
    visualReferenceSummary: { type: Type.STRING },
  },
  required: [
    'detectedModelName',
    'suggestedSku',
    'subtitle',
    'category',
    'subCategory',
    'powerSource',
    'freightTier',
    'motor',
    'voltage',
    'amperage',
    'capacity',
    'footprint',
    'weightLbs',
    'warrantyYears',
    'estimatedPriceKes',
    'description',
    'features',
    'includedItems',
    'visualReferenceSummary',
  ],
};

export async function analyzeEquipmentSpecifications(
  input: EquipmentAnalysisInput
): Promise<EquipmentAnalysisResult> {
  if (!isGeminiConfigured()) {
    throw new EquipmentAnalyzeError(
      503,
      'AI Specification Assistant is unavailable (GEMINI_API_KEY is not configured in Settings > Secrets).'
    );
  }

  const imageUrl = typeof input.imageUrl === 'string' ? input.imageUrl.trim() : '';
  const fileName = typeof input.fileName === 'string' ? input.fileName.trim().slice(0, 140) : '';
  const machineTitle =
    typeof input.machineTitle === 'string' ? input.machineTitle.trim().slice(0, 160) : '';
  const categoryHint =
    typeof input.categoryHint === 'string' ? input.categoryHint.trim().slice(0, 60) : '';

  const inlineParsed = parseInlinePreviewDataUrl(input.inlineImageDataUrl);
  const imagePart = inlineParsed
    ? { inlineData: inlineParsed.inlineData }
    : imageUrl
      ? await loadEquipmentImagePart(imageUrl)
      : null;

  if (!imagePart && !machineTitle && !fileName) {
    throw new EquipmentAnalyzeError(
      400,
      'Upload a tool photo or enter the tool name so the AI assistant can read and analyze it.'
    );
  }

  const cacheKey = `${inlineParsed?.hash || imageUrl}::${machineTitle.toLowerCase()}::${fileName.toLowerCase()}`;
  const cached = analysisCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.result;
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const contextLines = [
    machineTitle ? `Tool Name: ${machineTitle}` : 'Tool Name: infer from photo',
    fileName ? `File: ${fileName}` : null,
    categoryHint ? `Division Hint: ${categoryHint}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  const parts = imagePart ? [imagePart, { text: contextLines }] : [{ text: contextLines }];

  const attempts: Array<{
    model: 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen';
    thinkingLevel: ThinkingLevel;
  }> = [
    { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
  ];

  let rawText = '';
  let lastError: unknown = null;

  for (const attempt of attempts) {
    try {
      const response = await ai.models.generateContent({
        model: attempt.model,
        contents: { parts },
        config: {
          systemInstruction: COMPACT_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: attempt.thinkingLevel },
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      });
      rawText = (response.text ?? '').trim();
      if (rawText) break;
    } catch (err: unknown) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
        throw new EquipmentAnalyzeError(
          403,
          'Gemini API key was rejected. Check GEMINI_API_KEY in Settings > Secrets.'
        );
      }
      if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
        throw new EquipmentAnalyzeError(
          429,
          'AI specification quota temporarily reached. Please retry shortly.'
        );
      }
      console.warn(`Fast equipment analyze (${attempt.model}) fallback:`, msg);
    }
  }

  if (!rawText) {
    console.error('Equipment spec analysis failed:', lastError);
    throw new EquipmentAnalyzeError(
      502,
      'Unable to analyze equipment specifications right now. You can edit the fields manually or retry.'
    );
  }

  const parsed = JSON.parse(rawText) as Partial<EquipmentAnalysisResult>;

  const category: ValidCategory = (VALID_CATEGORIES as readonly string[]).includes(
    String(parsed.category)
  )
    ? (parsed.category as ValidCategory)
    : 'workshop-tools';

  const allowedSubs = VALID_SUBCATEGORIES[category];
  const subCategory = allowedSubs.includes(String(parsed.subCategory))
    ? String(parsed.subCategory)
    : allowedSubs[0] || '';

  const powerSource = (VALID_POWER_SOURCES as readonly string[]).includes(
    String(parsed.powerSource)
  )
    ? (parsed.powerSource as (typeof VALID_POWER_SOURCES)[number])
    : '3-phase-400v';

  const freightTier = (VALID_FREIGHT_TIERS as readonly string[]).includes(
    String(parsed.freightTier)
  )
    ? (parsed.freightTier as (typeof VALID_FREIGHT_TIERS)[number])
    : 'freight-ltl';

  const weightLbs = Math.max(
    10,
    Math.min(50000, Math.round(Number(parsed.weightLbs) || 350))
  );
  const warrantyYears = Math.max(1, Math.min(5, Math.round(Number(parsed.warrantyYears) || 2)));
  const estimatedPriceKes = Math.max(
    1500,
    Math.min(50_000_000, Math.round((Number(parsed.estimatedPriceKes) || 185000) / 500) * 500)
  );

  const cleanFeatures = Array.isArray(parsed.features)
    ? parsed.features
        .map((item) => String(item || '').replace(/^[-•*\s]+/, '').trim())
        .filter(Boolean)
        .slice(0, 6)
    : [];

  const cleanIncluded = Array.isArray(parsed.includedItems)
    ? parsed.includedItems
        .map((item) => String(item || '').replace(/^[-•*\s]+/, '').trim())
        .filter(Boolean)
        .slice(0, 5)
    : [];

  const finalModelName = (
    machineTitle ||
    String(parsed.detectedModelName || 'Industrial Machinery Unit')
  ).slice(0, 140);

  const finalSku =
    String(parsed.suggestedSku || 'HS-NEW-101')
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '')
      .slice(0, 40) || 'HS-NEW-101';

  const finalVisualRef = String(
    parsed.visualReferenceSummary ||
      `${finalModelName} (${category}): ${String(parsed.capacity || '')}, ${String(
        parsed.motor || ''
      )}, ${String(parsed.voltage || '')}.`
  ).slice(0, 360);

  const analyzedImage = Boolean(imagePart);
  const analyzedName = Boolean(machineTitle);

  const confidenceNote =
    analyzedImage && analyzedName
      ? `Read photo + "${machineTitle}" and drafted specifications.`
      : analyzedImage
        ? 'Read uploaded tool photo and drafted specifications.'
        : `Drafted specifications from tool name "${machineTitle}".`;

  const result: EquipmentAnalysisResult = {
    detectedModelName: String(parsed.detectedModelName || finalModelName).slice(0, 140),
    suggestedSku: finalSku,
    subtitle: String(parsed.subtitle || 'Industrial commercial workshop machinery').slice(0, 200),
    category,
    subCategory,
    powerSource,
    freightTier,
    motor: String(parsed.motor || '4.0 kW Industrial Induction Motor').slice(0, 100),
    voltage: String(parsed.voltage || '415V / 3-Phase 50Hz').slice(0, 80),
    amperage: String(parsed.amperage || '16A').slice(0, 60),
    capacity: String(parsed.capacity || 'Heavy-Duty Commercial Output').slice(0, 120),
    footprint: String(parsed.footprint || '1450 x 900 x 1150 mm').slice(0, 100),
    weightLbs,
    warrantyYears,
    estimatedPriceKes,
    description: String(parsed.description || '').slice(0, 1500),
    features: cleanFeatures,
    includedItems: cleanIncluded,
    confidenceNote,
    visualReferenceSummary: finalVisualRef,
    analyzedImage,
    analyzedName,
  };

  if (analysisCache.size > 100) {
    const firstKey = analysisCache.keys().next().value;
    if (firstKey) analysisCache.delete(firstKey);
  }
  analysisCache.set(cacheKey, {
    expiresAt: Date.now() + ANALYSIS_CACHE_TTL_MS,
    result,
  });

  // Fire-and-forget reference persistence (does not block API response)
  void saveEquipmentAiReference({
    sku: result.suggestedSku,
    machineName: finalModelName,
    imageUrl,
    category: result.category,
    capacity: result.capacity,
    motor: result.motor,
    voltage: result.voltage,
    features: result.features,
    visualReferenceSummary: result.visualReferenceSummary,
    analyzedImage: result.analyzedImage,
  }).catch(() => {});

  return result;
}
