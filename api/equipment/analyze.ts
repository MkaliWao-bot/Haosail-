import { checkRateLimit } from '../../server/advisorService';
import {
  analyzeEquipmentSpecifications,
  EquipmentAnalyzeError,
} from '../../server/equipmentAnalyzeService';
import { UploadApiError, verifyAdminCaller } from '../../server/uploadService';

interface ServerlessRequest {
  method?: string;
  body?: {
    imageUrl?: string;
    inlineImageDataUrl?: string;
    fileName?: string;
    machineTitle?: string;
    categoryHint?: string;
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

  const forwarded = req.headers?.['x-forwarded-for'];
  const clientIp = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : 'vercel-client';

  if (!checkRateLimit(`analyze:${clientIp}`)) {
    return res
      .status(429)
      .json({ error: 'Too many specification analysis requests. Please wait a moment.' });
  }

  try {
    await verifyAdminCaller(req.headers?.authorization);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const result = await analyzeEquipmentSpecifications({
      imageUrl: body.imageUrl,
      inlineImageDataUrl: body.inlineImageDataUrl,
      fileName: body.fileName,
      machineTitle: body.machineTitle,
      categoryHint: body.categoryHint,
    });
    return res.status(200).json(result);
  } catch (err: unknown) {
    if (err instanceof UploadApiError || err instanceof EquipmentAnalyzeError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Vercel /api/equipment/analyze error:', err);
    return res
      .status(500)
      .json({ error: 'Unable to analyze equipment specifications right now.' });
  }
}
