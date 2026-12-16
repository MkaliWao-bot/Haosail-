import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

const DATA_DIR =
  process.env.VERCEL === '1'
    ? '/tmp/haosail-data'
    : path.resolve(process.cwd(), 'server', '.data');
const PASSCODE_FILE = path.resolve(DATA_DIR, 'staff-passcode.json');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32);

function getSessionSigningKey(): Buffer {
  const envSecret = (process.env.STAFF_SESSION_SECRET || '').trim();
  if (envSecret.length >= 16) {
    return crypto.createHash('sha256').update(envSecret).digest();
  }
  return EPHEMERAL_SESSION_SECRET;
}

interface StoredPasscodeRecord {
  saltHex: string;
  hashHex: string;
  claimedAt: string;
  claimedByLabel: string;
}

export interface TempStaffTokenClaims {
  sub: 'temp-staff';
  staffName: string;
  roleLabel: string;
  iat: number;
  exp: number;
}

export interface TempStaffAuthStatus {
  configured: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
}

export class StaffAuthError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function getEnvTempPasscode(): string {
  return (process.env.STAFF_TEMP_PASSCODE || '').trim();
}

async function readStoredPasscode(): Promise<StoredPasscodeRecord | null> {
  try {
    const raw = await fs.readFile(PASSCODE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoredPasscodeRecord>;
    if (
      typeof parsed.saltHex === 'string' &&
      typeof parsed.hashHex === 'string' &&
      /^[0-9a-f]{32}$/i.test(parsed.saltHex) &&
      /^[0-9a-f]{128}$/i.test(parsed.hashHex)
    ) {
      return {
        saltHex: parsed.saltHex,
        hashHex: parsed.hashHex,
        claimedAt: typeof parsed.claimedAt === 'string' ? parsed.claimedAt : new Date().toISOString(),
        claimedByLabel:
          typeof parsed.claimedByLabel === 'string' ? parsed.claimedByLabel : 'Operations Lead',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getTempStaffAuthStatus(): Promise<TempStaffAuthStatus> {
  if (getEnvTempPasscode()) {
    return { configured: true, mode: 'env' };
  }
  const stored = await readStoredPasscode();
  if (stored) {
    return { configured: true, mode: 'claimed' };
  }
  return { configured: false, mode: 'unclaimed' };
}

function sanitizeStaffName(rawName?: unknown): string {
  if (typeof rawName !== 'string') return 'HaoSail Yard Staff';
  const cleaned = rawName.replace(/[\r\n\t<>]/g, ' ').trim().slice(0, 60);
  return cleaned || 'HaoSail Yard Staff';
}

function issueTempStaffToken(staffName: string): {
  token: string;
  staffName: string;
  roleLabel: string;
  expiresAt: number;
} {
  const now = Date.now();
  const expiresAt = now + SESSION_TTL_MS;
  const claims: TempStaffTokenClaims = {
    sub: 'temp-staff',
    staffName,
    roleLabel: 'Temporary Staff Session',
    iat: now,
    exp: expiresAt,
  };
  const payloadB64 = Buffer.from(JSON.stringify(claims), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSigningKey())
    .update(payloadB64)
    .digest('base64url');

  return {
    token: `hsstaff.${payloadB64}.${sig}`,
    staffName: claims.staffName,
    roleLabel: claims.roleLabel,
    expiresAt,
  };
}

export function verifyTempStaffBearerToken(
  bearerHeader?: string | string[]
): TempStaffTokenClaims | null {
  const raw = Array.isArray(bearerHeader) ? bearerHeader[0] : bearerHeader;
  if (!raw || !raw.startsWith('Bearer ')) return null;
  const token = raw.slice('Bearer '.length).trim();
  if (!token.startsWith('hsstaff.')) return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSigB64 = crypto
    .createHmac('sha256', getSessionSigningKey())
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64, 'utf-8');
  const expectedBuf = Buffer.from(expectedSigB64, 'utf-8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf-8')
    ) as Partial<TempStaffTokenClaims>;
    if (
      parsed.sub !== 'temp-staff' ||
      typeof parsed.staffName !== 'string' ||
      typeof parsed.exp !== 'number' ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return {
      sub: 'temp-staff',
      staffName: sanitizeStaffName(parsed.staffName),
      roleLabel: 'Temporary Staff Session',
      iat: typeof parsed.iat === 'number' ? parsed.iat : Date.now(),
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export async function claimInitialTempStaffPasscode(
  passcodeInput: unknown,
  staffNameInput?: unknown
): Promise<{
  token: string;
  staffName: string;
  roleLabel: string;
  expiresAt: number;
}> {
  if (getEnvTempPasscode()) {
    throw new StaffAuthError(
      409,
      'Temporary staff passcode is already configured via server environment.'
    );
  }

  const existing = await readStoredPasscode();
  if (existing) {
    throw new StaffAuthError(
      409,
      'A temporary staff passcode has already been set. Sign in with that passcode.'
    );
  }

  if (typeof passcodeInput !== 'string') {
    throw new StaffAuthError(400, 'Enter a valid temporary staff passcode.');
  }
  const passcode = passcodeInput.trim();
  if (passcode.length < 6 || passcode.length > 128) {
    throw new StaffAuthError(
      400,
      'Temporary staff passcode must be between 6 and 128 characters.'
    );
  }

  const staffName = sanitizeStaffName(staffNameInput);
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(passcode, salt, 64);

  await fs.mkdir(DATA_DIR, { recursive: true });
  const record: StoredPasscodeRecord = {
    saltHex: salt.toString('hex'),
    hashHex: derived.toString('hex'),
    claimedAt: new Date().toISOString(),
    claimedByLabel: staffName,
  };

  try {
    await fs.writeFile(PASSCODE_FILE, JSON.stringify(record, null, 2), {
      encoding: 'utf-8',
      flag: 'wx',
      mode: 0o600,
    });
  } catch (err: unknown) {
    if ((err as { code?: string })?.code === 'EEXIST') {
      throw new StaffAuthError(
        409,
        'A temporary staff passcode has already been set. Sign in with that passcode.'
      );
    }
    throw err;
  }

  return issueTempStaffToken(staffName);
}

export async function loginWithTempStaffPasscode(
  passcodeInput: unknown,
  staffNameInput?: unknown
): Promise<{
  token: string;
  staffName: string;
  roleLabel: string;
  expiresAt: number;
}> {
  if (typeof passcodeInput !== 'string' || !passcodeInput.trim()) {
    throw new StaffAuthError(400, 'Enter the temporary staff passcode.');
  }
  const candidate = passcodeInput.trim();
  const staffName = sanitizeStaffName(staffNameInput);

  const envPasscode = getEnvTempPasscode();
  if (envPasscode) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPasscode).digest();
    if (!crypto.timingSafeEqual(a, b)) {
      throw new StaffAuthError(401, 'Incorrect temporary staff passcode.');
    }
    return issueTempStaffToken(staffName);
  }

  const stored = await readStoredPasscode();
  if (!stored) {
    throw new StaffAuthError(
      404,
      'No temporary staff passcode has been set yet. Create one in the setup form first.'
    );
  }

  const saltBuf = Buffer.from(stored.saltHex, 'hex');
  const storedHashBuf = Buffer.from(stored.hashHex, 'hex');
  const candidateHashBuf = crypto.scryptSync(candidate, saltBuf, 64);

  if (
    candidateHashBuf.length !== storedHashBuf.length ||
    !crypto.timingSafeEqual(candidateHashBuf, storedHashBuf)
  ) {
    throw new StaffAuthError(401, 'Incorrect temporary staff passcode.');
  }

  return issueTempStaffToken(staffName);
}
