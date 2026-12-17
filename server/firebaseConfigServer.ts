import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

export interface FirebaseServerConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId?: string;
}

let cachedConfig: FirebaseServerConfig | null = null;

export function getFirebaseServerConfig(): FirebaseServerConfig {
  if (cachedConfig) return cachedConfig;

  const candidates: string[] = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
  ];

  try {
    const thisDir = path.dirname(fileURLToPath(import.meta.url));
    candidates.push(path.resolve(thisDir, '..', 'firebase-applet-config.json'));
    candidates.push(path.resolve(thisDir, 'firebase-applet-config.json'));
  } catch {
    // Ignore if import.meta.url is unavailable in bundled CJS contexts
  }

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        const raw = fs.readFileSync(candidate, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<FirebaseServerConfig>;
        if (parsed.projectId && parsed.apiKey) {
          cachedConfig = {
            projectId: parsed.projectId,
            apiKey: parsed.apiKey,
            firestoreDatabaseId: parsed.firestoreDatabaseId,
          };
          return cachedConfig;
        }
      }
    } catch {
      // Try next candidate
    }
  }

  try {
    const req = createRequire(import.meta.url);
    const loaded = req('../firebase-applet-config.json') as Partial<FirebaseServerConfig>;
    if (loaded?.projectId && loaded?.apiKey) {
      cachedConfig = {
        projectId: loaded.projectId,
        apiKey: loaded.apiKey,
        firestoreDatabaseId: loaded.firestoreDatabaseId,
      };
      return cachedConfig;
    }
  } catch {
    // Try env fallback
  }

  return {
    projectId: process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || '',
    apiKey: process.env.FIREBASE_API_KEY || process.env.VITE_FIREBASE_API_KEY || '',
    firestoreDatabaseId:
      process.env.FIREBASE_DATABASE_ID || process.env.VITE_FIREBASE_DATABASE_ID || '(default)',
  };
}
