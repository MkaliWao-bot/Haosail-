import { checkRateLimit } from '../../server/advisorService';
import { claimInitialTempStaffPasscode, StaffAuthError } from '../../server/staffAuthService';

interface ServerlessRequest {
  method?: string;
  body?: { passcode?: unknown; staffName?: unknown };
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

  if (!checkRateLimit(`staff-auth:${clientIp}`)) {
    return res.status(429).json({ error: 'Too many attempts. Please wait a minute and try again.' });
  }

  try {
    const session = await claimInitialTempStaffPasscode(req.body?.passcode, req.body?.staffName);
    return res.status(201).json(session);
  } catch (err: unknown) {
    if (err instanceof StaffAuthError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Vercel /api/staff-auth/claim error:', err);
    return res.status(500).json({ error: 'Unable to configure temporary staff passcode.' });
  }
}
