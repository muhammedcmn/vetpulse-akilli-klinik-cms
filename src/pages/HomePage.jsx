import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  Clock,
  Activity,
  Sparkles
} from 'lucide-react';
import SmartVideoPlayer from '../components/SmartVideoPlayer.jsx';

export default function HomePage({ cms, lang }) {
  const { settings, pages } = cms;
  const home = pages.home;
  const solutionsPreview = (pages.solutions?.items || []).slice(0, 4);
  const galleryPreview = (pages.gallery?.items || []).filter((g) => g.type === 'image').slice(0, 4);

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="section-badge">
              <Sparkles size={14} />
              <span>{home.heroBadge?.[lang]}</span>
            </div>
            <h1>{home.heroTitle?.[lang]}</h1>
            <p className="hero-subtitle">{home.heroSubtitle?.[lang]}</p>

            <div className="hero-actions">
              <a href="#/cozumler" className="btn btn-primary">
                <span>{home.heroCtaPrimary?.[lang]}</span>
                <ArrowRight size={18} />
              </a>
              <a href="#/iletisim" className="btn btn-outline">
                <span>{home.heroCtaSecondary?.[lang]}</span>
              </a>
            </div>

            <div className="hero-stats">
              {(home.stats || []).map((st, idx) => (
                <div className="stat-card" key={idx}>
                  <div className="stat-value">{st.value}</div>
                  <div className="stat-label">{st.label?.[lang]}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="hero-media">
            <div className="hero-image-frame">
              <img src={home.heroImage || './images/hero-clinic.jpg'} alt={home.heroTitle?.[lang]} />
            </div>
            <div className="hero-floating-card">
              <span className="pulse-dot" />
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#5eead4' }}>
                  {lang === 'tr' ? 'Canlı Telemetri Aktif' : 'Live Telemetry Active'}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
                  <Activity size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
                  {lang === 'tr' ? 'Nabız: 88 BPM · O₂: %98 · 38.4 °C' : 'HR: 88 BPM · SpO₂: 98% · 38.4 °C'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Excerpt */}
      <section className="section section-alt">
        <div className="container split-grid">
          <div className="media-rounded">
            <img
              src={pages.corporate?.image || './images/corporate-facility.jpg'}
              alt={home.aboutTitle?.[lang]}
            />
          </div>
          <div>
            <div className="section-badge">{home.aboutTag?.[lang]}</div>
            <h2 style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.15rem)', fontWeight: 800 }}>
              {home.aboutTitle?.[lang]}
            </h2>
            <p style={{ color: '#475569', fontSize: '1.02rem' }}>{home.aboutExcerpt?.[lang]}</p>
            <ul className="highlight-list">
              {(home.aboutHighlights?.[lang] || []).map((item, i) => (
                <li key={i}>
                  <CheckCircle2 size={18} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <a href="#/kurumsal" className="btn btn-outline">
              <span>{lang === 'tr' ? 'Kurumsal Sayfasını Gör' : 'Explore Corporate'}</span>
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* Solutions Preview */}
      <section className="section section-tint">
        <div className="container">
          <div className="section-header">
            <div className="section-badge">
              {lang === 'tr' ? 'Çözümler' : 'Solutions'}
            </div>
            <h2>{home.solutionsTitle?.[lang]}</h2>
            <p>{home.solutionsSubtitle?.[lang]}</p>
          </div>

          <div className="grid-4">
            {solutionsPreview.map((sol) => (
              <article className="card" key={sol.id}>
                <div className="card-media">
                  <img src={sol.image} alt={sol.title?.[lang]} />
                  {sol.tag?.[lang] && <span className="card-tag">{sol.tag[lang]}</span>}
                </div>
                <div className="card-body">
                  <h3 style={{ fontSize: '1.05rem' }}>{sol.title?.[lang]}</h3>
                  <p style={{ flex: 1 }}>{sol.summary?.[lang]}</p>
                  <a
                    href="#/cozumler"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      color: '#0d9488',
                      fontWeight: 700,
                      fontSize: '0.88rem'
                    }}
                  >
                    <span>{lang === 'tr' ? 'Detayları İncele' : 'Learn More'}</span>
                    <ArrowRight size={15} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Embedded Promo Video */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div className="section-badge">
              {lang === 'tr' ? 'Tanıtım Videosu' : 'Promo Video'}
            </div>
            <h2>{home.videoTitle?.[lang]}</h2>
            <p>{home.videoSubtitle?.[lang]}</p>
          </div>
          <SmartVideoPlayer video={settings.promoVideo} lang={lang} />
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div className="section-badge">
              {lang === 'tr' ? 'Galeri' : 'Gallery'}
            </div>
            <h2>{home.galleryTitle?.[lang]}</h2>
            <p>{home.gallerySubtitle?.[lang]}</p>
          </div>

          <div className="grid-4">
            {galleryPreview.map((item) => (
              <a href="#/galeri" className="card gallery-card" key={item.id}>
                <div className="card-media">
                  <img src={item.url} alt={item.title?.[lang]} />
                  {item.category?.[lang] && <span className="card-tag">{item.category[lang]}</span>}
                </div>
                <div className="card-body" style={{ padding: '1rem 1.1rem' }}>
                  <h3 style={{ fontSize: '0.96rem', marginBottom: '0.25rem' }}>{item.title?.[lang]}</h3>
                  <p style={{ fontSize: '0.84rem', margin: 0 }}>{item.description?.[lang]}</p>
                </div>
              </a>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <a href="#/galeri" className="btn btn-outline">
              <span>{lang === 'tr' ? 'Tüm Galeriyi Görüntüle (8 Fotoğraf + 1 Video)' : 'View Full Gallery (8 Photos + 1 Video)'}</span>
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* Contact Info Summary */}
      <section className="section" style={{ paddingTop: '1rem' }}>
        <div className="container">
          <div className="cta-band">
            <div>
              <h2>{home.contactTitle?.[lang]}</h2>
              <p>{home.contactSubtitle?.[lang]}</p>
              <a href="#/iletisim" className="btn btn-outline-light">
                <span>{lang === 'tr' ? 'İletişim Formuna Git' : 'Open Contact Form'}</span>
                <ArrowRight size={16} />
              </a>
            </div>
            <div className="cta-contact-box">
              <div className="cta-contact-row">
                <MapPin size={18} style={{ color: '#5eead4', flexShrink: 0 }} />
                <span>{settings.address?.[lang]}</span>
              </div>
              <div className="cta-contact-row">
                <Phone size={18} style={{ color: '#5eead4', flexShrink: 0 }} />
                <a href={`tel:${settings.phone}`}>{settings.phone}</a>
              </div>
              <div className="cta-contact-row">
                <Mail size={18} style={{ color: '#5eead4', flexShrink: 0 }} />
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </div>
              <div className="cta-contact-row">
                <Clock size={18} style={{ color: '#5eead4', flexShrink: 0 }} />
                <span>{settings.hours?.[lang]}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
