import { getTempStaffAuthStatus } from '../../server/staffAuthService';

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
    const status = await getTempStaffAuthStatus();
    return res.status(200).json(status);
  } catch (err) {
    console.error('Vercel /api/staff-auth/status error:', err);
    return res.status(500).json({ error: 'Unable to check temporary staff login status.' });
  }
}
