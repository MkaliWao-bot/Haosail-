import { readTempCatalog } from '../../server/staffCatalogStore';

interface ServerlessRequest {
  method?: string;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed. Use GET.' });
  }

  try {
    const state = await readTempCatalog();
    return res.status(200).json(state);
  } catch (err) {
    console.error('Vercel /api/staff-catalog error:', err);
    return res.status(500).json({ error: 'Unable to read temporary catalog store.' });
  }
}
