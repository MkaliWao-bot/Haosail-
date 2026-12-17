import type { Request } from 'express';
import { getFirebaseServerConfig } from './firebaseConfigServer';
import {
  SERVER_CATALOG_ITEMS,
  SERVER_COUNTY_HUBS,
  SERVER_SERVICE_FEES,
} from './catalogManifest';

export interface LiveSeoCatalogEntry {
  id: string;
  sku: string;
  name: string;
  priceKes: number;
  inStock: boolean;
  stockCount: number;
  categoryLabel?: string;
  subtitle?: string;
  description?: string;
  motor?: string;
  voltage?: string;
  capacity?: string;
  warrantyYears?: number;
  image?: string;
  isAccessory: boolean;
}

interface OverrideSnapshot {
  productId: string;
  priceKes: number;
  inStock: boolean;
  stockCount: number;
  archived: boolean;
  image?: string;
}

interface FirestoreFieldValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
}

let seoCatalogCache: { expiresAt: number; entries: LiveSeoCatalogEntry[] } = {
  expiresAt: 0,
  entries: [],
};

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function resolveRequestBaseUrl(req: Request): string {
  const configured = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;

  const forwardedProto = (req.headers['x-forwarded-proto'] as string | undefined)
    ?.split(',')[0]
    ?.trim();
  const proto = forwardedProto || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string | undefined)
    ?.split(',')[0]
    ?.trim() || req.get('host') || 'localhost:3000';

  return `${proto}://${host}`;
}

function parseNumberField(f: FirestoreFieldValue | undefined): number | undefined {
  if (!f) return undefined;
  if (typeof f.doubleValue === 'number' && Number.isFinite(f.doubleValue)) return f.doubleValue;
  if (typeof f.integerValue === 'string') {
    const parsed = Number(f.integerValue);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
}

async function runPublicCollectionQuery(collectionId: string): Promise<Array<Record<string, FirestoreFieldValue>>> {
  const firebaseConfig = getFirebaseServerConfig();
  const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    firebaseConfig.projectId
  )}/databases/${encodeURIComponent(dbId)}/documents:runQuery?key=${encodeURIComponent(
    firebaseConfig.apiKey
  )}`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId }],
          limit: 200,
        },
      }),
    });
    if (!res.ok) return [];
    const rows = (await res.json()) as Array<{
      document?: { fields?: Record<string, FirestoreFieldValue> };
    }>;
    return (rows || [])
      .map((r) => r.document?.fields)
      .filter((f): f is Record<string, FirestoreFieldValue> => Boolean(f));
  } catch {
    return [];
  }
}

export async function getLiveSeoCatalog(): Promise<LiveSeoCatalogEntry[]> {
  const now = Date.now();
  if (now < seoCatalogCache.expiresAt && seoCatalogCache.entries.length > 0) {
    return seoCatalogCache.entries;
  }

  const [overrideRows, customRows] = await Promise.all([
    runPublicCollectionQuery('catalogOverrides'),
    runPublicCollectionQuery('catalogProducts'),
  ]);

  const overrides: Record<string, OverrideSnapshot> = {};
  for (const f of overrideRows) {
    const productId = f.productId?.stringValue;
    const priceKes = parseNumberField(f.priceKes);
    const inStock = f.inStock?.booleanValue;
    const stockCount = parseNumberField(f.stockCount) ?? 0;
    const archived = f.archived?.booleanValue === true;
    const image = f.image?.stringValue;
    if (productId && priceKes !== undefined && typeof inStock === 'boolean') {
      overrides[productId] = { productId, priceKes, inStock, stockCount, archived, image };
    }
  }

  const mergedMap = new Map<string, LiveSeoCatalogEntry>();

  for (const item of Object.values(SERVER_CATALOG_ITEMS)) {
    const ov = overrides[item.id];
    if (ov?.archived) continue;
    mergedMap.set(item.id, {
      id: item.id,
      sku: item.sku,
      name: item.name,
      priceKes: ov ? ov.priceKes : item.price,
      inStock: ov ? ov.inStock && ov.stockCount > 0 : true,
      stockCount: ov ? ov.stockCount : 10,
      ...(ov?.image ? { image: ov.image } : {}),
      isAccessory: item.id.startsWith('acc-'),
    });
  }

  for (const f of customRows) {
    const productId = f.productId?.stringValue;
    const sku = f.sku?.stringValue;
    const name = f.name?.stringValue;
    const priceKes = parseNumberField(f.priceKes);
    if (!productId || !sku || !name || priceKes === undefined) continue;

    const ov = overrides[productId];
    if (ov?.archived) {
      mergedMap.delete(productId);
      continue;
    }

    const baseInStock = f.inStock?.booleanValue ?? true;
    const baseStock = parseNumberField(f.stockCount) ?? 5;
    mergedMap.set(productId, {
      id: productId,
      sku,
      name,
      priceKes: ov ? ov.priceKes : priceKes,
      inStock: ov ? ov.inStock && ov.stockCount > 0 : baseInStock && baseStock > 0,
      stockCount: ov ? ov.stockCount : baseStock,
      categoryLabel: f.categoryLabel?.stringValue,
      subtitle: f.subtitle?.stringValue,
      description: f.description?.stringValue,
      motor: f.motor?.stringValue,
      voltage: f.voltage?.stringValue,
      capacity: f.capacity?.stringValue,
      warrantyYears: parseNumberField(f.warrantyYears),
      image: ov?.image || f.image?.stringValue,
      isAccessory: false,
    });
  }

  const entries = Array.from(mergedMap.values());
  seoCatalogCache = { expiresAt: now + 30_000, entries };
  return entries;
}

export function buildRobotsTxt(baseUrl: string): string {
  return [
    '# HaoSail Industrial Machinery Kenya — Search & AI Crawler Directives',
    'User-agent: *',
    'Allow: /',
    'Allow: /llms.txt',
    'Allow: /llms-full.txt',
    'Allow: /sitemap.xml',
    'Disallow: /api/',
    '',
    '# AI Search & Answer Engine Crawlers (AIO)',
    'User-agent: Googlebot',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: Applebot',
    'Allow: /',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    `# AI Markdown Catalog: ${baseUrl}/llms.txt`,
    `# AI Full Spec Feed: ${baseUrl}/llms-full.txt`,
    '',
  ].join('\n');
}

export async function buildSitemapXml(baseUrl: string): Promise<string> {
  const catalog = await getLiveSeoCatalog();
  const machines = catalog.filter((item) => !item.isAccessory);
  const today = new Date().toISOString().slice(0, 10);

  const urls: Array<{ loc: string; changefreq: string; priority: string }> = [
    { loc: `${baseUrl}/`, changefreq: 'daily', priority: '1.0' },
    { loc: `${baseUrl}/return-policy`, changefreq: 'monthly', priority: '0.7' },
    { loc: `${baseUrl}/llms.txt`, changefreq: 'weekly', priority: '0.6' },
    { loc: `${baseUrl}/llms-full.txt`, changefreq: 'daily', priority: '0.7' },
    ...machines.map((m) => ({
      loc: `${baseUrl}/?machine=${encodeURIComponent(m.id)}`,
      changefreq: 'weekly',
      priority: '0.8',
    })),
  ];

  const rows = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    rows,
    '</urlset>',
    '',
  ].join('\n');
}

export async function buildLlmsTxt(baseUrl: string): Promise<string> {
  const catalog = await getLiveSeoCatalog();
  const machines = catalog.filter((item) => !item.isAccessory);
  const accessories = catalog.filter((item) => item.isAccessory);

  const featuredSample = machines
    .slice(0, 12)
    .map(
      (m) =>
        `- [${m.name}](${baseUrl}/?machine=${encodeURIComponent(m.id)}) — SKU \`${m.sku}\` · **KSh ${m.priceKes.toLocaleString('en-KE')}** (${m.inStock ? 'In Stock' : 'Out of Stock'})`
    )
    .join('\n');

  const countyList = Object.values(SERVER_COUNTY_HUBS)
    .map((h) => `${h.county} (${h.mainTown}): Tailgate KSh ${h.tailgateCost.toLocaleString('en-KE')} / Depot KSh ${h.depotPickupCost.toLocaleString('en-KE')}`)
    .join('\n- ');

  return [
    '# HaoSail Industrial Machinery Kenya',
    '',
    '> Official commercial machinery, woodworking equipment, auto garage lifts, welding plants, construction compactors, and workshop tool supplier serving Nairobi and all 47 Kenyan counties in Kenyan Shillings (KES).',
    '',
    '## Company & Procurement Facts',
    `- **Storefront URL:** ${baseUrl}/`,
    '- **Nairobi Yard:** Industrial Area (Plot 48 Enterprise Rd corridor), Nairobi, Kenya',
    '- **Mombasa Depot:** Changamwe Industrial Hub, Mombasa, Kenya',
    '- **Currency & Tax:** KES (Kenyan Shillings). Listed prices are 16% VAT inclusive and support official KRA eTIMS proforma invoices and Commercial Bank / SACCO Asset-Finance Packs.',
    '- **Financing (Lipa Pole Pole):** Available on machines from KSh 400,000 (`>= KSh 400,000`) with a mandatory 70% deposit via M-Pesa Paybill `408282` and 30% balance across 6–24 month or weekly cycles.',
    '- **Free Nairobi Freight:** Direct-to-site Nairobi delivery is free for qualifying machinery orders >= KSh 200,000.',
    '- **Voltage Standards:** Calibrated for Kenya 230V Single-Phase 50Hz and 400V Three-Phase 50Hz industrial supplies.',
    `- **Active Catalog Size:** ${machines.length} commercial machines and ${accessories.length} consumables/spare kits.`,
    '',
    '## Key Machine Divisions',
    '- Woodworking Machinery (CNC routers, sliding table panel saws, automatic edge banders, thicknessers, dust collectors, band sawmills)',
    '- Auto Maintenance & Garage (2-post & 4-post car lifts, 3D wheel aligners, tyre changers, wheel balancers, down-draft spray booths)',
    '- Welding & Metalworking (IGBT MIG/ARC welders, metal lathes, drill presses)',
    '- Construction & Concrete (double-drum road rollers, concrete mixers, plate compactors, tamping rammers, floor grinders)',
    '- Workshop Power & Material Handling (silent diesel generators, air compressors, hydraulic pallet trucks, pressure washers)',
    '',
    '## Turnkey Workshop Starter Bundles (5% Bundle Savings)',
    '- **01. Modern Cabinet & Joinery Line:** Sliding Table Panel Saw PS-3200 + Automatic Edge Bander DW902 + Hinge Boring + Industrial Dust Collector DC-2000 (400V 3-Phase 50Hz).',
    '- **02. Commercial Auto Service & Tyre Bay:** 2-Post Lift + Tyre Changer TC-950 + Wheel Balancer + Air Compressor + Gauge Kit (230V / 400V 50Hz).',
    '- **03. Steel Fabrication & Machine Shop Kit:** MIG Welder + Metal Lathe + Drill Press + Cut-Off Machine (230V / 400V 50Hz).',
    '',
    '## Sample Machine Listings',
    featuredSample,
    '',
    '## Regional County Freight Rates (Sample Hubs)',
    `- ${countyList}`,
    '',
    '## Full Machine-Readable Catalog & Sitemap',
    `- [Complete Machine Price & Spec Directory (Markdown)](${baseUrl}/llms-full.txt)`,
    `- [XML Sitemap](${baseUrl}/sitemap.xml)`,
    '',
  ].join('\n');
}

export async function buildLlmsFullTxt(baseUrl: string): Promise<string> {
  const catalog = await getLiveSeoCatalog();
  const machines = catalog.filter((item) => !item.isAccessory);
  const accessories = catalog.filter((item) => item.isAccessory);

  const machineLines = machines
    .map((m) => {
      const eligibility = [
        m.priceKes >= 400000 ? 'Lipa Pole Pole Eligible (70% Deposit)' : 'Full Pay',
        m.priceKes >= 200000 ? 'Free Nairobi Freight Eligible' : 'Standard Freight',
      ].join(' | ');
      const extraSpecs = [
        m.categoryLabel ? `Category: ${m.categoryLabel}` : null,
        m.motor ? `Motor: ${m.motor}` : null,
        m.voltage ? `Power: ${m.voltage}` : null,
        m.warrantyYears ? `Warranty: ${m.warrantyYears} yrs` : null,
      ]
        .filter(Boolean)
        .join(' | ');
      return `### ${m.name}\n- SKU: ${m.sku}\n- Price: KSh ${m.priceKes.toLocaleString('en-KE')} (KES, Incl. 16% VAT)\n- Availability: ${m.inStock ? `In Stock (${m.stockCount} units)` : 'Out of Stock'}\n- Procurement Terms: ${eligibility}${extraSpecs ? `\n- Technical Specs: ${extraSpecs}` : ''}${m.description ? `\n- Notes: ${m.description}` : ''}\n- Direct URL: ${baseUrl}/?machine=${encodeURIComponent(m.id)}`;
    })
    .join('\n\n');

  const accessoryLines = accessories
    .map(
      (a) =>
        `- **${a.name}** (SKU: \`${a.sku}\`) — KSh ${a.priceKes.toLocaleString('en-KE')}`
    )
    .join('\n');

  const serviceLines = Object.values(SERVER_SERVICE_FEES)
    .map((s) => `- **${s.name}**: KSh ${s.cost.toLocaleString('en-KE')}`)
    .join('\n');

  const countyLines = Object.values(SERVER_COUNTY_HUBS)
    .map(
      (c) =>
        `| ${c.county} | ${c.mainTown} | KSh ${c.tailgateCost.toLocaleString('en-KE')} | KSh ${c.depotPickupCost.toLocaleString('en-KE')} |`
    )
    .join('\n');

  return [
    '# HaoSail Industrial Machinery Kenya — Complete Product & Pricing Feed',
    '',
    `Source: ${baseUrl}/`,
    `Last Synced: ${new Date().toISOString()}`,
    `Total Machines: ${machines.length}`,
    '',
    '## Active Machinery Catalog (Live KES Prices · Incl. 16% VAT)',
    '',
    machineLines,
    '',
    '## Spare Parts, Consumables & Safety Accessories',
    '',
    accessoryLines,
    '',
    '## Commissioning & Maintenance Services',
    '',
    serviceLines,
    '',
    '## Kenyan County Freight Hubs',
    '',
    '| County | Hub Town | Tailgate Delivery | Depot Pickup |',
    '| --- | --- | --- | --- |',
    countyLines,
    '',
  ].join('\n');
}

export async function injectSeoHeadIntoHtml(
  rawHtml: string,
  baseUrl: string,
  machineQuery?: string
): Promise<string> {
  const catalog = await getLiveSeoCatalog();
  const machines = catalog.filter((item) => !item.isAccessory);

  const normalizedQuery = (machineQuery || '').trim();
  const matchedMachine = normalizedQuery
    ? catalog.find(
        (m) => m.id === normalizedQuery || m.sku.toLowerCase() === normalizedQuery.toLowerCase()
      )
    : undefined;

  let html = rawHtml;
  const canonicalUrl = matchedMachine
    ? `${baseUrl}/?machine=${encodeURIComponent(matchedMachine.id)}`
    : `${baseUrl}/`;
  const defaultOgImage = `${baseUrl}/assets/aistudio/Diagnostic_system_inspecting_veh_poster_1080p.jpg`;

  let dynamicHeadTags = `    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />\n    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />\n`;

  if (matchedMachine) {
    const priceLabel = `KSh ${matchedMachine.priceKes.toLocaleString('en-KE')}`;
    const machineTitle = `${matchedMachine.name} (${priceLabel}) — HaoSail Kenya`;
    const machineDesc = `${matchedMachine.name} · SKU ${matchedMachine.sku} · ${priceLabel} (16% VAT incl.). KRA eTIMS proforma & Kenya county dispatch.`.slice(
      0,
      160
    );
    const machineImage = matchedMachine.image?.startsWith('http')
      ? matchedMachine.image
      : matchedMachine.image?.startsWith('/')
        ? `${baseUrl}${matchedMachine.image}`
        : defaultOgImage;

    html = html
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(machineTitle)}</title>`)
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="description" content="${escapeHtml(machineDesc)}" />`
      )
      .replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:title" content="${escapeHtml(machineTitle)}" />`
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:description" content="${escapeHtml(machineDesc)}" />`
      )
      .replace(
        /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
        `<meta property="og:type" content="product" />`
      )
      .replace(
        /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:title" content="${escapeHtml(machineTitle)}" />`
      )
      .replace(
        /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="twitter:description" content="${escapeHtml(machineDesc)}" />`
      );

    const productSchema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: matchedMachine.name,
      sku: matchedMachine.sku,
      mpn: matchedMachine.sku,
      description: matchedMachine.description || machineDesc,
      image: [machineImage],
      brand: { '@type': 'Brand', name: 'HaoSail' },
      offers: {
        '@type': 'Offer',
        url: canonicalUrl,
        priceCurrency: 'KES',
        price: matchedMachine.priceKes,
        availability: matchedMachine.inStock
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
      },
    };
    dynamicHeadTags += `    <script id="haosail-server-product-schema" type="application/ld+json">${JSON.stringify(productSchema)}</script>\n`;
  } else {
    const itemListSchema = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'HaoSail Industrial Machinery Catalog Kenya',
      numberOfItems: machines.length,
      itemListElement: machines.map((m, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${baseUrl}/?machine=${encodeURIComponent(m.id)}`,
        item: {
          '@type': 'Product',
          name: m.name,
          sku: m.sku,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'KES',
            price: m.priceKes,
            availability: m.inStock
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          },
        },
      })),
    };
    dynamicHeadTags += `    <script id="haosail-server-catalog-schema" type="application/ld+json">${JSON.stringify(itemListSchema)}</script>\n`;
  }

  const merchantReturnSchema = {
    '@context': 'https://schema.org',
    '@type': 'MerchantReturnPolicy',
    applicableCountry: 'KE',
    returnPolicyCountry: 'KE',
    merchantReturnLink: `${baseUrl}/return-policy`,
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: 7,
    returnMethod: [
      'https://schema.org/ReturnAtKiosk',
      'https://schema.org/ReturnByMail',
    ],
    returnFees: 'https://schema.org/ReturnShippingFees',
    refundType: 'https://schema.org/FullRefund',
  };
  dynamicHeadTags += `    <script id="haosail-server-return-policy-schema" type="application/ld+json">${JSON.stringify(merchantReturnSchema)}</script>\n`;

  // Normalize relative default og:image & twitter:image in index.html to full origin URLs for social scrapers
  html = html
    .replace(
      /<meta\s+property="og:image"\s+content="\/assets\/([^"]*)"\s*\/?>/i,
      `<meta property="og:image" content="${escapeHtml(baseUrl)}/assets/$1" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="\/assets\/([^"]*)"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeHtml(baseUrl)}/assets/$1" />`
    );

  if (html.includes('<!--HAOSAIL_DYNAMIC_HEAD-->')) {
    return html.replace('<!--HAOSAIL_DYNAMIC_HEAD-->', dynamicHeadTags);
  }
  return html.replace('</head>', `${dynamicHeadTags}  </head>`);
}
