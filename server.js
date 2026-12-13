import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { fal } from '@fal-ai/client';
import { File } from 'node:buffer';
import { readFile, unlink } from 'node:fs/promises';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = Number(process.env.PORT || 3000);
const TEXT_MODEL = 'bytedance/seedance-2.5/us/text-to-video';
const REFERENCE_MODEL = 'bytedance/seedance-2.5/us/reference-to-video';
const jobs = new Map();

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false })); // Inline UI script is used by the supplied single-page app.
app.use(express.json({ limit: '1mb' }));

// Optional Basic Auth. Set both values before publishing the site to the internet.
const siteUser = process.env.SITE_USER || '';
const sitePassword = process.env.SITE_PASSWORD || '';
function constantTimeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
}
if (siteUser && sitePassword) {
  app.use((req, res, next) => {
    const header = req.headers.authorization || '';
    const [scheme, encoded] = header.split(' ');
    if (scheme === 'Basic' && encoded) {
      let decoded = '';
      try { decoded = Buffer.from(encoded, 'base64').toString('utf8'); } catch {}
      const splitAt = decoded.indexOf(':');
      if (splitAt >= 0) {
        const user = decoded.slice(0, splitAt);
        const pass = decoded.slice(splitAt + 1);
        if (constantTimeEqual(user, siteUser) && constantTimeEqual(pass, sitePassword)) return next();
      }
    }
    res.setHeader('WWW-Authenticate', 'Basic realm="shohruhboy2027", charset="UTF-8"');
    return res.status(401).send('Kirish uchun login va parol kiriting.');
  });
}

const generationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.GENERATION_LIMIT || 5),
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Juda ko‘p generatsiya so‘rovi. 15 daqiqadan keyin qayta urinib ko‘ring.' },
});
const statusLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 240,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

const upload = multer({
  storage: multer.diskStorage({
    destination: os.tmpdir(),
    filename: (_req, file, cb) => cb(null, `shohruh-ref-${randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 100 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['video/mp4', 'video/quicktime', 'application/mp4'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(file.mimetype) || ['.mp4', '.mov'].includes(ext)) return cb(null, true);
    cb(new Error('Faqat MP4 yoki MOV video fayl yuklang.'));
  },
});

function requireFalKey(_req, res, next) {
  if (!process.env.FAL_KEY) return res.status(503).json({ error: 'Serverda FAL_KEY sozlanmagan. .env faylga fal.ai API kalitini kiriting.' });
  fal.config({ credentials: process.env.FAL_KEY });
  next();
}

app.get('/api/health', (_req, res) => {
  res.json({ ready: Boolean(process.env.FAL_KEY), engine: 'Seedance 2.5', provider: 'fal.ai' });
});

// Read-only fal.ai credit balance. FAL_KEY must include billing:usage:read permission.
app.get('/api/balance', async (_req, res) => {
  const billingKey = process.env.FAL_BILLING_KEY || process.env.FAL_KEY;
  if (!billingKey) return res.status(503).json({ error: 'fal.ai billing kaliti sozlanmagan.' });
  try {
    const response = await fetch('https://api.fal.ai/v1/account/billing?expand=credits', {
      headers: { Authorization: `Key ${billingKey}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(10000),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = response.status === 403
        ? 'FAL_KEY uchun billing:usage:read ruxsati kerak. fal.ai da BILLING yoki READONLY ruxsatli kalit yarating.'
        : (data?.error?.message || `fal.ai balans API xatosi (${response.status}).`);
      return res.status(response.status === 403 ? 403 : 502).json({ error: message });
    }
    const balance = Number(data?.credits?.current_balance);
    if (!Number.isFinite(balance)) return res.status(502).json({ error: 'fal.ai javobida balans topilmadi.' });
    return res.json({ balance, currency: data?.credits?.currency || 'USD', username: data?.username || null });
  } catch (error) {
    console.error('Balance fetch error:', error?.message || error);
    return res.status(502).json({ error: 'Balansni tekshirish vaqtida xato yuz berdi.' });
  }
});

app.post('/api/generate', generationLimiter, requireFalKey, upload.single('referenceFile'), async (req, res) => {
  let tempFile = req.file?.path;
  try {
    const prompt = String(req.body.prompt || '').trim();
    const mode = String(req.body.mode || 'text');
    const durationNum = Math.max(4, Math.min(30, Number.parseInt(req.body.duration || '10', 10) || 10));
    const aspectRatio = ['16:9', '9:16', '1:1', '4:3', '3:4', '21:9'].includes(req.body.aspectRatio) ? req.body.aspectRatio : '16:9';
    const resolution = ['480p', '720p', '1080p', '4k'].includes(req.body.resolution) ? req.body.resolution : '1080p';
    const generateAudio = String(req.body.generateAudio || 'true') !== 'false';

    if (!prompt) return res.status(400).json({ error: 'Video prompt yozilmagan.' });
    if (!['text', 'ref'].includes(mode)) return res.status(400).json({ error: 'Noto‘g‘ri generatsiya rejimi.' });

    let modelId = TEXT_MODEL;
    const input = {
      prompt,
      duration: String(durationNum),
      aspect_ratio: aspectRatio,
      resolution,
      generate_audio: generateAudio,
      output_format: 'mp4',
    };

    if (mode === 'ref') {
      if (!req.file) return res.status(400).json({ error: 'Video referens fayl tanlanmagan.' });
      const bytes = await readFile(req.file.path);
      const referenceFile = new File([bytes], path.basename(req.file.originalname), {
        type: req.file.mimetype || 'video/mp4',
      });
      const referenceUrl = await fal.storage.upload(referenceFile);
      modelId = REFERENCE_MODEL;
      input.task = 'reference';
      input.video_urls = [referenceUrl];
      input.prompt = `Use @Video1 as the main video reference for motion, action, framing, and scene continuity. Follow the user's requested changes while keeping the reference person's identity and facial features consistent.\n\n${prompt}`;
    }

    const submitted = await fal.queue.submit(modelId, { input });
    const jobId = randomUUID();
    jobs.set(jobId, {
      requestId: submitted.request_id,
      modelId,
      owner: req.ip,
      createdAt: Date.now(),
    });
    res.json({ jobId, status: 'IN_QUEUE', model: 'Seedance 2.5' });
  } catch (error) {
    console.error('Generation submit error:', error?.message || error);
    res.status(502).json({ error: 'AI so‘rovini yuborishda xato: ' + (error?.message || 'Noma’lum xato') });
  } finally {
    if (tempFile) await unlink(tempFile).catch(() => {});
  }
});

app.get('/api/status/:jobId', statusLimiter, requireFalKey, async (req, res) => {
  try {
    const job = jobs.get(req.params.jobId);
    if (!job || job.owner !== req.ip) return res.status(404).json({ error: 'Generatsiya vazifasi topilmadi yoki muddati tugagan.' });

    const state = await fal.queue.status(job.modelId, { requestId: job.requestId, logs: false });
    const status = String(state.status || 'IN_PROGRESS').toUpperCase();

    if (status === 'COMPLETED') {
      if (!job.videoUrl) {
        const result = await fal.queue.result(job.modelId, { requestId: job.requestId });
        job.videoUrl = result?.data?.video?.url || result?.video?.url || '';
        if (!job.videoUrl) throw new Error('AI natijasi qaytdi, lekin video manzili topilmadi.');
      }
      return res.json({ status: 'COMPLETED', videoUrl: job.videoUrl });
    }
    if (status === 'FAILED' || status === 'ERROR') {
      jobs.delete(req.params.jobId);
      return res.json({ status: 'FAILED', error: 'AI video generatsiyasini bajara olmadi. Prompt yoki referens faylni tekshirib qayta urinib ko‘ring.' });
    }
    return res.json({ status });
  } catch (error) {
    console.error('Generation status error:', error?.message || error);
    res.status(502).json({ error: 'Generatsiya holatini tekshirishda xato: ' + (error?.message || 'Noma’lum xato') });
  }
});

app.use(express.static(__dirname, { etag: true, maxAge: '1h', index: 'index.html' }));
app.use((_req, res) => res.sendFile(path.join(__dirname, 'index.html')));

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Video fayl 100 MB dan katta. Kichikroq MP4/MOV fayl tanlang.' : err.message;
    return res.status(400).json({ error: message });
  }
  console.error('Server error:', err?.message || err);
  res.status(400).json({ error: err?.message || 'So‘rovni bajarib bo‘lmadi.' });
});

app.listen(PORT, () => {
  console.log(`shohruhboy2027 ishlayapti: http://localhost:${PORT}`);
  console.log(`Seedance API kaliti: ${process.env.FAL_KEY ? 'sozlangan' : 'hali kiritilmagan'}`);
});
