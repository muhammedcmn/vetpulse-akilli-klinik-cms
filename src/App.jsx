import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import CorporatePage from './pages/CorporatePage.jsx';
import SolutionsPage from './pages/SolutionsPage.jsx';
import TeamPage from './pages/TeamPage.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import ArticlesPage from './pages/ArticlesPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import {
  loadCmsData,
  subscribeCmsUpdates
} from './services/cmsService.js';

function parseHashRoute() {
  const raw = window.location.hash || '#/';
  const cleaned = raw.startsWith('#') ? raw.slice(1) : raw;
  return cleaned.startsWith('/') ? cleaned : '/' + cleaned;
}

export default function App() {
  const [route, setRoute] = useState(parseHashRoute);
  const [lang, setLang] = useState(() => localStorage.getItem('vetpulse_lang') || 'tr');
  const [cms, setCms] = useState(null);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const data = await loadCmsData();
      setCms(data);
      setError('');
    } catch (err) {
      setError(err.message || 'İçerik yüklenemedi.');
    }
  }, []);

  useEffect(() => {
    fetchData();
    const unsubscribe = subscribeCmsUpdates(() => {
      fetchData();
    });
    return unsubscribe;
  }, [fetchData]);

  useEffect(() => {
    const onHash = () => {
      const next = parseHashRoute();
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    localStorage.setItem('vetpulse_lang', lang);
    document.documentElement.lang = lang;
    if (cms?.settings?.brandName) {
      const sub = cms.settings.brandSub?.[lang] || '';
      document.title = route.startsWith('/admin')
        ? `${cms.settings.brandName} | ${lang === 'tr' ? 'Yönetim Paneli' : 'Admin Panel'}`
        : `${cms.settings.brandName} | ${sub}`;
    }
  }, [lang, route, cms]);

  const handleLangChange = (nextLang) => {
    setLang(nextLang === 'en' ? 'en' : 'tr');
  };

  if (error) {
    return (
      <div className="loading-screen">
        <img src="./logo.svg" alt="VetPulse" style={{ height: '48px' }} />
        <p style={{ color: '#dc2626', fontWeight: 700 }}>{error}</p>
        <button type="button" className="btn btn-primary btn-sm" onClick={fetchData}>
          Tekrar Dene
        </button>
      </div>
    );
  }

  if (!cms) {
    return (
      <div className="loading-screen">
        <img src="./logo.svg" alt="VetPulse" style={{ height: '52px' }} />
        <p style={{ color: '#64748b', fontWeight: 600 }}>VetPulse yükleniyor...</p>
      </div>
    );
  }

  if (route === '/admin' || route.startsWith('/admin/')) {
    return (
      <AdminPage
        cms={cms}
        onCmsSaved={(nextData) => setCms(nextData)}
        lang={lang}
        onLangChange={handleLangChange}
      />
    );
  }

  let pageElement = <HomePage cms={cms} lang={lang} />;
  if (route === '/kurumsal') {
    pageElement = <CorporatePage cms={cms} lang={lang} />;
  } else if (route === '/cozumler') {
    pageElement = <SolutionsPage cms={cms} lang={lang} />;
  } else if (route === '/ekibimiz') {
    pageElement = <TeamPage cms={cms} lang={lang} />;
  } else if (route === '/galeri') {
    pageElement = <GalleryPage cms={cms} lang={lang} />;
  } else if (route === '/makaleler') {
    pageElement = <ArticlesPage cms={cms} lang={lang} />;
  } else if (route.startsWith('/makaleler/')) {
    const id = decodeURIComponent(route.replace('/makaleler/', ''));
    pageElement = <ArticlesPage cms={cms} lang={lang} articleId={id} />;
  } else if (route === '/iletisim') {
    pageElement = <ContactPage cms={cms} lang={lang} />;
  }

  return (
    <Layout
      lang={lang}
      onLangChange={handleLangChange}
      activeRoute={route}
      settings={cms.settings}
    >
      {pageElement}
    </Layout>
  );
}
