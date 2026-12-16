import { verifyTempStaffBearerToken } from '../../server/staffAuthService';

interface ServerlessRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
}

export default function handler(req: ServerlessRequest, res: ServerlessResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed. Use GET.' });
  }

  const claims = verifyTempStaffBearerToken(req.headers?.authorization);
  if (!claims) {
    return res.status(401).json({ active: false, error: 'Invalid or expired staff session.' });
  }
  return res.status(200).json({
    active: true,
    staffName: claims.staffName,
    roleLabel: claims.roleLabel,
    expiresAt: claims.exp,
  });
}
