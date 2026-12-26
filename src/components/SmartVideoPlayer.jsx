import React from 'react';
import { extractYouTubeEmbedUrl } from '../services/cmsService.js';

export default function SmartVideoPlayer({ video, lang = 'tr', showCaption = true }) {
  if (!video || !video.url) return null;

  const ytEmbed = video.type === 'youtube' ? extractYouTubeEmbedUrl(video.url) || video.url : extractYouTubeEmbedUrl(video.url);
  const title = typeof video.title === 'object' ? video.title[lang] || video.title.tr : video.title;
  const description =
    typeof video.description === 'object'
      ? video.description[lang] || video.description.tr
      : video.description;

  return (
    <div className="video-shell">
      {ytEmbed ? (
        <iframe
          src={ytEmbed}
          title={title || 'VetPulse Video'}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <video
          controls
          playsInline
          preload="metadata"
          poster={video.poster || './images/hero-clinic.png'}
        >
          <source src={video.url} type={video.url.endsWith('.mp4') ? 'video/mp4' : 'video/webm'} />
          {lang === 'tr'
            ? 'Tarayıcınız video etiketini desteklemiyor.'
            : 'Your browser does not support the video tag.'}
        </video>
      )}
      {showCaption && (title || description) && (
        <div className="video-caption">
          {title && <h3>{title}</h3>}
          {description && <p>{description}</p>}
        </div>
      )}
    </div>
  );
}
