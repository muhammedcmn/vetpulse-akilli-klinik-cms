import React from 'react';
import { Target, Eye, ListOrdered, ListChecks, Cpu } from 'lucide-react';
import PageHero from '../components/PageHero.jsx';

export default function CorporatePage({ cms, lang }) {
  const corp = cms.pages.corporate;

  return (
    <>
      <PageHero title={corp.title?.[lang]} subtitle={corp.subtitle?.[lang]} lang={lang} />

      <section className="section section-alt">
        <div className="container split-grid" style={{ alignItems: 'start' }}>
          <div>
            <div className="section-badge">{lang === 'tr' ? 'Kurumsal Tanıtım' : 'About Our Company'}</div>
            <h2 style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.15rem)', fontWeight: 800 }}>
              {corp.introTitle?.[lang]}
            </h2>
            {(corp.introParagraphs?.[lang] || []).map((para, i) => (
              <p key={i} style={{ color: '#334155', fontSize: '1.01rem' }}>
                {para}
              </p>
            ))}
          </div>
          <div className="media-rounded">
            <img src={corp.image || './images/corporate-facility.jpg'} alt={corp.title?.[lang]} />
          </div>
        </div>

        <div className="container grid-2" style={{ marginTop: '2.5rem' }}>
          <div className="info-box info-box-accent">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
              <Target size={22} style={{ color: '#0d9488' }} />
              <h3 style={{ margin: 0 }}>{corp.missionTitle?.[lang]}</h3>
            </div>
            <p style={{ margin: 0, color: '#475569' }}>{corp.missionText?.[lang]}</p>
          </div>

          <div className="info-box info-box-accent" style={{ borderTopColor: '#0284c7' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
              <Eye size={22} style={{ color: '#0284c7' }} />
              <h3 style={{ margin: 0 }}>{corp.visionTitle?.[lang]}</h3>
            </div>
            <p style={{ margin: 0, color: '#475569' }}>{corp.visionText?.[lang]}</p>
          </div>
        </div>
      </section>

      {/* Devices and Technologies Table */}
      <section className="section section-tint">
        <div className="container">
          <div className="section-header">
            <div className="section-badge">
              <Cpu size={14} />
              <span>{lang === 'tr' ? 'Teknoloji Altyapısı' : 'Hardware & Protocols'}</span>
            </div>
            <h2>{corp.tableTitle?.[lang]}</h2>
            <p>{corp.tableSubtitle?.[lang]}</p>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {(corp.tableHeaders?.[lang] || []).map((th, idx) => (
                    <th key={idx}>{th}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(corp.devices || []).map((dev, idx) => (
                  <tr key={idx}>
                    <td><strong>{dev.name?.[lang]}</strong></td>
                    <td>{dev.protocol?.[lang]}</td>
                    <td>{dev.usage?.[lang]}</td>
                    <td>
                      <span className="category-pill">{dev.accuracy?.[lang]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Ordered & Unordered Lists */}
      <section className="section section-alt">
        <div className="container grid-2">
          <div className="info-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <ListOrdered size={22} style={{ color: '#0d9488' }} />
              <h3 style={{ margin: 0 }}>{corp.orderedListTitle?.[lang]}</h3>
            </div>
            <ol className="styled-ol">
              {(corp.orderedList?.[lang] || []).map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="info-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <ListChecks size={22} style={{ color: '#0284c7' }} />
              <h3 style={{ margin: 0 }}>{corp.unorderedListTitle?.[lang]}</h3>
            </div>
            <ul className="styled-ul">
              {(corp.unorderedList?.[lang] || []).map((adv, i) => (
                <li key={i}>{adv}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
