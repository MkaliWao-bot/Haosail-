import { invalidateOrderCatalogCache } from '../../../server/orderService';
import { deleteTempCatalogOverride, TempCatalogError } from '../../../server/staffCatalogStore';
import { UploadApiError, verifyAdminCaller } from '../../../server/uploadService';

interface ServerlessRequest {
  method?: string;
  url?: string;
  query?: Record<string, string | string[] | undefined>;
  headers?: Record<string, string | string[] | undefined>;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed. Use DELETE.' });
  }

  const rawParam = req.query?.productId;
  const productId =
    typeof rawParam === 'string'
      ? rawParam
      : Array.isArray(rawParam)
        ? rawParam[0] || ''
        : (req.url || '').split('?')[0].split('/').filter(Boolean).pop() || '';

  try {
    await verifyAdminCaller(req.headers?.authorization);
    await deleteTempCatalogOverride(productId);
    invalidateOrderCatalogCache();
    return res.status(200).json({ ok: true });
  } catch (err: unknown) {
    if (err instanceof UploadApiError || err instanceof TempCatalogError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Vercel /api/staff-catalog/override/[productId] error:', err);
    return res.status(500).json({ error: 'Unable to clear catalog override.' });
  }
}
