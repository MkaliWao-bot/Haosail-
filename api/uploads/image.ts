import { checkRateLimit } from '../../server/advisorService';
import {
  saveBase64MachineImage,
  UploadApiError,
  verifyAdminCaller,
} from '../../server/uploadService';

interface ServerlessRequest {
  method?: string;
  body?: { dataUrlOrBase64?: unknown };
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

  if (!checkRateLimit(`uploads:${clientIp}`)) {
    return res.status(429).json({ error: 'Too many upload requests. Please wait a moment.' });
  }

  try {
    await verifyAdminCaller(req.headers?.authorization);
    const saved = await saveBase64MachineImage(
      req.body?.dataUrlOrBase64,
      req.headers?.authorization
    );
    return res.status(201).json(saved);
  } catch (err: unknown) {
    if (err instanceof UploadApiError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Vercel /api/uploads/image error:', err);
    return res.status(500).json({ error: 'Unable to save uploaded image.' });
  }
}
