const STORAGE_DATA_KEY = 'vetpulse_cms_data_v1';
const STORAGE_MESSAGES_KEY = 'vetpulse_cms_messages_v1';
const STORAGE_SESSION_KEY = 'vetpulse_cms_session_v1';
const CHANNEL_NAME = 'vetpulse_cms';

// Salted SHA-256 verification for static hosting mode (GitHub Pages / Vercel)
const ADMIN_USERNAME = 'vetadmin';
const PASSWORD_SALT = 'vetpulse_mbil215_v1:';
const ADMIN_PASSWORD_HASH =
  'b458298dec22dec0fd0c86651ae767d23954eb0d916e30b4fb996067272817d3';

let cachedMode = null; // 'server' | 'static'

function getChannel() {
  if (typeof BroadcastChannel === 'undefined') return null;
  return new BroadcastChannel(CHANNEL_NAME);
}

export function broadcastCmsUpdate(updatedAt) {
  const ch = getChannel();
  if (!ch) return;
  ch.postMessage({ type: 'CMS_UPDATED', updatedAt: updatedAt || new Date().toISOString() });
  ch.close();
}

export function subscribeCmsUpdates(callback) {
  const ch = getChannel();
  const handleStorage = (e) => {
    if (e.key === STORAGE_DATA_KEY) callback();
  };
  window.addEventListener('storage', handleStorage);
  if (ch) {
    ch.onmessage = (event) => {
      if (event?.data?.type === 'CMS_UPDATED') callback();
    };
  }
  return () => {
    window.removeEventListener('storage', handleStorage);
    if (ch) ch.close();
  };
}

async function sha256Hex(text) {
  const enc = new TextEncoder().encode(text);
  if (window.crypto && window.crypto.subtle) {
    const buf = await window.crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  throw new Error('Güvenli özetleme (Web Crypto API) bu tarayıcıda desteklenmiyor.');
}

async function detectApiMode() {
  if (cachedMode) return cachedMode;
  // On GitHub Pages static hosts avoid unnecessary /api error logs
  if (window.location.hostname.endsWith('github.io')) {
    cachedMode = 'static';
    return cachedMode;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 900);
    const res = await fetch('./api/health', { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      if (json && json.ok) {
        cachedMode = 'server';
        return cachedMode;
      }
    }
  } catch {
    // Fallback cleanly to static GitHub Pages mode
  }
  cachedMode = 'static';
  return cachedMode;
}

export function getSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_SESSION_KEY) || localStorage.getItem(STORAGE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
      clearSession();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearSession() {
  sessionStorage.removeItem(STORAGE_SESSION_KEY);
  localStorage.removeItem(STORAGE_SESSION_KEY);
}

export async function getStorageMode() {
  return detectApiMode();
}

export async function loadCmsData() {
  const mode = await detectApiMode();
  if (mode === 'server') {
    try {
      const res = await fetch('./api/cms', { cache: 'no-store' });
      if (res.ok) {
        const serverData = await res.json();
        return serverData;
      }
    } catch {
      // Fallback to localStorage/seed if server fails unexpectedly
    }
  }

  // Static mode: check localStorage first so CMS edits persist across reloads
  try {
    const localRaw = localStorage.getItem(STORAGE_DATA_KEY);
    if (localRaw) {
      const parsed = JSON.parse(localRaw);
      if (parsed && parsed.pages && parsed.settings) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupt local data
  }

  const res = await fetch('./data/cms-db.json', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Başlangıç CMS verisi yüklenemedi.');
  }
  const seed = await res.json();
  return seed;
}

export async function saveCmsData(nextData) {
  const payload = {
    ...nextData,
    updatedAt: new Date().toISOString()
  };
  const mode = await detectApiMode();
  const session = getSession();

  if (mode === 'server' && session?.token) {
    const res = await fetch('./api/cms', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.token}`
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Sunucuya kaydedilemedi.');
    }
    try {
      localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota warning
    }
    broadcastCmsUpdate(payload.updatedAt);
    return { mode: 'server', data: payload };
  }

  try {
    localStorage.setItem(STORAGE_DATA_KEY, JSON.stringify(payload));
  } catch {
    throw new Error('Tarayıcı depolama alanı doldu. Daha küçük görseller yükleyin veya JSON yedek indirin.');
  }
  broadcastCmsUpdate(payload.updatedAt);
  return { mode: 'static', data: payload };
}

export async function resetCmsToSeed() {
  localStorage.removeItem(STORAGE_DATA_KEY);
  const res = await fetch('./data/cms-db.json', { cache: 'no-store' });
  const seed = await res.json();
  const mode = await detectApiMode();
  const session = getSession();
  if (mode === 'server' && session?.token) {
    await saveCmsData(seed);
  } else {
    broadcastCmsUpdate(new Date().toISOString());
  }
  return seed;
}

export async function loginAdmin(username, password) {
  const cleanUser = String(username || '').trim();
  const mode = await detectApiMode();

  if (mode === 'server') {
    const res = await fetch('./api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: cleanUser, password })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Kullanıcı adı veya parola hatalı.');
    }
    const result = await res.json();
    const session = {
      token: result.token,
      username: result.username,
      mode: 'server',
      expiresAt: Date.now() + 1000 * 60 * 60 * 12
    };
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(session));
    return session;
  }

  // Static mode verification via salted SHA-256
  const digest = await sha256Hex(PASSWORD_SALT + String(password || ''));
  if (cleanUser !== ADMIN_USERNAME || digest !== ADMIN_PASSWORD_HASH) {
    throw new Error('Kullanıcı adı veya parola hatalı. / Invalid username or password.');
  }
  const session = {
    token: 'static-' + digest.slice(0, 20),
    username: ADMIN_USERNAME,
    mode: 'static',
    expiresAt: Date.now() + 1000 * 60 * 60 * 12
  };
  localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function logoutAdmin() {
  const session = getSession();
  if (session?.mode === 'server' && session?.token) {
    await fetch('./api/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${session.token}` }
    }).catch(() => {});
  }
  clearSession();
}

export async function submitContactMessage(formValues) {
  const mode = await detectApiMode();
  const entry = {
    id: 'msg-' + Date.now(),
    name: String(formValues.name || '').trim(),
    email: String(formValues.email || '').trim(),
    phone: String(formValues.phone || '').trim(),
    subject: String(formValues.subject || '').trim(),
    message: String(formValues.message || '').trim(),
    lang: formValues.lang === 'en' ? 'en' : 'tr',
    createdAt: new Date().toISOString()
  };

  if (mode === 'server') {
    const res = await fetch('./api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry)
    });
    if (!res.ok) throw new Error('Mesaj gönderilemedi.');
    return res.json();
  }

  const existing = JSON.parse(localStorage.getItem(STORAGE_MESSAGES_KEY) || '[]');
  existing.unshift(entry);
  localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(existing));
  broadcastCmsUpdate(entry.createdAt);
  return { ok: true, id: entry.id };
}

export async function loadMessages() {
  const mode = await detectApiMode();
  const session = getSession();
  if (mode === 'server' && session?.token) {
    const res = await fetch('./api/messages', {
      headers: { Authorization: `Bearer ${session.token}` }
    });
    if (res.ok) return res.json();
  }
  try {
    return JSON.parse(localStorage.getItem(STORAGE_MESSAGES_KEY) || '[]');
  } catch {
    return [];
  }
}

export async function deleteMessage(id) {
  const mode = await detectApiMode();
  const session = getSession();
  if (mode === 'server' && session?.token) {
    await fetch(`./api/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${session.token}` }
    });
    return;
  }
  const existing = JSON.parse(localStorage.getItem(STORAGE_MESSAGES_KEY) || '[]');
  const next = existing.filter((m) => m.id !== id);
  localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(next));
}

export function extractYouTubeEmbedUrl(url) {
  if (!url) return null;
  const trimmed = url.trim();
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}?rel=0`;
  }
  return null;
}
