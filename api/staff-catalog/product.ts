import { invalidateOrderCatalogCache } from '../../server/orderService';
import { createTempCatalogProduct, TempCatalogError } from '../../server/staffCatalogStore';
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
    const record = await createTempCatalogProduct(body, caller.email || caller.uid);
    invalidateOrderCatalogCache();
    return res.status(201).json({ ok: true, productId: record.productId, record });
  } catch (err: unknown) {
    if (err instanceof UploadApiError || err instanceof TempCatalogError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Vercel /api/staff-catalog/product error:', err);
    return res.status(500).json({ error: 'Unable to add equipment to temporary catalog.' });
  }
}
