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
  const normalizedType = file.type.toLowerCase();
  if (normalizedType === 'image/gif' && rawDataUrl.length <= 850_000) {
    return rawDataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const isStandardSmall =
        (normalizedType === 'image/jpeg' || normalizedType === 'image/webp') &&
        Math.max(img.width, img.height) <= 1400 &&
        rawDataUrl.length <= 850_000;

      if (isStandardSmall) {
        resolve(rawDataUrl);
        return;
      }

      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }

      const encodeAttempt = (maxDim: number, mime: 'image/webp' | 'image/jpeg', quality: number): string => {
        const longestSide = Math.max(img.width, img.height);
        const scale = longestSide > maxDim ? maxDim / longestSide : 1;
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        canvas.width = targetW;
        canvas.height = targetH;
        ctx.clearRect(0, 0, targetW, targetH);
        if (mime === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const out = canvas.toDataURL(mime, quality);
        // Safari/older browsers silently return image/png when image/webp is unsupported
        if (mime === 'image/webp' && !out.startsWith('data:image/webp')) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, 0, 0, targetW, targetH);
          return canvas.toDataURL('image/jpeg', quality);
        }
        return out;
      };

      const preferWebp = normalizedType === 'image/png' || normalizedType === 'image/webp';
      const firstMime: 'image/webp' | 'image/jpeg' = preferWebp ? 'image/webp' : 'image/jpeg';
      const ladder: Array<{ maxDim: number; mime: 'image/webp' | 'image/jpeg'; quality: number }> = [
        { maxDim: 1400, mime: firstMime, quality: 0.86 },
        { maxDim: 1200, mime: firstMime, quality: 0.78 },
        { maxDim: 1000, mime: 'image/jpeg', quality: 0.76 },
        { maxDim: 840, mime: 'image/jpeg', quality: 0.7 },
      ];

      let best = rawDataUrl;
      for (const step of ladder) {
        const candidate = encodeAttempt(step.maxDim, step.mime, step.quality);
        if (candidate.startsWith('data:image/')) {
          best = candidate;
          if (candidate.length <= 850_000) {
            resolve(candidate);
            return;
          }
        }
      }

      resolve(best);
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

async function getActiveBearerToken(forceRefresh = false): Promise<string | null> {
  const currentUser = auth.currentUser;
  if (currentUser) {
    return currentUser.getIdToken(forceRefresh);
  }
  return getTempStaffToken();
}

async function parseApiResponse<T extends { error?: string }>(
  res: Response,
  fallbackMessage: string
): Promise<{ data: Partial<T>; errorMessage: string }> {
  const rawText = await res.text().catch(() => '');
  let parsed: Partial<T> = {};
  if (rawText) {
    try {
      const jsonVal = JSON.parse(rawText);
      if (jsonVal && typeof jsonVal === 'object') {
        parsed = jsonVal as Partial<T>;
      }
    } catch {
      // Non-JSON response (e.g. 404/413/502 HTML/text)
    }
  }

  let errorMessage = parsed.error || fallbackMessage;
  if (!parsed.error) {
    if (res.status === 404) {
      errorMessage = `Upload service endpoint was not found (HTTP 404). Ensure the latest server API routes are deployed.`;
    } else if (res.status === 413) {
      errorMessage = `Uploaded image is too large (HTTP 413). Please select a smaller photo.`;
    } else if (!res.ok) {
      errorMessage = `${fallbackMessage} (HTTP ${res.status})`;
    }
  }

  return { data: parsed, errorMessage };
}

export async function uploadLocalMachineImage(
  file: File
): Promise<{ url: string; bytes: number; mimeType: string; fileName: string }> {
  const allowedMimes = new Set([
    'image/jpeg',
    'image/jpg',
    'image/pjpeg',
    'image/png',
    'image/x-png',
    'image/webp',
    'image/gif',
  ]);
  const lowerName = file.name.toLowerCase();
  const hasAllowedExt = /\.(jpe?g|png|webp|gif)$/.test(lowerName);

  if (file.type && !allowedMimes.has(file.type.toLowerCase()) && !hasAllowedExt) {
    throw new Error('Only JPG, PNG, WebP, or GIF image files are supported.');
  }
  if (!file.type && !hasAllowedExt) {
    throw new Error('Only JPG, PNG, WebP, or GIF image files are supported.');
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error('Selected file exceeds 20 MB. Please choose a smaller image.');
  }

  let bearerToken = await getActiveBearerToken(false);
  if (!bearerToken) {
    throw new Error('Please sign in as an Admin or Staff member before uploading.');
  }

  const dataUrlOrBase64 = await optimizeImageToDataUrl(file);

  let res = await fetch('/api/uploads/image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify({ dataUrlOrBase64 }),
  });

  if (res.status === 401 && auth.currentUser) {
    bearerToken = await getActiveBearerToken(true);
    if (bearerToken) {
      res = await fetch('/api/uploads/image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${bearerToken}`,
        },
        body: JSON.stringify({ dataUrlOrBase64 }),
      });
    }
  }

  const { data: body, errorMessage } = await parseApiResponse<{
    url?: string;
    bytes?: number;
    mimeType?: string;
    error?: string;
  }>(res, 'Failed to upload image to HaoSail server.');

  if (!res.ok || !body.url) {
    throw new Error(errorMessage);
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
  let bearerToken = await getActiveBearerToken(false);
  if (!bearerToken) {
    throw new Error('Please sign in as an Admin or Staff member before importing.');
  }

  const sendRequest = (token: string) =>
    fetch('/api/uploads/from-drive', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        fileId,
        driveAccessToken: cachedDriveAccessToken,
      }),
    });

  let res = await sendRequest(bearerToken);
  let parsed = await parseApiResponse<{
    url?: string;
    bytes?: number;
    mimeType?: string;
    fileName?: string;
    error?: string;
  }>(res, 'Failed to import Google Drive image.');

  if (
    res.status === 401 &&
    !parsed.errorMessage.toLowerCase().includes('google drive') &&
    auth.currentUser
  ) {
    const refreshed = await getActiveBearerToken(true);
    if (refreshed) {
      res = await sendRequest(refreshed);
      parsed = await parseApiResponse(res, 'Failed to import Google Drive image.');
    }
  }

  if (res.status === 401 && parsed.errorMessage.toLowerCase().includes('google drive')) {
    cachedDriveAccessToken = null;
    throw new Error('DRIVE_AUTH_REQUIRED');
  }

  if (!res.ok || !parsed.data.url) {
    throw new Error(parsed.errorMessage);
  }

  return {
    url: parsed.data.url,
    bytes: parsed.data.bytes || 0,
    mimeType: parsed.data.mimeType || 'image/jpeg',
    fileName: parsed.data.fileName || fileId,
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
  let bearerToken = await getActiveBearerToken(false);
  if (!bearerToken) {
    throw new Error('Please sign in as an Admin or Staff member to run AI specification detection.');
  }

  const sendAnalyze = (token: string) =>
    fetch('/api/equipment/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(input),
      signal,
    });

  let res = await sendAnalyze(bearerToken);
  if (res.status === 401 && auth.currentUser) {
    const refreshed = await getActiveBearerToken(true);
    if (refreshed) {
      res = await sendAnalyze(refreshed);
    }
  }

  const { data: body, errorMessage } = await parseApiResponse<EquipmentAiAnalysis & { error?: string }>(
    res,
    'Unable to analyze equipment specifications right now.'
  );
  if (!res.ok) {
    throw new Error(errorMessage);
  }
  return body as EquipmentAiAnalysis;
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
    const bearerToken = await getActiveBearerToken(false);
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
