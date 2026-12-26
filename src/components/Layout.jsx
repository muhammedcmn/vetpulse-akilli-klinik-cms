import React, { useState, useEffect } from 'react';
import { Menu, X, Lock, Phone, Mail, MapPin, Clock, Globe } from 'lucide-react';

export const NAV_ITEMS = [
  { key: 'home', hash: '#/', label: { tr: 'Anasayfa', en: 'Home' } },
  { key: 'corporate', hash: '#/kurumsal', label: { tr: 'Kurumsal', en: 'Corporate' } },
  { key: 'solutions', hash: '#/cozumler', label: { tr: 'Çözümler', en: 'Solutions' } },
  { key: 'team', hash: '#/ekibimiz', label: { tr: 'Ekibimiz', en: 'Our Team' } },
  { key: 'gallery', hash: '#/galeri', label: { tr: 'Galeri', en: 'Gallery' } },
  { key: 'articles', hash: '#/makaleler', label: { tr: 'Makaleler', en: 'Articles' } },
  { key: 'contact', hash: '#/iletisim', label: { tr: 'İletişim', en: 'Contact' } }
];

export default function Layout({ lang, onLangChange, activeRoute, settings, children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [activeRoute]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const isNavActive = (item) => {
    if (item.key === 'home') return activeRoute === '/' || activeRoute === '';
    if (item.key === 'articles') return activeRoute.startsWith('/makaleler');
    return activeRoute === item.hash.slice(1);
  };

  return (
    <div className="site-shell">
      <header className="site-header">
        <div className="container header-inner">
          <a href="#/" className="brand-link" aria-label={settings.brandName || 'VetPulse'}>
            <img src="./logo.svg" alt="VetPulse Logo" className="brand-logo" />
          </a>

          <nav className="nav-desktop" aria-label={lang === 'tr' ? 'Ana Menü' : 'Main Navigation'}>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.key}
                href={item.hash}
                className={`nav-link ${isNavActive(item) ? 'active' : ''}`}
              >
                {item.label[lang]}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <div className="lang-switcher" role="group" aria-label={lang === 'tr' ? 'Dil Seçimi' : 'Language Switcher'}>
              <button
                type="button"
                className={`lang-btn ${lang === 'tr' ? 'active' : ''}`}
                onClick={() => onLangChange('tr')}
                aria-pressed={lang === 'tr'}
                data-testid="lang-btn-tr"
              >
                TR
              </button>
              <button
                type="button"
                className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
                onClick={() => onLangChange('en')}
                aria-pressed={lang === 'en'}
                data-testid="lang-btn-en"
              >
                EN
              </button>
            </div>

            <a href="#/admin" className="admin-header-btn" title={lang === 'tr' ? 'Yönetim Paneli' : 'Admin Panel'}>
              <Lock size={14} />
              <span>{lang === 'tr' ? 'Yönetim' : 'Admin'}</span>
            </a>

            <button
              type="button"
              className="mobile-menu-toggle"
              aria-label={menuOpen ? (lang === 'tr' ? 'Menüyü kapat' : 'Close menu') : lang === 'tr' ? 'Menüyü aç' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              data-testid="mobile-menu-btn"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      <nav className={`nav-mobile ${menuOpen ? 'open' : ''}`} aria-label={lang === 'tr' ? 'Mobil Menü' : 'Mobile Navigation'} data-testid="mobile-nav-drawer">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.key}
            href={item.hash}
            className={`nav-link ${isNavActive(item) ? 'active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            {item.label[lang]}
          </a>
        ))}
        <div className="nav-mobile-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#475569', fontSize: '0.88rem', fontWeight: 600 }}>
            <Globe size={16} />
            <span>{lang === 'tr' ? 'Dil / Language:' : 'Language:'}</span>
          </div>
          <div className="lang-switcher">
            <button
              type="button"
              className={`lang-btn ${lang === 'tr' ? 'active' : ''}`}
              onClick={() => {
                onLangChange('tr');
                setMenuOpen(false);
              }}
            >
              TR
            </button>
            <button
              type="button"
              className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
              onClick={() => {
                onLangChange('en');
                setMenuOpen(false);
              }}
            >
              EN
            </button>
          </div>
        </div>
        <a
          href="#/admin"
          className="btn btn-primary btn-sm"
          style={{ marginTop: '0.5rem' }}
          onClick={() => setMenuOpen(false)}
        >
          <Lock size={15} />
          <span>{lang === 'tr' ? 'Yönetim Paneli' : 'Admin Panel'}</span>
        </a>
      </nav>

      <main>{children}</main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div className="footer-brand-wrap">
                <img src="./logo.svg" alt="VetPulse Logo" />
              </div>
              <p style={{ fontWeight: 700, color: '#5eead4', marginBottom: '0.45rem' }}>
                {settings.slogan?.[lang]}
              </p>
              <p style={{ fontSize: '0.9rem', color: '#cbd5e1', maxWidth: '420px' }}>
                {settings.footerAbout?.[lang]}
              </p>
            </div>

            <div>
              <h4>{lang === 'tr' ? 'Hızlı Bağlantılar' : 'Quick Links'}</h4>
              <ul className="footer-links">
                {NAV_ITEMS.map((item) => (
                  <li key={item.key}>
                    <a href={item.hash}>{item.label[lang]}</a>
                  </li>
                ))}
                <li>
                  <a href="#/admin">{lang === 'tr' ? 'Yönetim Paneli' : 'Admin Panel'}</a>
                </li>
              </ul>
            </div>

            <div>
              <h4>{lang === 'tr' ? 'İletişim' : 'Contact'}</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', gap: '0.55rem', alignItems: 'flex-start' }}>
                  <MapPin size={16} style={{ color: '#2dd4bf', flexShrink: 0, marginTop: '3px' }} />
                  <span>{settings.address?.[lang]}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.55rem', alignItems: 'center' }}>
                  <Phone size={16} style={{ color: '#2dd4bf', flexShrink: 0 }} />
                  <a href={`tel:${settings.phone}`}>{settings.phone}</a>
                </div>
                <div style={{ display: 'flex', gap: '0.55rem', alignItems: 'center' }}>
                  <Mail size={16} style={{ color: '#2dd4bf', flexShrink: 0 }} />
                  <a href={`mailto:${settings.email}`}>{settings.email}</a>
                </div>
                <div style={{ display: 'flex', gap: '0.55rem', alignItems: 'flex-start' }}>
                  <Clock size={16} style={{ color: '#2dd4bf', flexShrink: 0, marginTop: '3px' }} />
                  <span>{settings.hours?.[lang]}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <span>{settings.copyright?.[lang]}</span>
            <span>{lang === 'tr' ? 'VetPulse Akıllı Veteriner Teknolojileri · İstanbul' : 'VetPulse Smart Veterinary Technologies · Istanbul'}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
