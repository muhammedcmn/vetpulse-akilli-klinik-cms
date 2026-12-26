import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DB_PATH = path.join(ROOT_DIR, 'public', 'data', 'cms-db.json');
const DIST_DB_PATH = path.join(ROOT_DIR, 'dist', 'data', 'cms-db.json');
const MESSAGES_PATH = path.join(__dirname, 'messages.json');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const app = express();
app.use(cors());
app.use(express.json({ limit: '15mb' }));

const ADMIN_USERNAME = process.env.CMS_ADMIN_USER || 'vetadmin';
const PASSWORD_SALT = 'vetpulse_mbil215_v1:';
const ADMIN_PASSWORD_HASH =
  process.env.CMS_ADMIN_HASH ||
  'b458298dec22dec0fd0c86651ae767d23954eb0d916e30b4fb996067272817d3';

const sessions = new Map();

function hashPassword(password) {
  return crypto
    .createHash('sha256')
    .update(PASSWORD_SALT + String(password || ''))
    .digest('hex');
}

function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch (err) {
    console.error('JSON read error:', filePath, err.message);
    return fallback;
  }
}

function writeJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: 'Yetkisiz erişim / Unauthorized' });
  }
  const session = sessions.get(token);
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return res.status(401).json({ error: 'Oturum süresi doldu / Session expired' });
  }
  req.user = session;
  next();
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mode: 'server', timestamp: new Date().toISOString() });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  const validUser = String(username || '').trim() === ADMIN_USERNAME;
  const validPass = hashPassword(password) === ADMIN_PASSWORD_HASH;

  if (!validUser || !validPass) {
    return res.status(401).json({
      error: 'Kullanıcı adı veya parola hatalı. / Invalid username or password.'
    });
  }

  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, {
    username: ADMIN_USERNAME,
    createdAt: Date.now(),
    expiresAt: Date.now() + 1000 * 60 * 60 * 12
  });

  res.json({ token, username: ADMIN_USERNAME });
});

app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (token) sessions.delete(token);
  res.json({ ok: true });
});

app.get('/api/auth/verify', requireAuth, (req, res) => {
  res.json({ ok: true, username: req.user.username });
});

app.get('/api/cms', (_req, res) => {
  const data = readJson(DB_PATH, null);
  if (!data) {
    return res.status(404).json({ error: 'Veritabanı bulunamadı' });
  }
  res.json(data);
});

app.put('/api/cms', requireAuth, (req, res) => {
  const payload = req.body;
  if (!payload || typeof payload !== 'object' || !payload.pages || !payload.settings) {
    return res.status(400).json({ error: 'Geçersiz CMS veri yapısı' });
  }
  payload.updatedAt = new Date().toISOString();
  writeJson(DB_PATH, payload);
  if (fs.existsSync(path.dirname(DIST_DB_PATH))) {
    writeJson(DIST_DB_PATH, payload);
  }
  res.json({ ok: true, updatedAt: payload.updatedAt });
});

app.post('/api/contact', (req, res) => {
  const { name, email, phone, subject, message, lang } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Zorunlu alanlar eksik' });
  }
  const messages = readJson(MESSAGES_PATH, []);
  const entry = {
    id: 'msg-' + Date.now(),
    name: String(name).trim().slice(0, 120),
    email: String(email).trim().slice(0, 160),
    phone: String(phone || '').trim().slice(0, 40),
    subject: String(subject || '').trim().slice(0, 160),
    message: String(message).trim().slice(0, 3000),
    lang: lang === 'en' ? 'en' : 'tr',
    createdAt: new Date().toISOString()
  };
  messages.unshift(entry);
  writeJson(MESSAGES_PATH, messages);
  res.status(201).json({ ok: true, id: entry.id });
});

app.get('/api/messages', requireAuth, (_req, res) => {
  res.json(readJson(MESSAGES_PATH, []));
});

app.delete('/api/messages/:id', requireAuth, (req, res) => {
  const messages = readJson(MESSAGES_PATH, []).filter((m) => m.id !== req.params.id);
  writeJson(MESSAGES_PATH, messages);
  res.json({ ok: true });
});

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API bulunamadı' });
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const PORT = Number(process.env.PORT || 3001);
app.listen(PORT, () => {
  console.log(`VetPulse CMS server running at http://localhost:${PORT}`);
});
