import { invalidateOrderCatalogCache } from '../../server/orderService';
import { saveTempCatalogOverride, TempCatalogError } from '../../server/staffCatalogStore';
import { UploadApiError, verifyAdminCaller } from '../../server/uploadService';

interface ServerlessRequest {
  method?: string;
  body?: unknown;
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
    const caller = await verifyAdminCaller(req.headers?.authorization);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const record = await saveTempCatalogOverride(body, caller.email || caller.uid);
    invalidateOrderCatalogCache();
    return res.status(200).json({ ok: true, record });
  } catch (err: unknown) {
    if (err instanceof UploadApiError || err instanceof TempCatalogError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Vercel /api/staff-catalog/override error:', err);
    return res.status(500).json({ error: 'Unable to save catalog override.' });
  }
}
