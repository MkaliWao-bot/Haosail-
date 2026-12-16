import fs from 'fs/promises';
import path from 'path';

const DATA_DIR =
  process.env.VERCEL === '1'
    ? '/tmp/haosail-data'
    : path.resolve(process.cwd(), 'server', '.data');
const TEMP_CATALOG_FILE = path.resolve(DATA_DIR, 'temp-catalog.json');

async function ensureCatalogDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export interface TempCatalogOverrideRecord {
  productId: string;
  priceKes: number;
  inStock: boolean;
  stockCount: number;
  archived?: boolean;
  image?: string;
  updatedBy: string;
  updatedAtIso: string;
}

export interface TempCatalogProductRecord {
  productId: string;
  sku: string;
  name: string;
  subtitle: string;
  category:
    | 'woodworking'
    | 'auto-maintenance'
    | 'welding-metalworking'
    | 'construction-concrete'
    | 'workshop-tools';
  categoryLabel: string;
  subCategory?: string;
  subCategoryLabel?: string;
  priceKes: number;
  originalPriceKes?: number;
  stockCount: number;
  inStock: boolean;
  freightTier: 'standard-ground' | 'freight-ltl' | 'heavy-freight';
  isFreeFreight: boolean;
  isPopular?: boolean;
  isNewArrival?: boolean;
  image: string;
  powerSource:
    | 'all'
    | 'corded-230v'
    | 'corded-115v'
    | 'cordless-18v'
    | '3-phase-400v'
    | 'engine-manual';
  motor: string;
  voltage: string;
  amperage: string;
  capacity: string;
  footprint: string;
  weightLbs: number;
  warrantyYears: number;
  description: string;
  features: string[];
  includedItems: string[];
  createdBy: string;
  updatedBy: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface TempCatalogState {
  overrides: Record<string, TempCatalogOverrideRecord>;
  customProducts: Record<string, TempCatalogProductRecord>;
}

const VALID_CATEGORIES = new Set([
  'woodworking',
  'auto-maintenance',
  'welding-metalworking',
  'construction-concrete',
  'workshop-tools',
]);

const VALID_FREIGHT_TIERS = new Set(['standard-ground', 'freight-ltl', 'heavy-freight']);
const VALID_POWER_SOURCES = new Set([
  'all',
  'corded-230v',
  'corded-115v',
  'cordless-18v',
  '3-phase-400v',
  'engine-manual',
]);

export class TempCatalogError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function readTempCatalog(): Promise<TempCatalogState> {
  try {
    const raw = await fs.readFile(TEMP_CATALOG_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<TempCatalogState>;
    return {
      overrides:
        parsed.overrides && typeof parsed.overrides === 'object' && !Array.isArray(parsed.overrides)
          ? parsed.overrides
          : {},
      customProducts:
        parsed.customProducts &&
        typeof parsed.customProducts === 'object' &&
        !Array.isArray(parsed.customProducts)
          ? parsed.customProducts
          : {},
    };
  } catch {
    return { overrides: {}, customProducts: {} };
  }
}

async function writeTempCatalog(state: TempCatalogState): Promise<void> {
  await ensureCatalogDir();
  const tmpFile = `${TEMP_CATALOG_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(state, null, 2), { encoding: 'utf-8', mode: 0o600 });
  await fs.rename(tmpFile, TEMP_CATALOG_FILE);
}

function sanitizeImageUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().slice(0, 1000);
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:')
  ) {
    return '';
  }
  return trimmed;
}

function cleanProductId(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

export async function saveTempCatalogOverride(
  input: Record<string, unknown>,
  actorLabel: string
): Promise<TempCatalogOverrideRecord> {
  const cleanId = cleanProductId(input.productId);
  if (cleanId.length < 4) {
    throw new TempCatalogError(400, 'Invalid product identifier.');
  }

  const priceKes = Math.min(50_000_000, Math.max(100, Math.round(Number(input.priceKes) || 0)));
  const stockCount = Math.min(10_000, Math.max(0, Math.round(Number(input.stockCount) || 0)));
  const inStock = Boolean(input.inStock && stockCount > 0);

  const state = await readTempCatalog();
  const prev = state.overrides[cleanId];
  const archived =
    input.archived !== undefined ? Boolean(input.archived) : Boolean(prev?.archived);

  let resolvedImage = prev?.image;
  if (input.image === null) {
    resolvedImage = undefined;
  } else if (typeof input.image === 'string') {
    resolvedImage = sanitizeImageUrl(input.image) || undefined;
  }

  const record: TempCatalogOverrideRecord = {
    productId: cleanId,
    priceKes,
    inStock,
    stockCount,
    archived,
    ...(resolvedImage ? { image: resolvedImage } : {}),
    updatedBy: actorLabel.slice(0, 80),
    updatedAtIso: new Date().toISOString(),
  };

  state.overrides[cleanId] = record;
  await writeTempCatalog(state);
  return record;
}

export async function deleteTempCatalogOverride(productId: unknown): Promise<void> {
  const cleanId = cleanProductId(productId);
  if (cleanId.length < 4) {
    throw new TempCatalogError(400, 'Invalid product identifier.');
  }
  const state = await readTempCatalog();
  if (state.overrides[cleanId]) {
    delete state.overrides[cleanId];
    await writeTempCatalog(state);
  }
}

function buildValidatedProduct(
  input: Record<string, unknown>,
  productId: string,
  actorLabel: string,
  existing?: TempCatalogProductRecord
): TempCatalogProductRecord {
  const name = typeof input.name === 'string' ? input.name.trim().slice(0, 140) : '';
  const skuRaw = typeof input.sku === 'string' ? input.sku.trim().toUpperCase().slice(0, 40) : '';
  if (!name || !skuRaw) {
    throw new TempCatalogError(400, 'Machine name and SKU are required.');
  }

  const image = sanitizeImageUrl(input.image);
  if (!image) {
    throw new TempCatalogError(400, 'Select a valid product image or URL.');
  }

  const category = String(input.category || 'workshop-tools') as TempCatalogProductRecord['category'];
  if (!VALID_CATEGORIES.has(category)) {
    throw new TempCatalogError(400, 'Unsupported equipment category.');
  }

  const freightTier = String(
    input.freightTier || 'freight-ltl'
  ) as TempCatalogProductRecord['freightTier'];
  const powerSource = String(
    input.powerSource || 'corded-230v'
  ) as TempCatalogProductRecord['powerSource'];

  const priceKes = Math.min(50_000_000, Math.max(100, Math.round(Number(input.priceKes) || 0)));
  const rawOriginal = Number(input.originalPriceKes || 0);
  const originalPriceKes =
    rawOriginal > priceKes ? Math.min(50_000_000, Math.round(rawOriginal)) : undefined;
  const stockCount = Math.min(10_000, Math.max(0, Math.round(Number(input.stockCount) || 0)));
  const inStock = Boolean(input.inStock && stockCount > 0);

  const features = Array.isArray(input.features)
    ? input.features
        .filter((s): s is string => typeof s === 'string')
        .map((s) => s.trim().slice(0, 140))
        .filter(Boolean)
        .slice(0, 12)
    : [];
  const includedItems = Array.isArray(input.includedItems)
    ? input.includedItems
        .filter((s): s is string => typeof s === 'string')
        .map((s) => s.trim().slice(0, 140))
        .filter(Boolean)
        .slice(0, 12)
    : [];

  const nowIso = new Date().toISOString();
  const safeStr = (val: unknown, max: number, fallback: string) =>
    (typeof val === 'string' ? val.trim().slice(0, max) : '') || fallback;

  return {
    productId,
    sku: skuRaw,
    name,
    subtitle: safeStr(input.subtitle, 200, name),
    category,
    categoryLabel: safeStr(input.categoryLabel, 80, category),
    ...(typeof input.subCategory === 'string' && input.subCategory.trim()
      ? { subCategory: input.subCategory.trim().slice(0, 60) }
      : {}),
    ...(typeof input.subCategoryLabel === 'string' && input.subCategoryLabel.trim()
      ? { subCategoryLabel: input.subCategoryLabel.trim().slice(0, 80) }
      : {}),
    priceKes,
    ...(originalPriceKes ? { originalPriceKes } : {}),
    stockCount,
    inStock,
    freightTier: VALID_FREIGHT_TIERS.has(freightTier) ? freightTier : 'freight-ltl',
    isFreeFreight: Boolean(input.isFreeFreight),
    isPopular: Boolean(input.isPopular),
    isNewArrival: input.isNewArrival === undefined ? true : Boolean(input.isNewArrival),
    image,
    powerSource: VALID_POWER_SOURCES.has(powerSource) ? powerSource : 'corded-230v',
    motor: safeStr(input.motor, 100, 'Industrial Motor'),
    voltage: safeStr(input.voltage, 80, '230V / 50Hz'),
    amperage: safeStr(input.amperage, 60, '16A'),
    capacity: safeStr(input.capacity, 120, 'Commercial Duty'),
    footprint: safeStr(input.footprint, 100, '1200 x 800 x 1100 mm'),
    weightLbs: Math.min(100_000, Math.max(1, Math.round(Number(input.weightLbs) || 100))),
    warrantyYears: Math.min(10, Math.max(1, Math.round(Number(input.warrantyYears) || 2))),
    description: safeStr(
      input.description,
      1500,
      `${name} supplied ready for commercial workshop deployment across Kenya.`
    ),
    features:
      features.length > 0
        ? features
        : ['Commercial-grade steel chassis', '1-Year Nairobi Depot Warranty'],
    includedItems:
      includedItems.length > 0 ? includedItems : ['Main Machine Unit', 'Operator Manual & Toolkit'],
    createdBy: existing?.createdBy || actorLabel.slice(0, 80),
    updatedBy: actorLabel.slice(0, 80),
    createdAtIso: existing?.createdAtIso || nowIso,
    updatedAtIso: nowIso,
  };
}

export async function createTempCatalogProduct(
  input: Record<string, unknown>,
  actorLabel: string
): Promise<TempCatalogProductRecord> {
  const skuRaw = typeof input.sku === 'string' ? input.sku : 'item';
  const slugBase = skuRaw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 32);
  const suffix = Date.now().toString(36).slice(-5);
  const productId = `hs-c-${slugBase || 'unit'}-${suffix}`.slice(0, 60);

  const record = buildValidatedProduct(input, productId, actorLabel);
  const state = await readTempCatalog();
  state.customProducts[productId] = record;
  await writeTempCatalog(state);
  return record;
}

export async function updateTempCatalogProduct(
  productId: unknown,
  input: Record<string, unknown>,
  actorLabel: string
): Promise<TempCatalogProductRecord> {
  const cleanId = cleanProductId(productId);
  if (cleanId.length < 4) {
    throw new TempCatalogError(400, 'Invalid product identifier.');
  }

  const state = await readTempCatalog();
  const existing = state.customProducts[cleanId];
  if (!existing) {
    throw new TempCatalogError(404, 'Custom equipment entry not found.');
  }

  const record = buildValidatedProduct(input, cleanId, actorLabel, existing);
  state.customProducts[cleanId] = record;
  await writeTempCatalog(state);
  return record;
}

export async function deleteTempCatalogProduct(productId: unknown): Promise<void> {
  const cleanId = cleanProductId(productId);
  if (cleanId.length < 4) {
    throw new TempCatalogError(400, 'Invalid product identifier.');
  }

  const state = await readTempCatalog();
  delete state.customProducts[cleanId];
  delete state.overrides[cleanId];
  await writeTempCatalog(state);
}
