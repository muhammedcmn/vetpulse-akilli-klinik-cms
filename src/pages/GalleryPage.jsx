import React, { useState } from 'react';
import { Play, X, Image as ImageIcon, Video } from 'lucide-react';
import PageHero from '../components/PageHero.jsx';
import { extractYouTubeEmbedUrl } from '../services/cmsService.js';

export default function GalleryPage({ cms, lang }) {
  const gallery = cms.pages.gallery;
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const items = gallery.items || [];
  const filtered =
    filter === 'all' ? items : items.filter((item) => item.type === filter);

  const photoCount = items.filter((i) => i.type === 'image').length;
  const videoCount = items.filter((i) => i.type === 'video').length;

  return (
    <>
      <PageHero title={gallery.title?.[lang]} subtitle={gallery.subtitle?.[lang]} lang={lang} />

      <section className="section">
        <div className="container">
          <div className="filter-bar">
            <button
              type="button"
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              {lang === 'tr' ? `Tümü (${items.length})` : `All (${items.length})`}
            </button>
            <button
              type="button"
              className={`filter-btn ${filter === 'image' ? 'active' : ''}`}
              onClick={() => setFilter('image')}
            >
              <ImageIcon size={14} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
              {lang === 'tr' ? `Fotoğraflar (${photoCount})` : `Photos (${photoCount})`}
            </button>
            <button
              type="button"
              className={`filter-btn ${filter === 'video' ? 'active' : ''}`}
              onClick={() => setFilter('video')}
            >
              <Video size={14} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
              {lang === 'tr' ? `Videolar (${videoCount})` : `Videos (${videoCount})`}
            </button>
          </div>

          <div className="grid-3">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="card gallery-card"
                onClick={() => setSelected(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setSelected(item);
                }}
              >
                <div className="card-media">
                  <img
                    src={item.type === 'video' ? item.poster || './images/hero-clinic.jpg' : item.url}
                    alt={item.title?.[lang]}
                  />
                  {item.category?.[lang] && <span className="card-tag">{item.category[lang]}</span>}
                  {item.type === 'video' && (
                    <div className="video-badge-overlay">
                      <div className="play-circle">
                        <Play size={26} fill="currentColor" />
                      </div>
                    </div>
                  )}
                </div>
                <div className="card-body">
                  <h3 style={{ fontSize: '1.04rem', marginBottom: '0.35rem' }}>
                    {item.title?.[lang]}
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.9rem' }}>{item.description?.[lang]}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {selected && (
        <div
          className="lightbox-backdrop"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="lightbox-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close"
              onClick={() => setSelected(null)}
              aria-label={lang === 'tr' ? 'Kapat' : 'Close'}
            >
              <X size={20} />
            </button>
            {selected.type === 'video' ? (
              extractYouTubeEmbedUrl(selected.url) ? (
                <iframe
                  src={extractYouTubeEmbedUrl(selected.url)}
                  title={selected.title?.[lang]}
                  style={{ height: '55vh' }}
                  allowFullScreen
                />
              ) : (
                <video controls autoPlay playsInline poster={selected.poster}>
                  <source src={selected.url} type={selected.url.endsWith('.mp4') ? 'video/mp4' : 'video/webm'} />
                </video>
              )
            ) : (
              <img src={selected.url} alt={selected.title?.[lang]} />
            )}
            <div className="lightbox-info">
              <h3>{selected.title?.[lang]}</h3>
              <p>{selected.description?.[lang]}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
