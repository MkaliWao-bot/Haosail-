import {
  GoogleAuthProvider,
  linkWithPopup,
  onAuthStateChanged,
  reauthenticateWithPopup,
  signInWithPopup,
} from 'firebase/auth';
import { auth } from '../firebase';
import { getTempStaffToken } from './staffSessionToken';

export const DRIVE_READONLY_SCOPE = 'https://www.googleapis.com/auth/drive.readonly';

export interface DriveImageFile {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  thumbnailLink?: string;
  modifiedTime?: string;
}

// Strict in-memory token storage (never localStorage or sessionStorage)
let cachedDriveAccessToken: string | null = null;
let lastBoundUid: string | null = null;

onAuthStateChanged(auth, (user) => {
  if (!user || (lastBoundUid && lastBoundUid !== user.uid)) {
    cachedDriveAccessToken = null;
  }
  lastBoundUid = user?.uid ?? null;
});

export function getCachedDriveToken(): string | null {
  return cachedDriveAccessToken;
}

export function clearCachedDriveToken(): void {
  cachedDriveAccessToken = null;
}

export async function connectGoogleDrive(): Promise<string> {
  const provider = new GoogleAuthProvider();
  provider.addScope(DRIVE_READONLY_SCOPE);
  provider.setCustomParameters({
    prompt: 'consent',
    include_granted_scopes: 'true',
    ...(auth.currentUser?.email ? { login_hint: auth.currentUser.email } : {}),
  });

  try {
    let result;
    const currentUser = auth.currentUser;
    if (!currentUser) {
      result = await signInWithPopup(auth, provider);
    } else if (currentUser.providerData.some((p) => p.providerId === 'google.com')) {
      result = await reauthenticateWithPopup(currentUser, provider);
    } else {
      result = await linkWithPopup(currentUser, provider);
    }

    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google did not return a Drive access token. Please allow Google Drive read permission.');
    }

    cachedDriveAccessToken = credential.accessToken;
    lastBoundUid = result.user.uid;
    return credential.accessToken;
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';

    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      throw new Error('Google Drive authorization popup was closed before finishing.');
    }
    if (code === 'auth/unauthorized-domain') {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      throw new Error(
        `Domain "${host}" is not authorized in Firebase Authentication Settings. Add "${host}" under Authorized domains in Firebase Console or reload this preview.`
      );
    }
    if (code === 'auth/popup-blocked') {
      throw new Error('Browser blocked the Google sign-in popup. Please allow popups for this site and try again.');
    }
    if (code === 'auth/user-mismatch') {
      throw new Error(
        `Please select your signed-in Google account (${auth.currentUser?.email || 'admin account'}) in the popup, or paste a Google Drive share link.`
      );
    }
    if (code === 'auth/credential-already-in-use' || code === 'auth/email-already-in-use') {
      throw new Error(
        'That Google account belongs to another sign-in profile. Sign in with Google directly or use Computer Upload / Paste Link.'
      );
    }
    throw err instanceof Error
      ? err
      : new Error('Unable to connect Google Drive right now.');
  }
}

export async function listGoogleDriveImages(queryText = ''): Promise<DriveImageFile[]> {
  if (!cachedDriveAccessToken) {
    throw new Error('DRIVE_AUTH_REQUIRED');
  }

  const trimmed = queryText.trim();
  const escapedSearch = trimmed.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const qParts = [
    "mimeType contains 'image/'",
    "mimeType != 'image/svg+xml'",
    'trashed = false',
  ];
  if (escapedSearch) {
    qParts.push(`name contains '${escapedSearch}'`);
  }

  const params = new URLSearchParams({
    q: qParts.join(' and '),
    fields: 'files(id,name,mimeType,size,thumbnailLink,modifiedTime)',
    orderBy: 'modifiedTime desc',
    pageSize: '36',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${cachedDriveAccessToken}`,
    },
  });

  if (res.status === 401 || res.status === 403) {
    cachedDriveAccessToken = null;
    throw new Error('DRIVE_AUTH_REQUIRED');
  }

  if (!res.ok) {
    throw new Error('Unable to list images from Google Drive.');
  }

  const data = (await res.json()) as {
    files?: Array<{
      id?: string;
      name?: string;
      mimeType?: string;
      size?: string;
      thumbnailLink?: string;
      modifiedTime?: string;
    }>;
  };

  return (data.files || [])
    .filter((f): f is Required<Pick<typeof f, 'id' | 'name' | 'mimeType'>> & typeof f =>
      Boolean(f.id && f.name && f.mimeType)
    )
    .map((f) => ({
      id: f.id,
      name: f.name,
      mimeType: f.mimeType,
      sizeBytes: Number(f.size || 0) || 0,
      thumbnailLink: f.thumbnailLink,
      modifiedTime: f.modifiedTime,
    }));
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Unable to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected file from disk.'));
    reader.readAsDataURL(file);
  });
}

async function optimizeImageToDataUrl(file: File): Promise<string> {
  const rawDataUrl = await readFileAsDataUrl(file);
  if (file.type === 'image/gif' && file.size <= 4 * 1024 * 1024) {
    return rawDataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1400;
      const longestSide = Math.max(img.width, img.height);
      const scale = longestSide > maxDim ? maxDim / longestSide : 1;
      const targetW = Math.max(1, Math.round(img.width * scale));
      const targetH = Math.max(1, Math.round(img.height * scale));

      // Keep crisp small uploads untouched when already <= 1400px and <= 450KB
      if (scale === 1 && file.size <= 450 * 1024) {
        resolve(rawDataUrl);
        return;
      }

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }

      ctx.drawImage(img, 0, 0, targetW, targetH);
      const targetMime =
        file.type === 'image/png' ? 'image/webp' : file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
      const encoded = canvas.toDataURL(targetMime, 0.88);
      resolve(encoded.startsWith('data:image/') ? encoded : rawDataUrl);
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export async function uploadLocalMachineImage(
  file: File
): Promise<{ url: string; bytes: number; mimeType: string; fileName: string }> {
  const allowedMimes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
  const lowerName = file.name.toLowerCase();
  const hasAllowedExt = /\.(jpe?g|png|webp|gif)$/.test(lowerName);

  if (file.type && !allowedMimes.has(file.type)) {
    throw new Error('Only JPG, PNG, WebP, or GIF image files are supported.');
  }
  if (!file.type && !hasAllowedExt) {
    throw new Error('Only JPG, PNG, WebP, or GIF image files are supported.');
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('Selected file exceeds 20 MB. Please choose a smaller image.');
  }

  const currentUser = auth.currentUser;
  const tempToken = getTempStaffToken();
  const bearerToken = currentUser ? await currentUser.getIdToken() : tempToken;
  if (!bearerToken) {
    throw new Error('Please sign in as an Admin or Staff member before uploading.');
  }

  const dataUrlOrBase64 = await optimizeImageToDataUrl(file);

  const res = await fetch('/api/uploads/image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify({ dataUrlOrBase64 }),
  });

  const body = (await res.json().catch(() => ({}))) as {
    url?: string;
    bytes?: number;
    mimeType?: string;
    error?: string;
  };

  if (!res.ok || !body.url) {
    throw new Error(body.error || 'Failed to upload image to HaoSail server.');
  }

  return {
    url: body.url,
    bytes: body.bytes || 0,
    mimeType: body.mimeType || 'image/jpeg',
    fileName: file.name,
  };
}

export async function importDriveImageToServer(
  fileId: string
): Promise<{ url: string; bytes: number; mimeType: string; fileName: string }> {
  if (!cachedDriveAccessToken) {
    throw new Error('DRIVE_AUTH_REQUIRED');
  }
  const currentUser = auth.currentUser;
  const tempToken = getTempStaffToken();
  const bearerToken = currentUser ? await currentUser.getIdToken() : tempToken;
  if (!bearerToken) {
    throw new Error('Please sign in as an Admin or Staff member before importing.');
  }

  const res = await fetch('/api/uploads/from-drive', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify({
      fileId,
      driveAccessToken: cachedDriveAccessToken,
    }),
  });

  const body = (await res.json().catch(() => ({}))) as {
    url?: string;
    bytes?: number;
    mimeType?: string;
    fileName?: string;
    error?: string;
  };

  if (res.status === 401 && body.error?.toLowerCase().includes('google drive')) {
    cachedDriveAccessToken = null;
    throw new Error('DRIVE_AUTH_REQUIRED');
  }

  if (!res.ok || !body.url) {
    throw new Error(body.error || 'Failed to import Google Drive image.');
  }

  return {
    url: body.url,
    bytes: body.bytes || 0,
    mimeType: body.mimeType || 'image/jpeg',
    fileName: body.fileName || fileId,
  };
}

export function normalizeImageLink(rawInput: string): {
  url: string;
  convertedDriveLink: boolean;
  error?: string;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { url: '', convertedDriveLink: false };
  }

  // Block dangerous schemes
  const lower = trimmed.toLowerCase();
  if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
    return {
      url: trimmed,
      convertedDriveLink: false,
      error: 'Paste an HTTPS image URL or site path (/uploads/... or /assets/...), not an inline data URI.',
    };
  }

  // Detect Google Drive sharing URLs and turn them into direct image thumbnail URLs
  const filePathMatch = /^https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i.exec(trimmed);
  const openIdMatch = /^https?:\/\/drive\.google\.com\/(?:open|uc)\?(?:.*&)?id=([a-zA-Z0-9_-]+)/i.exec(
    trimmed
  );
  const driveId = filePathMatch?.[1] || openIdMatch?.[1];
  if (driveId) {
    return {
      url: `https://drive.google.com/thumbnail?id=${driveId}&sz=w1600`,
      convertedDriveLink: true,
    };
  }

  return { url: trimmed, convertedDriveLink: false };
}

export interface EquipmentAiAnalysis {
  detectedModelName: string;
  suggestedSku: string;
  subtitle: string;
  category: 'woodworking' | 'auto-maintenance' | 'welding-metalworking' | 'construction-concrete' | 'workshop-tools';
  subCategory: string;
  powerSource: '3-phase-400v' | 'corded-230v' | 'engine-manual' | 'cordless-18v';
  freightTier: 'standard-ground' | 'freight-ltl' | 'heavy-freight';
  motor: string;
  voltage: string;
  amperage: string;
  capacity: string;
  footprint: string;
  weightLbs: number;
  warrantyYears: number;
  estimatedPriceKes: number;
  description: string;
  features: string[];
  includedItems: string[];
  confidenceNote: string;
  visualReferenceSummary: string;
  analyzedImage: boolean;
  analyzedName: boolean;
}

export async function createFastAiPreviewDataUrl(file: File): Promise<string | undefined> {
  if (typeof document === 'undefined' || !file.type.startsWith('image/')) return undefined;
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 512;
        const longestSide = Math.max(img.width, img.height);
        const scale = longestSide > maxDim ? maxDim / longestSide : 1;
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(undefined);
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const encoded = canvas.toDataURL('image/jpeg', 0.72);
        resolve(encoded.startsWith('data:image/') ? encoded : undefined);
      } catch {
        resolve(undefined);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(undefined);
    };
    img.src = objectUrl;
  });
}

export async function analyzeMachineSpecifications(
  input: {
    imageUrl?: string;
    inlineImageDataUrl?: string;
    fileName?: string;
    machineTitle?: string;
    categoryHint?: string;
  },
  signal?: AbortSignal
): Promise<EquipmentAiAnalysis> {
  const currentUser = auth.currentUser;
  const tempToken = getTempStaffToken();
  const bearerToken = currentUser ? await currentUser.getIdToken() : tempToken;
  if (!bearerToken) {
    throw new Error('Please sign in as an Admin or Staff member to run AI specification detection.');
  }

  const res = await fetch('/api/equipment/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify(input),
    signal,
  });

  const body = (await res.json().catch(() => ({}))) as EquipmentAiAnalysis & { error?: string };
  if (!res.ok) {
    throw new Error(body.error || 'Unable to analyze equipment specifications right now.');
  }
  return body;
}

export async function saveMachineAiReference(input: {
  sku: string;
  machineName: string;
  imageUrl: string;
  category: string;
  capacity: string;
  motor: string;
  voltage: string;
  features: string[];
  visualReferenceSummary?: string;
  analyzedImage?: boolean;
}): Promise<void> {
  try {
    const currentUser = auth.currentUser;
    const tempToken = getTempStaffToken();
    const bearerToken = currentUser ? await currentUser.getIdToken() : tempToken;
    if (!bearerToken) return;

    await fetch('/api/equipment/reference', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${bearerToken}`,
      },
      body: JSON.stringify(input),
    });
  } catch {
    // Non-blocking background sync
  }
}
