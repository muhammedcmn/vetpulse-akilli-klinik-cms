import React, { useState, useEffect } from 'react';
import {
  FileText,
  Newspaper,
  Images,
  MessageSquare,
  Settings,
  LogOut,
  ExternalLink,
  Plus,
  Trash2,
  Save,
  Download,
  Upload,
  RotateCcw,
  Edit3,
  CheckCircle2,
  AlertCircle,
  Lock,
  ArrowLeft
} from 'lucide-react';
import {
  getSession,
  getStorageMode,
  loginAdmin,
  logoutAdmin,
  saveCmsData,
  resetCmsToSeed,
  loadMessages,
  deleteMessage
} from '../services/cmsService.js';

function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Dosya okunamadı.'));
    reader.readAsDataURL(file);
  });
}

function BilingualInput({ label, value, onChange, textarea = false, rows = 3 }) {
  const valTr = value?.tr ?? '';
  const valEn = value?.en ?? '';
  return (
    <div style={{ marginBottom: '1rem' }}>
      <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.45rem' }}>
        {label}
      </div>
      <div className="admin-bilingual-grid">
        <div className="lang-column">
          <span className="lang-column-badge tr">TR · Türkçe</span>
          {textarea ? (
            <textarea
              className="form-control"
              rows={rows}
              value={valTr}
              onChange={(e) => onChange({ ...value, tr: e.target.value })}
            />
          ) : (
            <input
              type="text"
              className="form-control"
              value={valTr}
              onChange={(e) => onChange({ ...value, tr: e.target.value })}
            />
          )}
        </div>
        <div className="lang-column">
          <span className="lang-column-badge en">EN · English</span>
          {textarea ? (
            <textarea
              className="form-control"
              rows={rows}
              value={valEn}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
            />
          ) : (
            <input
              type="text"
              className="form-control"
              value={valEn}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
            />
          )}
        </div>
      </div>
    </div>
  );
}

const PAGE_DIRECTORY = [
  { key: 'home', label: 'Anasayfa / Home', hash: '#/' },
  { key: 'corporate', label: 'Kurumsal / Corporate', hash: '#/kurumsal' },
  { key: 'solutions', label: 'Çözümler / Solutions', hash: '#/cozumler' },
  { key: 'team', label: 'Ekibimiz / Our Team', hash: '#/ekibimiz' },
  { key: 'gallery', label: 'Galeri / Gallery', hash: '#/galeri' },
  { key: 'articles', label: 'Makaleler / Articles', hash: '#/makaleler' },
  { key: 'contact', label: 'İletişim / Contact', hash: '#/iletisim' }
];

export default function AdminPage({ cms, onCmsSaved }) {
  const [session, setSession] = useState(() => getSession());
  const [mode, setMode] = useState('static');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('pages');
  const [draft, setDraft] = useState(() => cloneData(cms));
  const [editingPageKey, setEditingPageKey] = useState(null);
  const [editingArticleId, setEditingArticleId] = useState(null);
  const [editingGalleryId, setEditingGalleryId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(cloneData(cms));
  }, [cms]);

  useEffect(() => {
    getStorageMode().then(setMode);
  }, []);

  useEffect(() => {
    if (session) {
      loadMessages().then(setMessages).catch(() => {});
    }
  }, [session, activeTab]);

  const showNotice = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => {
      setNotice((prev) => (prev.text === text ? { type: '', text: '' } : prev));
    }, 4500);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const nextSession = await loginAdmin(username, password);
      setSession(nextSession);
      setPassword('');
    } catch (err) {
      setAuthError(err.message || 'Giriş başarısız.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setSession(null);
    setEditingPageKey(null);
    setEditingArticleId(null);
    setEditingGalleryId(null);
  };

  const persistDraft = async (nextDraft, successMsg = 'Değişiklikler kaydedildi ve canlı sitede güncellendi.') => {
    setSaving(true);
    try {
      const result = await saveCmsData(nextDraft);
      setDraft(cloneData(result.data));
      onCmsSaved(result.data);
      showNotice('success', successMsg);
    } catch (err) {
      showNotice('error', err.message || 'Kayıt sırasında hata oluştu.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'cms-db.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed.pages || !parsed.settings) {
        throw new Error('Geçersiz CMS JSON formatı.');
      }
      await persistDraft(parsed, 'JSON yedek başarıyla içe aktarıldı.');
    } catch (err) {
      showNotice('error', err.message || 'JSON dosyası okunamadı.');
    }
    e.target.value = '';
  };

  const handleReset = async () => {
    if (!window.confirm('Tüm içerikler varsayılan başlangıç verisine döndürülecek. Emin misiniz?')) {
      return;
    }
    try {
      const seed = await resetCmsToSeed();
      setDraft(cloneData(seed));
      onCmsSaved(seed);
      setEditingPageKey(null);
      showNotice('success', 'Varsayılan içerikler geri yüklendi.');
    } catch {
      showNotice('error', 'Sıfırlama başarısız.');
    }
  };

  if (!session) {
    return (
      <div className="admin-login-page">
        <div className="admin-login-card">
          <div className="admin-login-logo">
            <img src="./logo.svg" alt="VetPulse Logo" />
          </div>
          <h1 style={{ fontSize: '1.45rem', textAlign: 'center', marginBottom: '0.35rem' }}>
            VetPulse CMS Yönetim Paneli
          </h1>
          <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.92rem', marginBottom: '1.5rem' }}>
            İçerik yönetimi için kullanıcı adı ve parolanızla giriş yapın.
          </p>

          {authError && (
            <div className="alert alert-error">
              <AlertCircle size={18} />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="admin-user">Kullanıcı Adı</label>
              <input
                id="admin-user"
                type="text"
                className="form-control"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="admin-pass">Parola</label>
              <input
                id="admin-pass"
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '0.5rem' }}
              disabled={authLoading}
              data-testid="admin-login-submit"
            >
              <Lock size={17} />
              <span>{authLoading ? 'Doğrulanıyor...' : 'Giriş Yap'}</span>
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
            <a href="#/" style={{ color: '#0d9488', fontWeight: 700, fontSize: '0.9rem' }}>
              ← Web Sitesine Dön
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Helpers for Page editing
  const updatePageField = (pageKey, field, val) => {
    setDraft((prev) => ({
      ...prev,
      pages: {
        ...prev.pages,
        [pageKey]: {
          ...prev.pages[pageKey],
          [field]: val
        }
      }
    }));
  };

  // Article CRUD helpers
  const articles = draft.pages.articles?.items || [];
  const editingArticle = articles.find((a) => a.id === editingArticleId);

  const createNewArticle = () => {
    const newId = 'makale-' + Date.now();
    const newArt = {
      id: newId,
      image: './images/solution-sensors.jpg',
      date: new Date().toISOString().slice(0, 10),
      readTime: { tr: '4 dk okuma', en: '4 min read' },
      author: 'Dr. Selin Demirtaş',
      category: { tr: 'Yeni Kategori', en: 'New Category' },
      tags: { tr: ['iot', 'veteriner'], en: ['iot', 'veterinary'] },
      title: { tr: 'Yeni Makale Başlığı', en: 'New Article Title' },
      excerpt: { tr: 'Kısa özet...', en: 'Short excerpt...' },
      content: { tr: ['Makale içeriğini buraya yazın.'], en: ['Write article content here.'] }
    };
    setDraft((prev) => ({
      ...prev,
      pages: {
        ...prev.pages,
        articles: {
          ...prev.pages.articles,
          items: [newArt, ...(prev.pages.articles.items || [])]
        }
      }
    }));
    setEditingArticleId(newId);
  };

  const updateArticle = (id, patch) => {
    setDraft((prev) => ({
      ...prev,
      pages: {
        ...prev.pages,
        articles: {
          ...prev.pages.articles,
          items: (prev.pages.articles.items || []).map((item) =>
            item.id === id ? { ...item, ...patch } : item
          )
        }
      }
    }));
  };

  const deleteArticle = async (id) => {
    if (!window.confirm('Bu makaleyi silmek istediğinizden emin misiniz?')) return;
    const next = cloneData(draft);
    next.pages.articles.items = next.pages.articles.items.filter((a) => a.id !== id);
    setEditingArticleId(null);
    await persistDraft(next, 'Makale silindi.');
  };

  // Gallery CRUD helpers
  const galleryItems = draft.pages.gallery?.items || [];
  const editingGalleryItem = galleryItems.find((g) => g.id === editingGalleryId);

  const createNewGalleryItem = () => {
    const newId = 'gal-' + Date.now();
    const newItem = {
      id: newId,
      type: 'image',
      url: './images/hero-clinic.jpg',
      poster: './images/hero-clinic.jpg',
      category: { tr: 'Klinik', en: 'Clinic' },
      title: { tr: 'Yeni Galeri Öğesi', en: 'New Gallery Item' },
      description: { tr: 'Açıklama metni...', en: 'Description text...' }
    };
    setDraft((prev) => ({
      ...prev,
      pages: {
        ...prev.pages,
        gallery: {
          ...prev.pages.gallery,
          items: [newItem, ...(prev.pages.gallery.items || [])]
        }
      }
    }));
    setEditingGalleryId(newId);
  };

  const updateGalleryItem = (id, patch) => {
    setDraft((prev) => ({
      ...prev,
      pages: {
        ...prev.pages,
        gallery: {
          ...prev.pages.gallery,
          items: (prev.pages.gallery.items || []).map((g) =>
            g.id === id ? { ...g, ...patch } : g
          )
        }
      }
    }));
  };

  const deleteGalleryItem = async (id) => {
    if (!window.confirm('Bu galeri öğesini silmek istediğinizden emin misiniz?')) return;
    const next = cloneData(draft);
    next.pages.gallery.items = next.pages.gallery.items.filter((g) => g.id !== id);
    setEditingGalleryId(null);
    await persistDraft(next, 'Galeri öğesi silindi.');
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-brand">
          <img src="./logo.svg" alt="VetPulse Logo" />
        </div>

        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'pages' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('pages');
            setEditingPageKey(null);
          }}
          data-testid="admin-tab-pages"
        >
          <FileText size={18} />
          <span>Sayfa Yönetimi</span>
        </button>

        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'articles' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('articles');
            setEditingArticleId(null);
          }}
          data-testid="admin-tab-articles"
        >
          <Newspaper size={18} />
          <span>Makale Yönetimi</span>
        </button>

        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'gallery' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('gallery');
            setEditingGalleryId(null);
          }}
          data-testid="admin-tab-gallery"
        >
          <Images size={18} />
          <span>Galeri Yönetimi</span>
        </button>

        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'messages' ? 'active' : ''}`}
          onClick={() => setActiveTab('messages')}
          data-testid="admin-tab-messages"
        >
          <MessageSquare size={18} />
          <span>Gelen Mesajlar ({messages.length})</span>
        </button>

        <button
          type="button"
          className={`admin-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
          data-testid="admin-tab-settings"
        >
          <Settings size={18} />
          <span>Site Ayarları</span>
        </button>

        <div className="admin-sidebar-footer">
          <a href="#/" className="btn btn-outline-light btn-sm" style={{ width: '100%' }}>
            <ExternalLink size={15} />
            <span>Siteyi Görüntüle</span>
          </a>
          <button
            type="button"
            className="admin-tab-btn"
            onClick={handleLogout}
            style={{ color: '#fca5a5' }}
          >
            <LogOut size={17} />
            <span>Çıkış Yap</span>
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1 style={{ fontSize: '1.35rem', marginBottom: '0.15rem' }}>
              {activeTab === 'pages' && 'Sayfa Yönetimi'}
              {activeTab === 'articles' && 'Makale Yönetimi'}
              {activeTab === 'gallery' && 'Galeri Yönetimi'}
              {activeTab === 'messages' && 'İletişim Formu Mesajları'}
              {activeTab === 'settings' && 'Genel Site Ayarları & Yedekleme'}
            </h1>
            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
              Oturum: <strong>Yetkili Yönetici</strong> · Mod:{' '}
              <strong>
                {mode === 'server'
                  ? 'Node.js API (Sunucu Veritabanı)'
                  : 'Tarayıcı Kalıcı Depolama (GitHub Pages Uyumlu)'}
              </strong>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleExportJson}>
              <Download size={15} />
              <span>JSON İndir</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => persistDraft(draft)}
              disabled={saving}
              data-testid="admin-save-btn"
            >
              <Save size={15} />
              <span>{saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}</span>
            </button>
          </div>
        </div>

        {notice.text && (
          <div className={`alert ${notice.type === 'success' ? 'alert-success' : 'alert-error'}`}>
            {notice.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{notice.text}</span>
          </div>
        )}

        {/* Quick Stats */}
        <div className="admin-stats-grid">
          <div className="admin-stat-tile">
            <div className="num">7</div>
            <div className="lbl">Çift Dilli Sayfa</div>
          </div>
          <div className="admin-stat-tile">
            <div className="num">{articles.length}</div>
            <div className="lbl">Blog Makalesi (TR/EN)</div>
          </div>
          <div className="admin-stat-tile">
            <div className="num">
              {galleryItems.filter((g) => g.type === 'image').length} /{' '}
              {galleryItems.filter((g) => g.type === 'video').length}
            </div>
            <div className="lbl">Galeri (Fotoğraf / Video)</div>
          </div>
          <div className="admin-stat-tile">
            <div className="num">{messages.length}</div>
            <div className="lbl">Gelen İletişim Mesajı</div>
          </div>
        </div>

        {/* PAGES TAB */}
        {activeTab === 'pages' && !editingPageKey && (
          <div className="admin-panel-card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.35rem' }}>Tüm Sayfalar</h2>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.1rem' }}>
              Herhangi bir sayfanın Türkçe ve İngilizce içeriklerini ayrı ayrı düzenlemek için &ldquo;Düzenle&rdquo; butonuna tıklayın.
            </p>

            {PAGE_DIRECTORY.map((p) => (
              <div className="admin-item-row" key={p.key}>
                <div>
                  <strong style={{ fontSize: '1rem', color: '#0f172a' }}>{p.label}</strong>
                  <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                    Yol: <code>{p.hash}</code>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <a href={p.hash} className="btn btn-outline btn-sm">
                    <ExternalLink size={14} />
                    <span>Görüntüle</span>
                  </a>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setEditingPageKey(p.key)}
                    data-testid={`edit-page-${p.key}`}
                  >
                    <Edit3 size={14} />
                    <span>Düzenle</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'pages' && editingPageKey && (
          <div className="admin-panel-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.6rem' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setEditingPageKey(null)}
              >
                <ArrowLeft size={15} />
                <span>Sayfa Listesine Dön</span>
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => persistDraft(draft)}
                disabled={saving}
                data-testid="page-editor-save"
              >
                <Save size={15} />
                <span>Kaydet ve Yayınla</span>
              </button>
            </div>

            <h2 style={{ fontSize: '1.25rem', marginBottom: '1.2rem' }}>
              {PAGE_DIRECTORY.find((p) => p.key === editingPageKey)?.label} Düzenle
            </h2>

            {editingPageKey === 'home' && (
              <>
                <div className="form-group">
                  <label>Hero Görseli URL veya Dosyadan Yükle</label>
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <input
                      className="form-control"
                      style={{ flex: 1, minWidth: '220px' }}
                      value={draft.pages.home.heroImage || ''}
                      onChange={(e) => updatePageField('home', 'heroImage', e.target.value)}
                    />
                    <label className="file-upload-btn">
                      <Upload size={14} />
                      <span>Görsel Yükle</span>
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) updatePageField('home', 'heroImage', await fileToDataUrl(f));
                        }}
                      />
                    </label>
                  </div>
                </div>
                <BilingualInput
                  label="Hero Üst Rozeti"
                  value={draft.pages.home.heroBadge}
                  onChange={(v) => updatePageField('home', 'heroBadge', v)}
                />
                <BilingualInput
                  label="Hero Ana Başlık"
                  value={draft.pages.home.heroTitle}
                  onChange={(v) => updatePageField('home', 'heroTitle', v)}
                />
                <BilingualInput
                  label="Hero Alt Açıklama"
                  value={draft.pages.home.heroSubtitle}
                  onChange={(v) => updatePageField('home', 'heroSubtitle', v)}
                  textarea
                />
                <BilingualInput
                  label="Hakkımızda Bölümü Başlığı"
                  value={draft.pages.home.aboutTitle}
                  onChange={(v) => updatePageField('home', 'aboutTitle', v)}
                />
                <BilingualInput
                  label="Hakkımızda Özet Metni"
                  value={draft.pages.home.aboutExcerpt}
                  onChange={(v) => updatePageField('home', 'aboutExcerpt', v)}
                  textarea
                  rows={4}
                />
                <BilingualInput
                  label="Çözümler Bölümü Başlığı"
                  value={draft.pages.home.solutionsTitle}
                  onChange={(v) => updatePageField('home', 'solutionsTitle', v)}
                />
                <BilingualInput
                  label="Video Bölümü Başlığı"
                  value={draft.pages.home.videoTitle}
                  onChange={(v) => updatePageField('home', 'videoTitle', v)}
                />
              </>
            )}

            {editingPageKey === 'corporate' && (
              <>
                <div className="form-group">
                  <label>Kurumsal Tanıtım Fotoğrafı URL veya Dosyadan Yükle</label>
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <input
                      className="form-control"
                      style={{ flex: 1, minWidth: '220px' }}
                      value={draft.pages.corporate.image || ''}
                      onChange={(e) => updatePageField('corporate', 'image', e.target.value)}
                    />
                    <label className="file-upload-btn">
                      <Upload size={14} />
                      <span>Görsel Yükle</span>
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) updatePageField('corporate', 'image', await fileToDataUrl(f));
                        }}
                      />
                    </label>
                  </div>
                </div>
                <BilingualInput
                  label="Sayfa Başlığı"
                  value={draft.pages.corporate.title}
                  onChange={(v) => updatePageField('corporate', 'title', v)}
                />
                <BilingualInput
                  label="Alt Başlık"
                  value={draft.pages.corporate.subtitle}
                  onChange={(v) => updatePageField('corporate', 'subtitle', v)}
                />
                <BilingualInput
                  label="Tanıtım Başlığı"
                  value={draft.pages.corporate.introTitle}
                  onChange={(v) => updatePageField('corporate', 'introTitle', v)}
                />
                <BilingualInput
                  label="Tanıtım Paragrafları (her satır bir paragraf)"
                  value={{
                    tr: (draft.pages.corporate.introParagraphs?.tr || []).join('\n\n'),
                    en: (draft.pages.corporate.introParagraphs?.en || []).join('\n\n')
                  }}
                  onChange={(v) =>
                    updatePageField('corporate', 'introParagraphs', {
                      tr: v.tr.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
                      en: v.en.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean)
                    })
                  }
                  textarea
                  rows={6}
                />
                <BilingualInput
                  label="Misyon"
                  value={draft.pages.corporate.missionText}
                  onChange={(v) => updatePageField('corporate', 'missionText', v)}
                  textarea
                />
                <BilingualInput
                  label="Vizyon"
                  value={draft.pages.corporate.visionText}
                  onChange={(v) => updatePageField('corporate', 'visionText', v)}
                  textarea
                />
                <BilingualInput
                  label="Tablo Başlığı"
                  value={draft.pages.corporate.tableTitle}
                  onChange={(v) => updatePageField('corporate', 'tableTitle', v)}
                />

                <div className="info-box" style={{ marginBottom: '1.25rem', background: '#f8fafc' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <h4 style={{ margin: 0 }}>Cihaz ve Teknolojiler Tablosu Satırları ({(draft.pages.corporate.devices || []).length})</h4>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        const next = [
                          ...(draft.pages.corporate.devices || []),
                          {
                            name: { tr: 'Yeni Cihaz / Sensör', en: 'New Device / Sensor' },
                            protocol: { tr: 'Protokol / Özellik', en: 'Protocol / Specs' },
                            usage: { tr: 'Klinik kullanım alanı', en: 'Clinical application' },
                            accuracy: { tr: '±0.1', en: '±0.1' }
                          }
                        ];
                        updatePageField('corporate', 'devices', next);
                      }}
                    >
                      <Plus size={14} />
                      <span>Yeni Cihaz Satırı Ekle</span>
                    </button>
                  </div>
                  {(draft.pages.corporate.devices || []).map((dev, idx) => (
                    <div key={idx} className="info-box" style={{ marginBottom: '0.85rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                        <strong>Satır #{idx + 1}: {dev.name?.tr}</strong>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            const next = (draft.pages.corporate.devices || []).filter((_, i) => i !== idx);
                            updatePageField('corporate', 'devices', next);
                          }}
                        >
                          <Trash2 size={14} />
                          <span>Sil</span>
                        </button>
                      </div>
                      <BilingualInput
                        label="Cihaz / Sensör Adı"
                        value={dev.name}
                        onChange={(v) => {
                          const next = [...draft.pages.corporate.devices];
                          next[idx] = { ...next[idx], name: v };
                          updatePageField('corporate', 'devices', next);
                        }}
                      />
                      <BilingualInput
                        label="Protokol & Teknik Özellik"
                        value={dev.protocol}
                        onChange={(v) => {
                          const next = [...draft.pages.corporate.devices];
                          next[idx] = { ...next[idx], protocol: v };
                          updatePageField('corporate', 'devices', next);
                        }}
                      />
                      <BilingualInput
                        label="Klinik Kullanım Alanı"
                        value={dev.usage}
                        onChange={(v) => {
                          const next = [...draft.pages.corporate.devices];
                          next[idx] = { ...next[idx], usage: v };
                          updatePageField('corporate', 'devices', next);
                        }}
                      />
                      <BilingualInput
                        label="Ölçüm Hassasiyeti"
                        value={dev.accuracy}
                        onChange={(v) => {
                          const next = [...draft.pages.corporate.devices];
                          next[idx] = { ...next[idx], accuracy: v };
                          updatePageField('corporate', 'devices', next);
                        }}
                      />
                    </div>
                  ))}
                </div>

                <BilingualInput
                  label="Sıralı Liste Maddeleri (her satır bir adım)"
                  value={{
                    tr: (draft.pages.corporate.orderedList?.tr || []).join('\n'),
                    en: (draft.pages.corporate.orderedList?.en || []).join('\n')
                  }}
                  onChange={(v) =>
                    updatePageField('corporate', 'orderedList', {
                      tr: v.tr.split('\n').map((s) => s.trim()).filter(Boolean),
                      en: v.en.split('\n').map((s) => s.trim()).filter(Boolean)
                    })
                  }
                  textarea
                  rows={5}
                />
                <BilingualInput
                  label="Sırasız Liste Maddeleri (her satır bir madde)"
                  value={{
                    tr: (draft.pages.corporate.unorderedList?.tr || []).join('\n'),
                    en: (draft.pages.corporate.unorderedList?.en || []).join('\n')
                  }}
                  onChange={(v) =>
                    updatePageField('corporate', 'unorderedList', {
                      tr: v.tr.split('\n').map((s) => s.trim()).filter(Boolean),
                      en: v.en.split('\n').map((s) => s.trim()).filter(Boolean)
                    })
                  }
                  textarea
                  rows={5}
                />
              </>
            )}

            {editingPageKey === 'solutions' && (
              <>
                <BilingualInput
                  label="Sayfa Başlığı"
                  value={draft.pages.solutions.title}
                  onChange={(v) => updatePageField('solutions', 'title', v)}
                />
                <BilingualInput
                  label="Alt Başlık"
                  value={draft.pages.solutions.subtitle}
                  onChange={(v) => updatePageField('solutions', 'subtitle', v)}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      const next = [
                        ...(draft.pages.solutions.items || []),
                        {
                          id: 'sol-' + Date.now(),
                          image: './images/solution-automation.jpg',
                          tag: { tr: 'Yeni Çözüm', en: 'New Solution' },
                          title: { tr: 'Yeni Akıllı Klinik Çözümü', en: 'New Smart Clinic Solution' },
                          summary: { tr: 'Kısa tanıtım...', en: 'Short summary...' },
                          description: { tr: 'Detaylı açıklama metni...', en: 'Detailed description...' },
                          features: { tr: ['Özellik 1'], en: ['Feature 1'] }
                        }
                      ];
                      updatePageField('solutions', 'items', next);
                    }}
                  >
                    <Plus size={14} />
                    <span>Yeni Çözüm Ekle</span>
                  </button>
                </div>
                {(draft.pages.solutions.items || []).map((item, idx) => (
                  <div key={item.id} className="info-box" style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <h4 style={{ margin: 0 }}>Çözüm #{idx + 1}: {item.title?.tr}</h4>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          const next = (draft.pages.solutions.items || []).filter((_, i) => i !== idx);
                          updatePageField('solutions', 'items', next);
                        }}
                      >
                        <Trash2 size={14} />
                        <span>Çözümü Sil</span>
                      </button>
                    </div>
                    <div className="form-group">
                      <label>Çözüm Fotoğrafı URL veya Dosyadan Yükle</label>
                      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        <input
                          className="form-control"
                          style={{ flex: 1, minWidth: '220px' }}
                          value={item.image || ''}
                          onChange={(e) => {
                            const next = [...draft.pages.solutions.items];
                            next[idx] = { ...next[idx], image: e.target.value };
                            updatePageField('solutions', 'items', next);
                          }}
                        />
                        <label className="file-upload-btn">
                          <Upload size={14} />
                          <span>Görsel Yükle</span>
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                const dataUrl = await fileToDataUrl(f);
                                const next = [...draft.pages.solutions.items];
                                next[idx] = { ...next[idx], image: dataUrl };
                                updatePageField('solutions', 'items', next);
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <BilingualInput
                      label="Etiket"
                      value={item.tag}
                      onChange={(v) => {
                        const next = [...draft.pages.solutions.items];
                        next[idx] = { ...next[idx], tag: v };
                        updatePageField('solutions', 'items', next);
                      }}
                    />
                    <BilingualInput
                      label="Başlık"
                      value={item.title}
                      onChange={(v) => {
                        const next = [...draft.pages.solutions.items];
                        next[idx] = { ...next[idx], title: v };
                        updatePageField('solutions', 'items', next);
                      }}
                    />
                    <BilingualInput
                      label="Kısa Özet (Anasayfa Kartı)"
                      value={item.summary}
                      onChange={(v) => {
                        const next = [...draft.pages.solutions.items];
                        next[idx] = { ...next[idx], summary: v };
                        updatePageField('solutions', 'items', next);
                      }}
                      textarea
                      rows={2}
                    />
                    <BilingualInput
                      label="Detaylı Açıklama"
                      value={item.description}
                      onChange={(v) => {
                        const next = [...draft.pages.solutions.items];
                        next[idx] = { ...next[idx], description: v };
                        updatePageField('solutions', 'items', next);
                      }}
                      textarea
                      rows={4}
                    />
                    <BilingualInput
                      label="Özellik Maddeleri (her satır bir madde)"
                      value={{
                        tr: (item.features?.tr || []).join('\n'),
                        en: (item.features?.en || []).join('\n')
                      }}
                      onChange={(v) => {
                        const next = [...draft.pages.solutions.items];
                        next[idx] = {
                          ...next[idx],
                          features: {
                            tr: v.tr.split('\n').map((s) => s.trim()).filter(Boolean),
                            en: v.en.split('\n').map((s) => s.trim()).filter(Boolean)
                          }
                        };
                        updatePageField('solutions', 'items', next);
                      }}
                      textarea
                      rows={3}
                    />
                  </div>
                ))}
              </>
            )}

            {editingPageKey === 'team' && (
              <>
                <BilingualInput
                  label="Sayfa Başlığı"
                  value={draft.pages.team.title}
                  onChange={(v) => updatePageField('team', 'title', v)}
                />
                <BilingualInput
                  label="Alt Başlık"
                  value={draft.pages.team.subtitle}
                  onChange={(v) => updatePageField('team', 'subtitle', v)}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      const next = [
                        ...(draft.pages.team.members || []),
                        {
                          id: 'team-' + Date.now(),
                          image: './images/team-1.jpg',
                          name: 'Yeni Ekip Üyesi',
                          role: { tr: 'Uzman', en: 'Specialist' },
                          specialty: { tr: 'Uzmanlık Alanı', en: 'Specialty' },
                          bio: { tr: 'Kısa biyografi...', en: 'Short bio...' }
                        }
                      ];
                      updatePageField('team', 'members', next);
                    }}
                  >
                    <Plus size={14} />
                    <span>Yeni Ekip Üyesi Ekle</span>
                  </button>
                </div>
                {(draft.pages.team.members || []).map((mem, idx) => (
                  <div key={mem.id} className="info-box" style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                      <h4 style={{ margin: 0 }}>Üye #{idx + 1}: {mem.name}</h4>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          const next = (draft.pages.team.members || []).filter((_, i) => i !== idx);
                          updatePageField('team', 'members', next);
                        }}
                      >
                        <Trash2 size={14} />
                        <span>Üyeyi Sil</span>
                      </button>
                    </div>
                    <div className="form-grid">
                      <div className="form-group">
                        <label>Ad Soyad</label>
                        <input
                          className="form-control"
                          value={mem.name}
                          onChange={(e) => {
                            const next = [...draft.pages.team.members];
                            next[idx] = { ...next[idx], name: e.target.value };
                            updatePageField('team', 'members', next);
                          }}
                        />
                      </div>
                      <div className="form-group">
                        <label>Fotoğraf URL veya Dosyadan Yükle</label>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <input
                            className="form-control"
                            value={mem.image || ''}
                            onChange={(e) => {
                              const next = [...draft.pages.team.members];
                              next[idx] = { ...next[idx], image: e.target.value };
                              updatePageField('team', 'members', next);
                            }}
                          />
                          <label className="file-upload-btn" style={{ whiteSpace: 'nowrap' }}>
                            <Upload size={14} />
                            <span>Yükle</span>
                            <input
                              type="file"
                              accept="image/*"
                              style={{ display: 'none' }}
                              onChange={async (e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  const dataUrl = await fileToDataUrl(f);
                                  const next = [...draft.pages.team.members];
                                  next[idx] = { ...next[idx], image: dataUrl };
                                  updatePageField('team', 'members', next);
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                    <BilingualInput
                      label="Unvan / Görev"
                      value={mem.role}
                      onChange={(v) => {
                        const next = [...draft.pages.team.members];
                        next[idx] = { ...next[idx], role: v };
                        updatePageField('team', 'members', next);
                      }}
                    />
                    <BilingualInput
                      label="Uzmanlık Etiketi"
                      value={mem.specialty}
                      onChange={(v) => {
                        const next = [...draft.pages.team.members];
                        next[idx] = { ...next[idx], specialty: v };
                        updatePageField('team', 'members', next);
                      }}
                    />
                    <BilingualInput
                      label="Biyografi"
                      value={mem.bio}
                      onChange={(v) => {
                        const next = [...draft.pages.team.members];
                        next[idx] = { ...next[idx], bio: v };
                        updatePageField('team', 'members', next);
                      }}
                      textarea
                    />
                  </div>
                ))}
              </>
            )}

            {['gallery', 'articles', 'contact'].includes(editingPageKey) && (
              <>
                <BilingualInput
                  label="Sayfa Başlığı"
                  value={draft.pages[editingPageKey].title}
                  onChange={(v) => updatePageField(editingPageKey, 'title', v)}
                />
                <BilingualInput
                  label="Alt Başlık"
                  value={draft.pages[editingPageKey].subtitle}
                  onChange={(v) => updatePageField(editingPageKey, 'subtitle', v)}
                />
                {editingPageKey === 'contact' && (
                  <>
                    <BilingualInput
                      label="Form Başlığı"
                      value={draft.pages.contact.formTitle}
                      onChange={(v) => updatePageField('contact', 'formTitle', v)}
                    />
                    <BilingualInput
                      label="Form Alt Başlığı"
                      value={draft.pages.contact.formSubtitle}
                      onChange={(v) => updatePageField('contact', 'formSubtitle', v)}
                    />
                  </>
                )}
              </>
            )}
          </div>
        )}

        {/* ARTICLES TAB */}
        {activeTab === 'articles' && !editingArticleId && (
          <div className="admin-panel-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.6rem' }}>
              <h2 style={{ fontSize: '1.15rem', margin: 0 }}>Blog Makaleleri ({articles.length})</h2>
              <button type="button" className="btn btn-primary btn-sm" onClick={createNewArticle}>
                <Plus size={15} />
                <span>Yeni Makale Ekle</span>
              </button>
            </div>

            {articles.map((art) => (
              <div className="admin-item-row" key={art.id}>
                <div className="admin-thumb-info">
                  <img src={art.image} alt={art.title?.tr} />
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ display: 'block', color: '#0f172a' }}>{art.title?.tr}</strong>
                    <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                      {art.category?.tr} · {art.date} · EN: {art.title?.en}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#0d9488', marginTop: '2px' }}>
                      Etiketler: {(art.tags?.tr || []).map((t) => `#${t}`).join(' ')}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setEditingArticleId(art.id)}
                  >
                    <Edit3 size={14} />
                    <span>Düzenle</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => deleteArticle(art.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'articles' && editingArticle && (
          <div className="admin-panel-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingArticleId(null)}>
                <ArrowLeft size={15} />
                <span>Makale Listesine Dön</span>
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => persistDraft(draft, 'Makale kaydedildi.')} disabled={saving}>
                <Save size={15} />
                <span>Makaleyi Kaydet</span>
              </button>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Yazar</label>
                <input
                  className="form-control"
                  value={editingArticle.author || ''}
                  onChange={(e) => updateArticle(editingArticle.id, { author: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Yayın Tarihi</label>
                <input
                  type="date"
                  className="form-control"
                  value={editingArticle.date || ''}
                  onChange={(e) => updateArticle(editingArticle.id, { date: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Kapak Görseli URL veya Dosyadan Yükle</label>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  className="form-control"
                  style={{ flex: 1, minWidth: '220px' }}
                  value={editingArticle.image || ''}
                  onChange={(e) => updateArticle(editingArticle.id, { image: e.target.value })}
                />
                <label className="file-upload-btn">
                  <Upload size={14} />
                  <span>Görsel Yükle</span>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) updateArticle(editingArticle.id, { image: await fileToDataUrl(f) });
                    }}
                  />
                </label>
              </div>
            </div>

            <BilingualInput
              label="Makale Başlığı"
              value={editingArticle.title}
              onChange={(v) => updateArticle(editingArticle.id, { title: v })}
            />
            <BilingualInput
              label="Kategori"
              value={editingArticle.category}
              onChange={(v) => updateArticle(editingArticle.id, { category: v })}
            />
            <BilingualInput
              label="Etiketler (virgülle ayırın)"
              value={{
                tr: (editingArticle.tags?.tr || []).join(', '),
                en: (editingArticle.tags?.en || []).join(', ')
              }}
              onChange={(v) =>
                updateArticle(editingArticle.id, {
                  tags: {
                    tr: v.tr.split(',').map((s) => s.trim()).filter(Boolean),
                    en: v.en.split(',').map((s) => s.trim()).filter(Boolean)
                  }
                })
              }
            />
            <BilingualInput
              label="Kısa Özet"
              value={editingArticle.excerpt}
              onChange={(v) => updateArticle(editingArticle.id, { excerpt: v })}
              textarea
            />
            <BilingualInput
              label="Makale İçeriği (paragraflar arasına boş satır bırakın)"
              value={{
                tr: (editingArticle.content?.tr || []).join('\n\n'),
                en: (editingArticle.content?.en || []).join('\n\n')
              }}
              onChange={(v) =>
                updateArticle(editingArticle.id, {
                  content: {
                    tr: v.tr.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
                    en: v.en.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean)
                  }
                })
              }
              textarea
              rows={7}
            />
          </div>
        )}

        {/* GALLERY TAB */}
        {activeTab === 'gallery' && !editingGalleryId && (
          <div className="admin-panel-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.6rem' }}>
              <h2 style={{ fontSize: '1.15rem', margin: 0 }}>Galeri Öğeleri ({galleryItems.length})</h2>
              <button type="button" className="btn btn-primary btn-sm" onClick={createNewGalleryItem}>
                <Plus size={15} />
                <span>Yeni Fotoğraf / Video Ekle</span>
              </button>
            </div>

            {galleryItems.map((item) => (
              <div className="admin-item-row" key={item.id}>
                <div className="admin-thumb-info">
                  <img
                    src={item.type === 'video' ? item.poster || './images/hero-clinic.jpg' : item.url}
                    alt={item.title?.tr}
                  />
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ display: 'block', color: '#0f172a' }}>
                      [{item.type === 'video' ? 'VİDEO' : 'FOTOĞRAF'}] {item.title?.tr}
                    </strong>
                    <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                      {item.description?.tr}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setEditingGalleryId(item.id)}
                  >
                    <Edit3 size={14} />
                    <span>Düzenle</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => deleteGalleryItem(item.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'gallery' && editingGalleryItem && (
          <div className="admin-panel-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingGalleryId(null)}>
                <ArrowLeft size={15} />
                <span>Galeri Listesine Dön</span>
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => persistDraft(draft, 'Galeri öğesi kaydedildi.')} disabled={saving}>
                <Save size={15} />
                <span>Öğeyi Kaydet</span>
              </button>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Medya Türü</label>
                <select
                  className="form-control"
                  value={editingGalleryItem.type}
                  onChange={(e) => updateGalleryItem(editingGalleryItem.id, { type: e.target.value })}
                >
                  <option value="image">Fotoğraf</option>
                  <option value="video">Video (Yerel veya YouTube)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Medya URL veya Yükle</label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    className="form-control"
                    value={editingGalleryItem.url || ''}
                    onChange={(e) => updateGalleryItem(editingGalleryItem.id, { url: e.target.value })}
                  />
                  {editingGalleryItem.type === 'image' && (
                    <label className="file-upload-btn" style={{ whiteSpace: 'nowrap' }}>
                      <Upload size={14} />
                      <span>Yükle</span>
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) updateGalleryItem(editingGalleryItem.id, { url: await fileToDataUrl(f) });
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            <BilingualInput
              label="Kategori"
              value={editingGalleryItem.category}
              onChange={(v) => updateGalleryItem(editingGalleryItem.id, { category: v })}
            />
            <BilingualInput
              label="Başlık"
              value={editingGalleryItem.title}
              onChange={(v) => updateGalleryItem(editingGalleryItem.id, { title: v })}
            />
            <BilingualInput
              label="Açıklama"
              value={editingGalleryItem.description}
              onChange={(v) => updateGalleryItem(editingGalleryItem.id, { description: v })}
              textarea
            />
          </div>
        )}

        {/* MESSAGES TAB */}
        {activeTab === 'messages' && (
          <div className="admin-panel-card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>
              İletişim Formundan Gelen Mesajlar ({messages.length})
            </h2>
            {messages.length === 0 ? (
              <p style={{ color: '#64748b' }}>Henüz gelen iletişim mesajı bulunmuyor.</p>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="info-box" style={{ marginBottom: '0.9rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                    <div>
                      <strong>{msg.name}</strong> · <span style={{ color: '#0d9488' }}>{msg.email}</span>
                      {msg.phone && <span style={{ color: '#64748b' }}> · {msg.phone}</span>}
                      <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>
                        {msg.subject || 'Konu belirtilmedi'} · {new Date(msg.createdAt).toLocaleString('tr-TR')}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={async () => {
                        await deleteMessage(msg.id);
                        setMessages(await loadMessages());
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <p style={{ marginTop: '0.7rem', marginBottom: 0, color: '#334155' }}>{msg.message}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="admin-panel-card">
            <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Genel Site ve İletişim Ayarları</h2>
            <BilingualInput
              label="Slogan"
              value={draft.settings.slogan}
              onChange={(v) => setDraft((prev) => ({ ...prev, settings: { ...prev.settings, slogan: v } }))}
            />
            <div className="form-grid">
              <div className="form-group">
                <label>Telefon</label>
                <input
                  className="form-control"
                  value={draft.settings.phone || ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, settings: { ...prev.settings, phone: e.target.value } }))}
                />
              </div>
              <div className="form-group">
                <label>E-posta</label>
                <input
                  className="form-control"
                  value={draft.settings.email || ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, settings: { ...prev.settings, email: e.target.value } }))}
                />
              </div>
            </div>
            <BilingualInput
              label="Adres"
              value={draft.settings.address}
              onChange={(v) => setDraft((prev) => ({ ...prev, settings: { ...prev.settings, address: v } }))}
            />
            <BilingualInput
              label="Çalışma Saatleri"
              value={draft.settings.hours}
              onChange={(v) => setDraft((prev) => ({ ...prev, settings: { ...prev.settings, hours: v } }))}
            />
            <div className="form-group">
              <label>Anasayfa Tanıtım Videosu URL (Yerel .webm/.mp4 veya YouTube linki)</label>
              <input
                className="form-control"
                value={draft.settings.promoVideo?.url || ''}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    settings: {
                      ...prev.settings,
                      promoVideo: {
                        ...prev.settings.promoVideo,
                        type: e.target.value.includes('youtube') || e.target.value.includes('youtu.be') ? 'youtube' : 'local',
                        url: e.target.value
                      }
                    }
                  }))
                }
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid #e2e8f0' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => persistDraft(draft)}>
                <Save size={15} />
                <span>Ayarları Kaydet</span>
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleExportJson}>
                <Download size={15} />
                <span>cms-db.json Dışa Aktar</span>
              </button>
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                <span>JSON Yedek İçe Aktar</span>
                <input type="file" accept="application/json" style={{ display: 'none' }} onChange={handleImportJson} />
              </label>
              <button type="button" className="btn btn-danger btn-sm" onClick={handleReset}>
                <RotateCcw size={15} />
                <span>Varsayılanlara Sıfırla</span>
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
