import React from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import PageHero from '../components/PageHero.jsx';

export default function SolutionsPage({ cms, lang }) {
  const sol = cms.pages.solutions;

  return (
    <>
      <PageHero title={sol.title?.[lang]} subtitle={sol.subtitle?.[lang]} lang={lang} />

      <section className="section">
        <div className="container">
          {(sol.items || []).map((item, idx) => (
            <article
              key={item.id}
              className={`solution-feature-card ${idx % 2 === 1 ? 'reverse' : ''}`}
            >
              <div className="solution-img-wrap">
                <img src={item.image} alt={item.title?.[lang]} />
              </div>
              <div className="solution-content">
                {item.tag?.[lang] && (
                  <div className="section-badge" style={{ alignSelf: 'flex-start' }}>
                    {item.tag[lang]}
                  </div>
                )}
                <h2>{item.title?.[lang]}</h2>
                <p style={{ color: '#334155', fontSize: '0.99rem' }}>{item.description?.[lang]}</p>

                {item.features?.[lang]?.length > 0 && (
                  <ul className="highlight-list" style={{ marginBottom: '1.25rem' }}>
                    {item.features[lang].map((feat, fi) => (
                      <li key={fi}>
                        <CheckCircle2 size={17} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div>
                  <a href="#/iletisim" className="btn btn-primary btn-sm">
                    <span>{lang === 'tr' ? 'Demo ve Teklif Al' : 'Request Demo & Quote'}</span>
                    <ArrowRight size={15} />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
