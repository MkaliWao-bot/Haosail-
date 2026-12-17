import {
  AdvisorApiError,
  checkRateLimit,
  generateAdvisorReply,
  isGeminiConfigured,
  validateMessages,
} from '../server/advisorService';
import {
  analyzeEquipmentSpecifications,
  EquipmentAnalyzeError,
  saveEquipmentAiReference,
} from '../server/equipmentAnalyzeService';
import {
  EmailEventType,
  isEmailConfigured,
  sendTransactionalEmail,
} from '../server/notificationService';
import {
  invalidateOrderCatalogCache,
  OrderVerificationError,
  processAuthoritativeOrder,
  verifyFirebaseIdToken,
  VerifyOrderInput,
} from '../server/orderService';
import {
  claimInitialTempStaffPasscode,
  getTempStaffAuthStatus,
  loginWithTempStaffPasscode,
  StaffAuthError,
  verifyTempStaffBearerToken,
} from '../server/staffAuthService';
import {
  createTempCatalogProduct,
  deleteTempCatalogOverride,
  deleteTempCatalogProduct,
  readTempCatalog,
  saveTempCatalogOverride,
  TempCatalogError,
  updateTempCatalogProduct,
} from '../server/staffCatalogStore';
import {
  getCatalogMediaById,
  importImageFromGoogleDrive,
  saveBase64MachineImage,
  UploadApiError,
  verifyAdminCaller,
} from '../server/uploadService';

interface ServerlessRequest {
  method?: string;
  url?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  setHeader: (name: string, value: string) => void;
  json: (body: unknown) => void;
  send: (body: unknown) => void;
}

function getClientIp(req: ServerlessRequest): string {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (Array.isArray(forwarded) && forwarded[0]) return forwarded[0];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return 'vercel-client';
}

function parseBody(req: ServerlessRequest): Record<string, unknown> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  const raw = Buffer.isBuffer(req.body)
    ? req.body.toString('utf-8')
    : typeof req.body === 'string'
      ? req.body
      : '';
  if (!raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function getRouteSegments(req: ServerlessRequest): string[] {
  const queryRoute = req.query?.__route;
  const fromQuery =
    typeof queryRoute === 'string'
      ? queryRoute
      : Array.isArray(queryRoute)
        ? queryRoute[0] || ''
        : '';
  const urlPath = (req.url || '').split('?')[0].replace(/^\/api\/?/, '');
  const target = (fromQuery || urlPath).replace(/^\/+|\/+$/g, '');
  if (!target || target === 'index') return [];
  return target.split('/').filter(Boolean);
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse) {
  const method = (req.method || 'GET').toUpperCase();
  const segments = getRouteSegments(req);
  const clientIp = getClientIp(req);
  const authHeader = req.headers?.authorization;

  try {
    // 1. Health check: GET /api/health
    if (segments[0] === 'health' && segments.length === 1) {
      if (method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed. Use GET.' });
      }
      return res.status(200).json({
        status: 'ok',
        service: 'haosail-machinery-api',
        geminiConfigured: isGeminiConfigured(),
        emailConfigured: isEmailConfigured(),
        timestamp: new Date().toISOString(),
      });
    }

    // 2. Uploaded Media Delivery: GET /api/media/:mediaId
    if (segments[0] === 'media' && segments.length === 2) {
      if (method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed. Use GET.' });
      }
      const media = await getCatalogMediaById(decodeURIComponent(segments[1]));
      if (!media) {
        return res.status(404).json({ error: 'Media asset not found.' });
      }
      res.setHeader('Content-Type', media.mimeType);
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).send(media.buffer);
    }

    // 3. Machinery Uploads: POST /api/uploads/image | POST /api/uploads/from-drive
    if (segments[0] === 'uploads' && segments.length === 2) {
      if (method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed. Use POST.' });
      }
      if (!checkRateLimit(`uploads:${clientIp}`)) {
        return res.status(429).json({ error: 'Too many upload requests. Please wait a moment.' });
      }

      const body = parseBody(req);
      try {
        await verifyAdminCaller(authHeader);
        if (segments[1] === 'image') {
          const saved = await saveBase64MachineImage(body.dataUrlOrBase64, authHeader);
          return res.status(201).json(saved);
        }
        if (segments[1] === 'from-drive') {
          const saved = await importImageFromGoogleDrive(
            body.fileId,
            body.driveAccessToken,
            authHeader
          );
          return res.status(201).json(saved);
        }
      } catch (err: unknown) {
        if (err instanceof UploadApiError) {
          return res.status(err.status).json({ error: err.message });
        }
        console.error('Vercel /api/uploads error:', err);
        return res.status(500).json({ error: 'Unable to process image upload.' });
      }
    }

    // 4. Equipment AI Analysis & Reference: POST /api/equipment/analyze | /api/equipment/reference
    if (segments[0] === 'equipment' && segments.length === 2) {
      if (method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed. Use POST.' });
      }
      const body = parseBody(req);

      if (segments[1] === 'analyze') {
        if (!checkRateLimit(`analyze:${clientIp}`)) {
          return res
            .status(429)
            .json({ error: 'Too many specification analysis requests. Please wait a moment.' });
        }
        try {
          await verifyAdminCaller(authHeader);
          const result = await analyzeEquipmentSpecifications({
            imageUrl: typeof body.imageUrl === 'string' ? body.imageUrl : undefined,
            inlineImageDataUrl:
              typeof body.inlineImageDataUrl === 'string' ? body.inlineImageDataUrl : undefined,
            fileName: typeof body.fileName === 'string' ? body.fileName : undefined,
            machineTitle: typeof body.machineTitle === 'string' ? body.machineTitle : undefined,
            categoryHint: typeof body.categoryHint === 'string' ? body.categoryHint : undefined,
          });
          return res.status(200).json(result);
        } catch (err: unknown) {
          if (err instanceof UploadApiError || err instanceof EquipmentAnalyzeError) {
            return res.status(err.status).json({ error: err.message });
          }
          console.error('Vercel /api/equipment/analyze error:', err);
          return res
            .status(500)
            .json({ error: 'Unable to analyze equipment specifications right now.' });
        }
      }

      if (segments[1] === 'reference') {
        try {
          await verifyAdminCaller(authHeader);
          const machineName = typeof body.machineName === 'string' ? body.machineName : '';
          if (!machineName.trim()) {
            return res.status(400).json({ error: 'machineName is required.' });
          }
          const category = typeof body.category === 'string' ? body.category : undefined;
          const capacity = typeof body.capacity === 'string' ? body.capacity : undefined;
          const motor = typeof body.motor === 'string' ? body.motor : undefined;
          await saveEquipmentAiReference({
            sku: typeof body.sku === 'string' ? body.sku : undefined,
            machineName,
            imageUrl: typeof body.imageUrl === 'string' ? body.imageUrl : undefined,
            category,
            capacity,
            motor,
            voltage: typeof body.voltage === 'string' ? body.voltage : undefined,
            features: Array.isArray(body.features) ? (body.features as string[]) : [],
            visualReferenceSummary:
              typeof body.visualReferenceSummary === 'string' &&
              body.visualReferenceSummary.trim()
                ? body.visualReferenceSummary
                : `${machineName.trim()} (${category || 'machinery'}): ${capacity || ''}, ${
                    motor || ''
                  }`,
            analyzedImage: Boolean(body.analyzedImage),
          });
          return res.status(200).json({ ok: true });
        } catch (err: unknown) {
          if (err instanceof UploadApiError) {
            return res.status(err.status).json({ error: err.message });
          }
          console.error('Vercel /api/equipment/reference error:', err);
          return res.status(500).json({ error: 'Unable to save equipment AI reference.' });
        }
      }
    }

    // 5. Temporary Staff Auth: /api/staff-auth/*
    if (segments[0] === 'staff-auth' && segments.length === 2) {
      if (segments[1] === 'status') {
        if (method !== 'GET') {
          return res.status(405).json({ error: 'Method not allowed. Use GET.' });
        }
        const status = await getTempStaffAuthStatus();
        return res.status(200).json(status);
      }

      if (segments[1] === 'session') {
        if (method !== 'GET') {
          return res.status(405).json({ error: 'Method not allowed. Use GET.' });
        }
        const claims = verifyTempStaffBearerToken(authHeader);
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

      if (segments[1] === 'claim' || segments[1] === 'login') {
        if (method !== 'POST') {
          return res.status(405).json({ error: 'Method not allowed. Use POST.' });
        }
        if (!checkRateLimit(`staff-auth:${clientIp}`)) {
          return res
            .status(429)
            .json({ error: 'Too many attempts. Please wait a minute and try again.' });
        }
        const body = parseBody(req);
        try {
          if (segments[1] === 'claim') {
            const session = await claimInitialTempStaffPasscode(body.passcode, body.staffName);
            return res.status(201).json(session);
          }
          const session = await loginWithTempStaffPasscode(body.passcode, body.staffName);
          return res.status(200).json(session);
        } catch (err: unknown) {
          if (err instanceof StaffAuthError) {
            return res.status(err.status).json({ error: err.message });
          }
          console.error(`Vercel /api/staff-auth/${segments[1]} error:`, err);
          return res.status(500).json({ error: 'Unable to process staff passcode request.' });
        }
      }
    }

    // 6. Temporary Staff Catalog: /api/staff-catalog/*
    if (segments[0] === 'staff-catalog') {
      if (segments.length === 1) {
        if (method !== 'GET') {
          return res.status(405).json({ error: 'Method not allowed. Use GET.' });
        }
        const state = await readTempCatalog();
        return res.status(200).json(state);
      }

      if (segments[1] === 'override') {
        try {
          if (segments.length === 2 && method === 'POST') {
            const caller = await verifyAdminCaller(authHeader);
            const body = parseBody(req);
            const record = await saveTempCatalogOverride(body, caller.email || caller.uid);
            invalidateOrderCatalogCache();
            return res.status(200).json({ ok: true, record });
          }
          if (segments.length === 3 && method === 'DELETE') {
            await verifyAdminCaller(authHeader);
            await deleteTempCatalogOverride(decodeURIComponent(segments[2]));
            invalidateOrderCatalogCache();
            return res.status(200).json({ ok: true });
          }
        } catch (err: unknown) {
          if (err instanceof UploadApiError || err instanceof TempCatalogError) {
            return res.status(err.status).json({ error: err.message });
          }
          console.error('Vercel /api/staff-catalog/override error:', err);
          return res.status(500).json({ error: 'Unable to update catalog override.' });
        }
      }

      if (segments[1] === 'product') {
        try {
          if (segments.length === 2 && method === 'POST') {
            const caller = await verifyAdminCaller(authHeader);
            const body = parseBody(req);
            const record = await createTempCatalogProduct(body, caller.email || caller.uid);
            invalidateOrderCatalogCache();
            return res.status(201).json({ ok: true, productId: record.productId, record });
          }
          if (segments.length === 3 && method === 'PUT') {
            const caller = await verifyAdminCaller(authHeader);
            const body = parseBody(req);
            const record = await updateTempCatalogProduct(
              decodeURIComponent(segments[2]),
              body,
              caller.email || caller.uid
            );
            invalidateOrderCatalogCache();
            return res.status(200).json({ ok: true, record });
          }
          if (segments.length === 3 && method === 'DELETE') {
            await verifyAdminCaller(authHeader);
            await deleteTempCatalogProduct(decodeURIComponent(segments[2]));
            invalidateOrderCatalogCache();
            return res.status(200).json({ ok: true });
          }
        } catch (err: unknown) {
          if (err instanceof UploadApiError || err instanceof TempCatalogError) {
            return res.status(err.status).json({ error: err.message });
          }
          console.error('Vercel /api/staff-catalog/product error:', err);
          return res.status(500).json({ error: 'Unable to process catalog product request.' });
        }
      }
    }

    // 7. Technical Desk Gemini Chat: POST /api/chat
    if (segments[0] === 'chat' && segments.length === 1) {
      if (method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed. Use POST.' });
      }
      if (!checkRateLimit(clientIp)) {
        return res.status(429).json({
          error: 'Too many Technical Desk requests. Please wait a minute before trying again.',
        });
      }
      const body = parseBody(req);
      const validated = validateMessages(body.messages);
      if (!validated.ok) {
        return res.status(400).json({ error: validated.error });
      }
      try {
        const result = await generateAdvisorReply(validated.contents, body.model);
        return res.status(200).json({ reply: result.reply, model: result.modelUsed });
      } catch (err: unknown) {
        if (err instanceof AdvisorApiError) {
          return res.status(err.status).json({ error: err.message });
        }
        console.error('Vercel /api/chat error:', err);
        return res.status(500).json({ error: 'Error processing request with Gemini advisor.' });
      }
    }

    // 8. Authoritative Order Verification: POST /api/orders
    if (segments[0] === 'orders' && segments.length === 1) {
      if (method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed. Use POST.' });
      }
      if (!checkRateLimit(`orders:${clientIp}`)) {
        return res.status(429).json({
          error: 'Too many order requests. Please wait a moment and try again.',
        });
      }
      const body = parseBody(req) as unknown as VerifyOrderInput;
      try {
        const result = await processAuthoritativeOrder(body, authHeader);
        return res.status(200).json(result);
      } catch (err: unknown) {
        if (err instanceof OrderVerificationError) {
          return res.status(err.status).json({ error: err.message });
        }
        console.error('Vercel /api/orders error:', err);
        return res.status(500).json({ error: 'Unable to verify order pricing at this time.' });
      }
    }

    // 9. Dispatch Email Notifications: POST /api/notify
    if (segments[0] === 'notify' && segments.length === 1) {
      if (method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed. Use POST.' });
      }
      if (!checkRateLimit(`notify:${clientIp}`)) {
        return res.status(429).json({ error: 'Rate limit reached.' });
      }
      const verifiedAuth = await verifyFirebaseIdToken(authHeader);
      if (!verifiedAuth) {
        return res.status(401).json({ error: 'Valid Firebase ID token required.' });
      }
      const body = parseBody(req) as {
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
      return res.status(200).json(result);
    }

    return res.status(404).json({ error: 'API endpoint not found.' });
  } catch (err) {
    console.error('Vercel unified API handler error:', err);
    return res.status(500).json({ error: 'Internal API server error.' });
  }
}
