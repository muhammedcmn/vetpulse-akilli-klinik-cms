import React, { useState } from 'react';
import { Calendar, Clock, User, Tag, ArrowLeft, ArrowRight, FolderOpen } from 'lucide-react';
import PageHero from '../components/PageHero.jsx';

export default function ArticlesPage({ cms, lang, articleId }) {
  const articlesPage = cms.pages.articles;
  const items = articlesPage.items || [];
  const [activeCategory, setActiveCategory] = useState('all');

  if (articleId) {
    const article = items.find((a) => a.id === articleId);
    if (!article) {
      return (
        <>
          <PageHero title={articlesPage.title?.[lang]} subtitle={articlesPage.subtitle?.[lang]} lang={lang} />
          <section className="section">
            <div className="container" style={{ textAlign: 'center' }}>
              <h2>{lang === 'tr' ? 'Makale bulunamadı' : 'Article not found'}</h2>
              <a href="#/makaleler" className="btn btn-primary">
                <ArrowLeft size={16} />
                <span>{lang === 'tr' ? 'Makalelere Dön' : 'Back to Articles'}</span>
              </a>
            </div>
          </section>
        </>
      );
    }

    return (
      <>
        <PageHero
          title={article.title?.[lang]}
          subtitle={article.category?.[lang]}
          lang={lang}
        />
        <section className="section">
          <div className="container">
            <div style={{ maxWidth: '860px', margin: '0 auto 1.25rem' }}>
              <a href="#/makaleler" className="btn btn-outline btn-sm">
                <ArrowLeft size={15} />
                <span>{lang === 'tr' ? 'Tüm Makaleler' : 'All Articles'}</span>
              </a>
            </div>

            <article className="article-detail-card">
              <img
                src={article.image}
                alt={article.title?.[lang]}
                className="article-detail-hero"
              />
              <div className="article-detail-body">
                <div className="article-meta" style={{ marginBottom: '1.25rem' }}>
                  <span className="category-pill">
                    <FolderOpen size={13} />
                    <span>{article.category?.[lang]}</span>
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={14} /> {article.date}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <User size={14} /> {article.author}
                  </span>
                  {article.readTime?.[lang] && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={14} /> {article.readTime[lang]}
                    </span>
                  )}
                </div>

                <h2 style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2rem)', marginBottom: '1.25rem' }}>
                  {article.title?.[lang]}
                </h2>

                {(article.content?.[lang] || []).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}

                <div className="tag-list" style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid #e2e8f0' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginRight: '0.35rem' }}>
                    <Tag size={14} /> {lang === 'tr' ? 'Etiketler:' : 'Tags:'}
                  </span>
                  {(article.tags?.[lang] || []).map((t, i) => (
                    <span key={i} className="tag-chip">#{t}</span>
                  ))}
                </div>
              </div>
            </article>
          </div>
        </section>
      </>
    );
  }

  const categories = Array.from(new Set(items.map((a) => a.category?.[lang]).filter(Boolean)));
  const filtered =
    activeCategory === 'all'
      ? items
      : items.filter((a) => a.category?.[lang] === activeCategory);

  return (
    <>
      <PageHero title={articlesPage.title?.[lang]} subtitle={articlesPage.subtitle?.[lang]} lang={lang} />

      <section className="section">
        <div className="container">
          <div className="filter-bar">
            <button
              type="button"
              className={`filter-btn ${activeCategory === 'all' ? 'active' : ''}`}
              onClick={() => setActiveCategory('all')}
            >
              {lang === 'tr' ? `Tümü (${items.length})` : `All (${items.length})`}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid-3">
            {filtered.map((article) => (
              <article className="card" key={article.id}>
                <div className="card-media">
                  <img src={article.image} alt={article.title?.[lang]} />
                  {article.category?.[lang] && (
                    <span className="card-tag">{article.category[lang]}</span>
                  )}
                </div>
                <div className="card-body">
                  <div className="article-meta">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={13} /> {article.date}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <User size={13} /> {article.author}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.12rem' }}>{article.title?.[lang]}</h3>
                  <p style={{ flex: 1 }}>{article.excerpt?.[lang]}</p>

                  <div className="tag-list" style={{ marginBottom: '1rem' }}>
                    {(article.tags?.[lang] || []).map((t, i) => (
                      <span key={i} className="tag-chip">#{t}</span>
                    ))}
                  </div>

                  <a
                    href={`#/makaleler/${article.id}`}
                    className="btn btn-outline btn-sm"
                    style={{ alignSelf: 'flex-start' }}
                  >
                    <span>{lang === 'tr' ? 'Makaleyi Oku' : 'Read Article'}</span>
                    <ArrowRight size={15} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
