import { saveEquipmentAiReference } from '../../server/equipmentAnalyzeService';
import { UploadApiError, verifyAdminCaller } from '../../server/uploadService';

interface ServerlessRequest {
  method?: string;
  body?: {
    sku?: string;
    machineName?: string;
    imageUrl?: string;
    category?: string;
    capacity?: string;
    motor?: string;
    voltage?: string;
    features?: string[];
    visualReferenceSummary?: string;
    analyzedImage?: boolean;
  };
  headers?: Record<string, string | string[] | undefined>;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    await verifyAdminCaller(req.headers?.authorization);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    if (!body.machineName || typeof body.machineName !== 'string' || !body.machineName.trim()) {
      return res.status(400).json({ error: 'machineName is required.' });
    }
    await saveEquipmentAiReference({
      sku: body.sku,
      machineName: body.machineName,
      imageUrl: body.imageUrl,
      category: body.category,
      capacity: body.capacity,
      motor: body.motor,
      voltage: body.voltage,
      features: Array.isArray(body.features) ? body.features : [],
      visualReferenceSummary:
        typeof body.visualReferenceSummary === 'string' && body.visualReferenceSummary.trim()
          ? body.visualReferenceSummary
          : `${body.machineName.trim()} (${body.category || 'machinery'}): ${body.capacity || ''}, ${
              body.motor || ''
            }`,
      analyzedImage: Boolean(body.analyzedImage),
    });
    return res.status(200).json({ ok: true });
  } catch (err: unknown) {
    if (err instanceof UploadApiError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Vercel /api/equipment/reference error:', err);
    return res.status(500).json({ error: 'Unable to save equipment AI reference.' });
  }
}
