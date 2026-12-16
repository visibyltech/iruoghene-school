import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');
const VERIFIED_PAYMENTS_FILE = path.resolve(DATA_DIR, 'verified-payments.json');
const CONFIG_FILE = path.resolve(ROOT_DIR, 'firebase-applet-config.json');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

interface FirebaseConfigFile {
  projectId?: string;
}

let firebaseProjectId = '';
if (fs.existsSync(CONFIG_FILE)) {
  try {
    const raw = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8')) as FirebaseConfigFile;
    if (raw.projectId && raw.projectId !== 'remixed-project-id') {
      firebaseProjectId = raw.projectId;
    }
  } catch {
    // Ignore malformed config file
  }
}

const adminApp =
  firebaseProjectId !== ''
    ? getApps().length > 0
      ? getApp()
      : initializeApp({ projectId: firebaseProjectId })
    : null;

const ALLOWED_MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ADMISSION_FEE_KOBO = 500000; // ₦5,000.00
const ADMISSION_FEE_NGN = 5000;
const REFERENCE_CODE_REGEX = /^IDS-[0-9]{4}-[A-Z0-9]{5,8}$/;

interface VerifiedPaymentRecord {
  referenceCode: string;
  applicationId: string;
  paystackReference: string;
  amountNgn: number;
  currency: string;
  paidAt: string;
  channel: string;
  gatewayResponse: string;
  customerEmail: string;
}

function readVerifiedPayments(): Record<string, VerifiedPaymentRecord> {
  if (!fs.existsSync(VERIFIED_PAYMENTS_FILE)) {
    return {};
  }
  try {
    return JSON.parse(fs.readFileSync(VERIFIED_PAYMENTS_FILE, 'utf8')) as Record<
      string,
      VerifiedPaymentRecord
    >;
  } catch {
    return {};
  }
}

function writeVerifiedPayment(record: VerifiedPaymentRecord): void {
  const current = readVerifiedPayments();
  current[record.referenceCode] = record;
  fs.writeFileSync(VERIFIED_PAYMENTS_FILE, JSON.stringify(current, null, 2), 'utf8');
}

async function verifyBearerToken(req: Request): Promise<{ uid: string; email?: string; emailVerified?: boolean } | null> {
  if (!adminApp) return null;
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;
  try {
    const decoded = await getAuth(adminApp).verifyIdToken(token);
    return {
      uid: decoded.uid,
      email: decoded.email,
      emailVerified: decoded.email_verified,
    };
  } catch {
    return null;
  }
}

function sanitizeBase64Payload(dataUrlOrBase64: string): { mimeFromHeader?: string; rawBase64: string } {
  const match = /^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/.exec(dataUrlOrBase64);
  if (match) {
    return { mimeFromHeader: match[1], rawBase64: match[2] };
  }
  return { rawBase64: dataUrlOrBase64 };
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '10mb' }));

  // Serve uploaded documents and admin gallery photos safely
  app.use(
    '/uploads',
    express.static(UPLOAD_DIR, {
      fallthrough: false,
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      },
    }),
  );

  app.use('/uploads', (_err: unknown, _req: Request, res: Response, _next: unknown) => {
    res.status(404).json({ error: 'Uploaded file not found.' });
  });

  // File Upload API (handles both Admin gallery/news photos and Parent admission documents)
  app.post('/api/upload', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        kind?: string;
        mimeType?: string;
        dataBase64?: string;
        originalName?: string;
      };

      const kind = typeof body.kind === 'string' ? body.kind : '';
      if (kind !== 'gallery' && kind !== 'news_cover' && kind !== 'admission_doc') {
        res.status(400).json({ error: 'Invalid upload kind.' });
        return;
      }

      // Admin-only uploads require verified Firebase ID token
      if (kind === 'gallery' || kind === 'news_cover') {
        const caller = await verifyBearerToken(req);
        if (!caller || !caller.emailVerified) {
          res.status(401).json({ error: 'Administrator sign-in required for media uploads.' });
          return;
        }
      }

      if (typeof body.dataBase64 !== 'string' || body.dataBase64.length === 0) {
        res.status(400).json({ error: 'Missing file payload.' });
        return;
      }

      const { mimeFromHeader, rawBase64 } = sanitizeBase64Payload(body.dataBase64);
      const mimeType = typeof body.mimeType === 'string' && body.mimeType ? body.mimeType : mimeFromHeader || '';
      const ext = ALLOWED_MIME_EXTENSIONS[mimeType];
      if (!ext) {
        res.status(400).json({ error: 'Unsupported file type. Allowed formats: JPEG, PNG, WebP, or PDF.' });
        return;
      }

      if (kind !== 'admission_doc' && mimeType === 'application/pdf') {
        res.status(400).json({ error: 'Gallery and news covers must be JPEG, PNG, or WebP images.' });
        return;
      }

      const buffer = Buffer.from(rawBase64, 'base64');
      if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
        res.status(400).json({ error: 'File must be between 1 byte and 5 MB.' });
        return;
      }

      const filename = `${kind}-${crypto.randomUUID()}${ext}`;
      const resolvedPath = path.resolve(UPLOAD_DIR, filename);
      if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid storage path.' });
        return;
      }

      fs.writeFileSync(resolvedPath, buffer);
      res.status(201).json({
        url: `/uploads/${filename}`,
        mimeType,
        sizeBytes: buffer.length,
      });
    } catch {
      res.status(500).json({ error: 'Failed to process file upload.' });
    }
  });

  // Payment Gateway Status (never leaks secret key)
  app.get('/api/payments/config', (_req: Request, res: Response) => {
    const configured = Boolean(process.env.PAYSTACK_SECRET_KEY && process.env.PAYSTACK_SECRET_KEY.trim().length > 0);
    res.json({
      gateway: 'paystack',
      configured,
      feeAmountNgn: ADMISSION_FEE_NGN,
      currency: 'NGN',
    });
  });

  // Initialize Paystack Transaction for ₦5,000 Admission Fee
  app.post('/api/payments/initialize', async (req: Request, res: Response) => {
    const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
    const body = req.body as {
      applicationId?: string;
      referenceCode?: string;
      email?: string;
      studentName?: string;
    };

    const applicationId = typeof body.applicationId === 'string' ? body.applicationId.trim() : '';
    const referenceCode = typeof body.referenceCode === 'string' ? body.referenceCode.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const studentName = typeof body.studentName === 'string' ? body.studentName.trim() : '';

    if (!applicationId || !REFERENCE_CODE_REGEX.test(referenceCode) || !email.includes('@')) {
      res.status(400).json({ ok: false, error: 'Invalid application reference or parent email address.' });
      return;
    }

    if (!secretKey) {
      res.status(503).json({
        ok: false,
        configured: false,
        error:
          'Online card/bank gateway (PAYSTACK_SECRET_KEY) is not configured yet. Please complete payment via School Bank Transfer and upload your receipt for Bursar verification.',
      });
      return;
    }

    try {
      const originHeader = req.headers.origin;
      const hostHeader = req.get('host');
      const proto = req.protocol || 'https';
      const baseUrl =
        (typeof process.env.APP_URL === 'string' && process.env.APP_URL.startsWith('http')
          ? process.env.APP_URL
          : originHeader || `${proto}://${hostHeader}`) || '';

      const paystackReference = `IDS-PAY-${referenceCode}-${Date.now().toString(36).toUpperCase()}`;
      const callbackUrl = `${baseUrl.replace(/\/$/, '')}/admissions?tab=status&ref=${encodeURIComponent(referenceCode)}&paystackRef=${encodeURIComponent(paystackReference)}`;

      const paystackRes = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          amount: ADMISSION_FEE_KOBO,
          currency: 'NGN',
          reference: paystackReference,
          callback_url: callbackUrl,
          metadata: {
            applicationId,
            referenceCode,
            studentName,
            purpose: 'Irugene Demonstration School Admission Application Fee',
          },
        }),
      });

      const payload = (await paystackRes.json()) as {
        status?: boolean;
        message?: string;
        data?: { authorization_url?: string; access_code?: string; reference?: string };
      };

      if (!paystackRes.ok || !payload.status || !payload.data?.authorization_url) {
        res.status(502).json({
          ok: false,
          configured: true,
          error: payload.message || 'Unable to initialize Paystack transaction.',
        });
        return;
      }

      res.json({
        ok: true,
        configured: true,
        authorizationUrl: payload.data.authorization_url,
        accessCode: payload.data.access_code,
        paystackReference: payload.data.reference || paystackReference,
      });
    } catch {
      res.status(502).json({
        ok: false,
        configured: true,
        error: 'Network error while connecting to Paystack gateway.',
      });
    }
  });

  // Verify Paystack Transaction against Paystack API (never simulated)
  app.post('/api/payments/verify', async (req: Request, res: Response) => {
    const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
    const body = req.body as {
      paystackReference?: string;
      referenceCode?: string;
      applicationId?: string;
    };

    const paystackReference = typeof body.paystackReference === 'string' ? body.paystackReference.trim() : '';
    const referenceCode = typeof body.referenceCode === 'string' ? body.referenceCode.trim() : '';
    const applicationId = typeof body.applicationId === 'string' ? body.applicationId.trim() : '';

    if (!paystackReference || !/^[a-zA-Z0-9_.\-]+$/.test(paystackReference) || !REFERENCE_CODE_REGEX.test(referenceCode)) {
      res.status(400).json({ ok: false, verified: false, error: 'Invalid Paystack or application reference.' });
      return;
    }

    if (!secretKey) {
      res.status(503).json({
        ok: false,
        verified: false,
        configured: false,
        error: 'Paystack verification is unavailable because PAYSTACK_SECRET_KEY is not configured.',
      });
      return;
    }

    try {
      const verifyRes = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(paystackReference)}`,
        {
          headers: {
            Authorization: `Bearer ${secretKey}`,
          },
        },
      );

      const payload = (await verifyRes.json()) as {
        status?: boolean;
        message?: string;
        data?: {
          status?: string;
          amount?: number;
          currency?: string;
          paid_at?: string;
          channel?: string;
          gateway_response?: string;
          customer?: { email?: string };
          metadata?: { referenceCode?: string };
        };
      };

      const data = payload.data;
      if (
        !verifyRes.ok ||
        !payload.status ||
        !data ||
        data.status !== 'success' ||
        typeof data.amount !== 'number' ||
        data.amount < ADMISSION_FEE_KOBO ||
        data.currency !== 'NGN'
      ) {
        res.status(400).json({
          ok: false,
          verified: false,
          error: payload.message || 'Transaction has not been confirmed as paid by Paystack.',
          gatewayStatus: data?.status || 'unverified',
        });
        return;
      }

      const record: VerifiedPaymentRecord = {
        referenceCode,
        applicationId,
        paystackReference,
        amountNgn: Math.round(data.amount / 100),
        currency: data.currency,
        paidAt: data.paid_at || new Date().toISOString(),
        channel: data.channel || 'paystack',
        gatewayResponse: data.gateway_response || 'Approved',
        customerEmail: data.customer?.email || '',
      };

      writeVerifiedPayment(record);
      res.json({ ok: true, verified: true, receipt: record });
    } catch {
      res.status(502).json({
        ok: false,
        verified: false,
        error: 'Failed to reach Paystack verification endpoint.',
      });
    }
  });

  // Read genuinely verified Paystack receipt (if any) for a referenceCode
  app.get('/api/payments/verified/:referenceCode', (req: Request, res: Response) => {
    const referenceCode = typeof req.params.referenceCode === 'string' ? req.params.referenceCode.trim() : '';
    if (!REFERENCE_CODE_REGEX.test(referenceCode)) {
      res.status(400).json({ verified: false, error: 'Invalid reference code format.' });
      return;
    }
    const ledger = readVerifiedPayments();
    const record = ledger[referenceCode];
    if (!record) {
      res.json({ verified: false });
      return;
    }
    res.json({ verified: true, receipt: record });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    const publicDir = path.resolve(ROOT_DIR, 'public');
    if (fs.existsSync(publicDir)) {
      app.use(express.static(publicDir));
    }
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Irugene Demonstration School server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
