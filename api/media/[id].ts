import { getCatalogMediaById } from '../../server/uploadService';

interface ServerlessRequest {
  method?: string;
  url?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
  send: (body: unknown) => void;
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed. Use GET.' });
  }

  const rawParam = req.query?.id;
  const mediaId =
    typeof rawParam === 'string'
      ? rawParam
      : Array.isArray(rawParam)
        ? rawParam[0] || ''
        : (req.url || '').split('?')[0].split('/').filter(Boolean).pop() || '';

  try {
    const media = await getCatalogMediaById(mediaId);
    if (!media) {
      return res.status(404).json({ error: 'Media asset not found.' });
    }

    res.setHeader('Content-Type', media.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(200).send(media.buffer);
  } catch (err) {
    console.error('Vercel /api/media/[id] error:', err);
    return res.status(500).json({ error: 'Unable to load media asset.' });
  }
}
