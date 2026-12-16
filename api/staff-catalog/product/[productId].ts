import { invalidateOrderCatalogCache } from '../../../server/orderService';
import {
  deleteTempCatalogProduct,
  TempCatalogError,
  updateTempCatalogProduct,
} from '../../../server/staffCatalogStore';
import { UploadApiError, verifyAdminCaller } from '../../../server/uploadService';

interface ServerlessRequest {
  method?: string;
  url?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  const rawParam = req.query?.productId;
  const productId =
    typeof rawParam === 'string'
      ? rawParam
      : Array.isArray(rawParam)
        ? rawParam[0] || ''
        : (req.url || '').split('?')[0].split('/').filter(Boolean).pop() || '';

  if (req.method === 'PUT') {
    try {
      const caller = await verifyAdminCaller(req.headers?.authorization);
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;
      const record = await updateTempCatalogProduct(
        productId,
        body,
        caller.email || caller.uid
      );
      invalidateOrderCatalogCache();
      return res.status(200).json({ ok: true, record });
    } catch (err: unknown) {
      if (err instanceof UploadApiError || err instanceof TempCatalogError) {
        return res.status(err.status).json({ error: err.message });
      }
      console.error('Vercel PUT /api/staff-catalog/product/[productId] error:', err);
      return res.status(500).json({ error: 'Unable to update equipment details.' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      await verifyAdminCaller(req.headers?.authorization);
      await deleteTempCatalogProduct(productId);
      invalidateOrderCatalogCache();
      return res.status(200).json({ ok: true });
    } catch (err: unknown) {
      if (err instanceof UploadApiError || err instanceof TempCatalogError) {
        return res.status(err.status).json({ error: err.message });
      }
      console.error('Vercel DELETE /api/staff-catalog/product/[productId] error:', err);
      return res.status(500).json({ error: 'Unable to delete equipment from temporary catalog.' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed. Use PUT or DELETE.' });
}
