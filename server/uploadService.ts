import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import firebaseConfig from '../firebase-applet-config.json';
import { verifyFirebaseIdToken } from './orderService';
import { verifyTempStaffBearerToken } from './staffAuthService';

const BOOTSTRAP_ADMIN_EMAIL = 'felitexcyber001@gmail.com';
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB max stored image size
const MAX_DRIVE_SOURCE_BYTES = 15 * 1024 * 1024;

export const UPLOAD_ROOT_DIR = path.resolve(process.cwd(), 'public', 'uploads');
export const MACHINERY_UPLOAD_DIR = path.resolve(UPLOAD_ROOT_DIR, 'machinery');

export class UploadApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export interface VerifiedAdminCaller {
  uid: string;
  email?: string;
}

export async function ensureUploadDirectories(): Promise<void> {
  await fs.mkdir(MACHINERY_UPLOAD_DIR, { recursive: true });
}

export async function verifyAdminCaller(
  bearerHeader?: string | string[]
): Promise<VerifiedAdminCaller> {
  const raw = Array.isArray(bearerHeader) ? bearerHeader[0] : bearerHeader;
  if (!raw || !raw.startsWith('Bearer ')) {
    throw new UploadApiError(401, 'Sign in as an Administrator or Staff member to upload images.');
  }

  const tempClaims = verifyTempStaffBearerToken(raw);
  if (tempClaims) {
    return {
      uid: `temp_staff:${tempClaims.staffName}`,
      email: tempClaims.staffName,
    };
  }

  const verified = await verifyFirebaseIdToken(raw);
  if (!verified) {
    throw new UploadApiError(401, 'Invalid or expired authentication session. Please sign in again.');
  }

  if (verified.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL) {
    return verified;
  }

  const idToken = raw.slice('Bearer '.length).trim();
  const dbId =
    (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId || '(default)';
  const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    firebaseConfig.projectId
  )}/databases/${encodeURIComponent(dbId)}/documents/admins/${encodeURIComponent(verified.uid)}`;

  try {
    const res = await fetch(docUrl, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
    if (!res.ok) {
      throw new UploadApiError(
        403,
        'Staff or Root Administrator access is required to upload machinery photos.'
      );
    }
    const docData = (await res.json()) as {
      fields?: { uid?: { stringValue?: string } };
    };
    if (docData.fields?.uid?.stringValue !== verified.uid) {
      throw new UploadApiError(403, 'Administrator record mismatch.');
    }
    return verified;
  } catch (err) {
    if (err instanceof UploadApiError) throw err;
    throw new UploadApiError(403, 'Unable to verify Administrator permissions.');
  }
}

function detectImageFormatFromMagicBytes(
  buf: Buffer
): { ext: 'jpg' | 'png' | 'webp' | 'gif'; mimeType: string } | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: 'jpg', mimeType: 'image/jpeg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { ext: 'png', mimeType: 'image/png' };
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mimeType: 'image/webp' };
  }

  // GIF: GIF87a or GIF89a
  const gifSig = buf.subarray(0, 6).toString('ascii');
  if (gifSig === 'GIF87a' || gifSig === 'GIF89a') {
    return { ext: 'gif', mimeType: 'image/gif' };
  }

  return null;
}

export async function saveValidatedImageBuffer(
  buffer: Buffer
): Promise<{ url: string; mimeType: string; bytes: number }> {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new UploadApiError(400, 'Uploaded image payload is empty.');
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new UploadApiError(
      413,
      'Image exceeds the 5 MB limit after optimization. Please choose a smaller image.'
    );
  }

  const detected = detectImageFormatFromMagicBytes(buffer);
  if (!detected) {
    throw new UploadApiError(
      400,
      'Unsupported image format. Upload a JPG, PNG, WebP, or GIF image.'
    );
  }

  await ensureUploadDirectories();
  const filename = `mach_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${detected.ext}`;
  const targetPath = path.resolve(MACHINERY_UPLOAD_DIR, filename);

  if (!targetPath.startsWith(MACHINERY_UPLOAD_DIR + path.sep)) {
    throw new UploadApiError(400, 'Invalid destination path.');
  }

  await fs.writeFile(targetPath, buffer);
  return {
    url: `/uploads/machinery/${filename}`,
    mimeType: detected.mimeType,
    bytes: buffer.length,
  };
}

export async function saveBase64MachineImage(
  rawPayload: unknown
): Promise<{ url: string; mimeType: string; bytes: number }> {
  if (typeof rawPayload !== 'string' || !rawPayload.trim()) {
    throw new UploadApiError(400, 'Image data payload is required.');
  }

  const trimmed = rawPayload.trim();
  const dataUriMatch = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\r\n]+)$/.exec(
    trimmed
  );
  const base64Body = dataUriMatch ? dataUriMatch[2] : trimmed;

  if (!/^[A-Za-z0-9+/=\r\n]+$/.test(base64Body)) {
    throw new UploadApiError(400, 'Malformed base64 image payload.');
  }

  const cleanBase64 = base64Body.replace(/[\r\n]/g, '');
  const estimatedBytes = Math.floor((cleanBase64.length * 3) / 4);
  if (estimatedBytes > MAX_UPLOAD_BYTES + 1024) {
    throw new UploadApiError(
      413,
      'Image payload exceeds 5 MB limit. Please resize or compress before uploading.'
    );
  }

  const buffer = Buffer.from(cleanBase64, 'base64');
  return saveValidatedImageBuffer(buffer);
}

export async function importImageFromGoogleDrive(
  fileId: unknown,
  driveAccessToken: unknown
): Promise<{ url: string; mimeType: string; bytes: number; fileName: string }> {
  if (typeof fileId !== 'string' || !/^[a-zA-Z0-9_-]{6,128}$/.test(fileId.trim())) {
    throw new UploadApiError(400, 'Invalid Google Drive file identifier.');
  }
  if (
    typeof driveAccessToken !== 'string' ||
    driveAccessToken.trim().length < 20 ||
    driveAccessToken.length > 4096 ||
    /[\r\n\s]/.test(driveAccessToken.trim())
  ) {
    throw new UploadApiError(401, 'Valid Google Drive access token is required.');
  }

  const cleanId = fileId.trim();
  const cleanToken = driveAccessToken.trim();

  const metaUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
    cleanId
  )}?fields=id,name,mimeType,size&supportsAllDrives=true`;

  const metaRes = await fetch(metaUrl, {
    headers: { Authorization: `Bearer ${cleanToken}` },
  });

  if (metaRes.status === 401 || metaRes.status === 403) {
    throw new UploadApiError(
      401,
      'Google Drive authorization expired or lacks permission for this file. Reconnect Google Drive and retry.'
    );
  }
  if (!metaRes.ok) {
    throw new UploadApiError(400, 'Unable to read file metadata from Google Drive.');
  }

  const meta = (await metaRes.json()) as {
    id?: string;
    name?: string;
    mimeType?: string;
    size?: string;
  };

  if (!meta.mimeType || !meta.mimeType.startsWith('image/') || meta.mimeType === 'image/svg+xml') {
    throw new UploadApiError(
      400,
      'Selected Google Drive file must be a JPG, PNG, WebP, or GIF image.'
    );
  }

  const declaredSize = Number(meta.size || 0);
  if (Number.isFinite(declaredSize) && declaredSize > MAX_DRIVE_SOURCE_BYTES) {
    throw new UploadApiError(
      413,
      'Google Drive image is larger than 15 MB. Download and upload a smaller photo from your computer.'
    );
  }

  const mediaUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
    cleanId
  )}?alt=media&supportsAllDrives=true`;

  const mediaRes = await fetch(mediaUrl, {
    headers: { Authorization: `Bearer ${cleanToken}` },
  });
  if (!mediaRes.ok) {
    throw new UploadApiError(400, 'Failed to download image binary from Google Drive.');
  }

  const arrayBuffer = await mediaRes.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new UploadApiError(
      413,
      `Google Drive image "${meta.name || cleanId}" exceeds 5 MB (${(
        buffer.length /
        (1024 * 1024)
      ).toFixed(1)} MB). Please pick an image under 5 MB or upload from your computer (auto-compressed).`
    );
  }

  const saved = await saveValidatedImageBuffer(buffer);
  return {
    ...saved,
    fileName: (meta.name || cleanId).slice(0, 120),
  };
}
