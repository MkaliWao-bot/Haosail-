import express from 'express';
import compression from 'compression';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  AdvisorApiError,
  checkRateLimit,
  generateAdvisorReply,
  isGeminiConfigured,
  validateMessages,
} from './server/advisorService';
import {
  analyzeEquipmentSpecifications,
  EquipmentAnalyzeError,
  saveEquipmentAiReference,
} from './server/equipmentAnalyzeService';
import {
  OrderVerificationError,
  invalidateOrderCatalogCache,
  processAuthoritativeOrder,
  verifyFirebaseIdToken,
  VerifyOrderInput,
} from './server/orderService';
import {
  EmailEventType,
  isEmailConfigured,
  sendTransactionalEmail,
} from './server/notificationService';
import {
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemapXml,
  injectSeoHeadIntoHtml,
  resolveRequestBaseUrl,
} from './server/seoAioService';
import {
  ensureUploadDirectories,
  getCatalogMediaById,
  importImageFromGoogleDrive,
  saveBase64MachineImage,
  UploadApiError,
  UPLOAD_ROOT_DIR,
  verifyAdminCaller,
} from './server/uploadService';
import {
  claimInitialTempStaffPasscode,
  getTempStaffAuthStatus,
  loginWithTempStaffPasscode,
  StaffAuthError,
  verifyTempStaffBearerToken,
} from './server/staffAuthService';
import {
  createTempCatalogProduct,
  deleteTempCatalogOverride,
  deleteTempCatalogProduct,
  readTempCatalog,
  saveTempCatalogOverride,
  TempCatalogError,
  updateTempCatalogProduct,
} from './server/staffCatalogStore';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(compression({ threshold: 1024 }));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

void ensureUploadDirectories();

// Serve static showcase media & uploaded machinery photos with efficient cache headers
app.use(
  '/assets/aistudio',
  express.static(path.join(__dirname, 'public/assets/aistudio'), {
    maxAge: '30d',
    fallthrough: true,
  })
);

app.use(
  '/uploads',
  express.static(UPLOAD_ROOT_DIR, {
    maxAge: '7d',
    fallthrough: false,
  })
);

app.get('/api/media/:mediaId', async (req, res) => {
  try {
    const media = await getCatalogMediaById(req.params.mediaId);
    if (!media) {
      return res.status(404).json({ error: 'Media asset not found.' });
    }
    return res
      .status(200)
      .set('Content-Type', media.mimeType)
      .set('Cache-Control', 'public, max-age=31536000, immutable')
      .set('X-Content-Type-Options', 'nosniff')
      .send(media.buffer);
  } catch (err) {
    console.error('Media read error:', err);
    return res.status(500).json({ error: 'Unable to load media asset.' });
  }
});

// Larger JSON limit specifically for image upload routes only
const uploadJsonParser = express.json({ limit: '10mb' });

app.post('/api/uploads/image', uploadJsonParser, async (req, res) => {
  const clientIp = req.ip || 'express-client';
  if (!checkRateLimit(`uploads:${clientIp}`)) {
    return res.status(429).json({ error: 'Too many upload requests. Please wait a moment.' });
  }

  try {
    await verifyAdminCaller(req.headers.authorization);
    const saved = await saveBase64MachineImage(
      req.body?.dataUrlOrBase64,
      req.headers.authorization
    );
    return res.status(201).json(saved);
  } catch (err: unknown) {
    if (err instanceof UploadApiError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Local image upload error:', err);
    return res.status(500).json({ error: 'Unable to save uploaded image.' });
  }
});

app.post('/api/uploads/from-drive', uploadJsonParser, async (req, res) => {
  const clientIp = req.ip || 'express-client';
  if (!checkRateLimit(`uploads:${clientIp}`)) {
    return res.status(429).json({ error: 'Too many upload requests. Please wait a moment.' });
  }

  try {
    await verifyAdminCaller(req.headers.authorization);
    const saved = await importImageFromGoogleDrive(
      req.body?.fileId,
      req.body?.driveAccessToken,
      req.headers.authorization
    );
    return res.status(201).json(saved);
  } catch (err: unknown) {
    if (err instanceof UploadApiError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Google Drive image import error:', err);
    return res.status(500).json({ error: 'Unable to import image from Google Drive.' });
  }
});

app.post('/api/equipment/analyze', uploadJsonParser, async (req, res) => {
  const clientIp = req.ip || 'express-client';
  if (!checkRateLimit(`analyze:${clientIp}`)) {
    return res.status(429).json({ error: 'Too many specification analysis requests. Please wait a moment.' });
  }

  try {
    await verifyAdminCaller(req.headers.authorization);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
      imageUrl?: string;
      inlineImageDataUrl?: string;
      fileName?: string;
      machineTitle?: string;
      categoryHint?: string;
    };
    const result = await analyzeEquipmentSpecifications({
      imageUrl: body.imageUrl,
      inlineImageDataUrl: body.inlineImageDataUrl,
      fileName: body.fileName,
      machineTitle: body.machineTitle,
      categoryHint: body.categoryHint,
    });
    return res.json(result);
  } catch (err: unknown) {
    if (err instanceof UploadApiError || err instanceof EquipmentAnalyzeError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Equipment spec analysis error:', err);
    return res.status(500).json({ error: 'Unable to analyze equipment specifications right now.' });
  }
});

app.post('/api/equipment/reference', uploadJsonParser, async (req, res) => {
  try {
    await verifyAdminCaller(req.headers.authorization);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
      sku?: string;
      machineName?: string;
      imageUrl?: string;
      category?: string;
      capacity?: string;
      motor?: string;
      voltage?: string;
      features?: string[];
      visualReferenceSummary?: string;
      analyzedImage?: boolean;
    };
    if (!body.machineName || typeof body.machineName !== 'string' || !body.machineName.trim()) {
      return res.status(400).json({ error: 'machineName is required.' });
    }
    await saveEquipmentAiReference({
      sku: body.sku,
      machineName: body.machineName,
      imageUrl: body.imageUrl,
      category: body.category,
      capacity: body.capacity,
      motor: body.motor,
      voltage: body.voltage,
      features: Array.isArray(body.features) ? body.features : [],
      visualReferenceSummary:
        typeof body.visualReferenceSummary === 'string' && body.visualReferenceSummary.trim()
          ? body.visualReferenceSummary
          : `${body.machineName.trim()} (${body.category || 'machinery'}): ${body.capacity || ''}, ${body.motor || ''}`,
      analyzedImage: Boolean(body.analyzedImage),
    });
    return res.json({ ok: true });
  } catch (err: unknown) {
    if (err instanceof UploadApiError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Save equipment AI reference error:', err);
    return res.status(500).json({ error: 'Unable to save equipment AI reference.' });
  }
});

app.use(express.json({ limit: '64kb' }));

// Search & AI Crawler Discovery Endpoints (SEO & AIO)
app.get('/robots.txt', (req, res) => {
  const baseUrl = resolveRequestBaseUrl(req);
  res
    .status(200)
    .set('Content-Type', 'text/plain; charset=utf-8')
    .set('Cache-Control', 'public, max-age=3600')
    .send(buildRobotsTxt(baseUrl));
});

app.get('/sitemap.xml', async (req, res) => {
  try {
    const baseUrl = resolveRequestBaseUrl(req);
    const xml = await buildSitemapXml(baseUrl);
    res
      .status(200)
      .set('Content-Type', 'application/xml; charset=utf-8')
      .set('Cache-Control', 'public, max-age=900')
      .send(xml);
  } catch (err) {
    console.error('Sitemap generation error:', err);
    res.status(500).type('text/plain').send('Unable to generate sitemap.');
  }
});

app.get('/llms.txt', async (req, res) => {
  try {
    const baseUrl = resolveRequestBaseUrl(req);
    const markdown = await buildLlmsTxt(baseUrl);
    res
      .status(200)
      .set('Content-Type', 'text/markdown; charset=utf-8')
      .set('Cache-Control', 'public, max-age=900')
      .send(markdown);
  } catch (err) {
    console.error('llms.txt generation error:', err);
    res.status(500).type('text/plain').send('Unable to generate llms.txt.');
  }
});

app.get('/llms-full.txt', async (req, res) => {
  try {
    const baseUrl = resolveRequestBaseUrl(req);
    const markdown = await buildLlmsFullTxt(baseUrl);
    res
      .status(200)
      .set('Content-Type', 'text/markdown; charset=utf-8')
      .set('Cache-Control', 'public, max-age=900')
      .send(markdown);
  } catch (err) {
    console.error('llms-full.txt generation error:', err);
    res.status(500).type('text/plain').send('Unable to generate llms-full.txt.');
  }
});

// Health check route for runtime & monitoring
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'haosail-machinery-api',
    geminiConfigured: isGeminiConfigured(),
    emailConfigured: isEmailConfigured(),
    timestamp: new Date().toISOString(),
  });
});

// Temporary Staff Passcode Authentication (used while Firebase domain/auth migration is pending)
app.get('/api/staff-auth/status', async (_req, res) => {
  try {
    const status = await getTempStaffAuthStatus();
    return res.json(status);
  } catch (err) {
    console.error('Staff auth status error:', err);
    return res.status(500).json({ error: 'Unable to check temporary staff login status.' });
  }
});

app.post('/api/staff-auth/claim', async (req, res) => {
  const clientIp = req.ip || 'express-client';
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
    console.error('Staff passcode claim error:', err);
    return res.status(500).json({ error: 'Unable to configure temporary staff passcode.' });
  }
});

app.post('/api/staff-auth/login', async (req, res) => {
  const clientIp = req.ip || 'express-client';
  if (!checkRateLimit(`staff-auth:${clientIp}`)) {
    return res.status(429).json({ error: 'Too many login attempts. Please wait a minute.' });
  }
  try {
    const session = await loginWithTempStaffPasscode(req.body?.passcode, req.body?.staffName);
    return res.json(session);
  } catch (err: unknown) {
    if (err instanceof StaffAuthError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Staff passcode login error:', err);
    return res.status(500).json({ error: 'Unable to verify temporary staff passcode.' });
  }
});

app.get('/api/staff-auth/session', (req, res) => {
  const claims = verifyTempStaffBearerToken(req.headers.authorization);
  if (!claims) {
    return res.status(401).json({ active: false, error: 'Invalid or expired staff session.' });
  }
  return res.json({
    active: true,
    staffName: claims.staffName,
    roleLabel: claims.roleLabel,
    expiresAt: claims.exp,
  });
});

// Temporary Staff Server Catalog Endpoints (public read of catalog overrides/items; Staff/Admin auth for writes)
app.get('/api/staff-catalog', async (_req, res) => {
  try {
    const state = await readTempCatalog();
    return res.json(state);
  } catch (err) {
    console.error('Read temp catalog error:', err);
    return res.status(500).json({ error: 'Unable to read temporary catalog store.' });
  }
});

app.post('/api/staff-catalog/override', async (req, res) => {
  try {
    const caller = await verifyAdminCaller(req.headers.authorization);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const record = await saveTempCatalogOverride(body, caller.email || caller.uid);
    invalidateOrderCatalogCache();
    return res.json({ ok: true, record });
  } catch (err: unknown) {
    if (err instanceof UploadApiError || err instanceof TempCatalogError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Save temp catalog override error:', err);
    return res.status(500).json({ error: 'Unable to save catalog override.' });
  }
});

app.delete('/api/staff-catalog/override/:productId', async (req, res) => {
  try {
    await verifyAdminCaller(req.headers.authorization);
    await deleteTempCatalogOverride(req.params.productId);
    invalidateOrderCatalogCache();
    return res.json({ ok: true });
  } catch (err: unknown) {
    if (err instanceof UploadApiError || err instanceof TempCatalogError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Delete temp catalog override error:', err);
    return res.status(500).json({ error: 'Unable to clear catalog override.' });
  }
});

app.post('/api/staff-catalog/product', async (req, res) => {
  try {
    const caller = await verifyAdminCaller(req.headers.authorization);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const record = await createTempCatalogProduct(body, caller.email || caller.uid);
    invalidateOrderCatalogCache();
    return res.status(201).json({ ok: true, productId: record.productId, record });
  } catch (err: unknown) {
    if (err instanceof UploadApiError || err instanceof TempCatalogError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Create temp catalog product error:', err);
    return res.status(500).json({ error: 'Unable to add equipment to temporary catalog.' });
  }
});

app.put('/api/staff-catalog/product/:productId', async (req, res) => {
  try {
    const caller = await verifyAdminCaller(req.headers.authorization);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const record = await updateTempCatalogProduct(
      req.params.productId,
      body,
      caller.email || caller.uid
    );
    invalidateOrderCatalogCache();
    return res.json({ ok: true, record });
  } catch (err: unknown) {
    if (err instanceof UploadApiError || err instanceof TempCatalogError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Update temp catalog product error:', err);
    return res.status(500).json({ error: 'Unable to update equipment details.' });
  }
});

app.delete('/api/staff-catalog/product/:productId', async (req, res) => {
  try {
    await verifyAdminCaller(req.headers.authorization);
    await deleteTempCatalogProduct(req.params.productId);
    invalidateOrderCatalogCache();
    return res.json({ ok: true });
  } catch (err: unknown) {
    if (err instanceof UploadApiError || err instanceof TempCatalogError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Delete temp catalog product error:', err);
    return res.status(500).json({ error: 'Unable to delete equipment from temporary catalog.' });
  }
});

// Multi-turn Gemini chat endpoint for HaoSail Technical Desk
app.post('/api/chat', async (req, res) => {
  const clientIp = req.ip || 'express-client';
  if (!checkRateLimit(`chat:${clientIp}`)) {
    return res.status(429).json({
      error: 'Too many Technical Desk requests. Please wait a minute before trying again.',
    });
  }

  const validated = validateMessages(req.body?.messages);
  if (!validated.ok) {
    return res.status(400).json({ error: validated.error });
  }

  try {
    const result = await generateAdvisorReply(validated.contents, req.body?.model);
    return res.json({ reply: result.reply, model: result.modelUsed });
  } catch (err: unknown) {
    if (err instanceof AdvisorApiError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Gemini chat error:', err);
    return res.status(500).json({
      error: err instanceof Error ? err.message : 'Error processing request with Gemini advisor',
    });
  }
});

// Authoritative server-side order pricing, live stock validation, eTIMS & receipt email
app.post('/api/orders', async (req, res) => {
  const clientIp = req.ip || 'express-client';
  if (!checkRateLimit(`orders:${clientIp}`)) {
    return res.status(429).json({
      error: 'Too many order requests. Please wait a moment and try again.',
    });
  }

  try {
    const result = await processAuthoritativeOrder(
      (req.body || {}) as VerifyOrderInput,
      req.headers.authorization
    );
    return res.json(result);
  } catch (err: unknown) {
    if (err instanceof OrderVerificationError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Express /api/orders error:', err);
    return res.status(500).json({ error: 'Unable to verify order pricing at this time.' });
  }
});

// Authenticated dispatch email notifications
app.post('/api/notify', async (req, res) => {
  const clientIp = req.ip || 'express-client';
  if (!checkRateLimit(`notify:${clientIp}`)) {
    return res.status(429).json({ error: 'Rate limit reached.' });
  }

  const verifiedAuth = await verifyFirebaseIdToken(req.headers.authorization);
  if (!verifiedAuth) {
    return res.status(401).json({ error: 'Valid Firebase ID token required.' });
  }

  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
    type?: EmailEventType;
    toEmail?: string;
    recipientName?: string;
    orderReference?: string;
    etimsControlNumber?: string;
    countyName?: string;
    totalAmountKes?: number;
    itemsSummary?: string;
  };

  if (!body.type || !body.orderReference || !body.toEmail) {
    return res.status(400).json({ error: 'type, orderReference, and toEmail are required.' });
  }

  const result = await sendTransactionalEmail({
    type: body.type,
    toEmail: body.toEmail,
    recipientName: body.recipientName,
    orderReference: body.orderReference,
    etimsControlNumber: body.etimsControlNumber,
    countyName: body.countyName,
    totalAmountKes: body.totalAmountKes,
    itemsSummary: body.itemsSummary,
  });

  return res.json(result);
});

app.use(
  '/api',
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    if (!err) return next();
    const errObj = err as { type?: string; status?: number };
    if (errObj.type === 'entity.too.large' || errObj.status === 413) {
      return res
        .status(413)
        .json({ error: 'Uploaded image payload is too large. Please choose a smaller image.' });
    }
    if (err instanceof SyntaxError && errObj.status === 400) {
      return res.status(400).json({ error: 'Malformed JSON request body.' });
    }
    return next(err);
  }
);

// Mount Vite middleware in dev or static files in production with dynamic SEO head injection
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.join(__dirname, 'dist');
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '365d',
        immutable: true,
        fallthrough: true,
      })
    );
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '7d',
      })
    );
    app.get('*', async (req, res) => {
      try {
        const rawHtml = await fs.readFile(path.join(distDir, 'index.html'), 'utf-8');
        const baseUrl = resolveRequestBaseUrl(req);
        const machineParam = typeof req.query.machine === 'string' ? req.query.machine : undefined;
        const enrichedHtml = await injectSeoHeadIntoHtml(rawHtml, baseUrl, machineParam);
        res
          .status(200)
          .set('Content-Type', 'text/html; charset=utf-8')
          .set('Cache-Control', 'no-cache')
          .send(enrichedHtml);
      } catch {
        res.sendFile(path.join(distDir, 'index.html'));
      }
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.get(
      ['/', '/checkout', '/thank-you', '/order-confirmed', '/return-policy', '/returns', '/refund-policy'],
      async (req, res, next) => {
      try {
        const rawHtml = await fs.readFile(path.resolve(__dirname, 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const baseUrl = resolveRequestBaseUrl(req);
        const machineParam = typeof req.query.machine === 'string' ? req.query.machine : undefined;
        const enrichedHtml = await injectSeoHeadIntoHtml(transformed, baseUrl, machineParam);
        res.status(200).set('Content-Type', 'text/html; charset=utf-8').send(enrichedHtml);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HaoSail Machinery full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

