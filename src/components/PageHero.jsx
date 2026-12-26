import React from 'react';
import { ChevronRight } from 'lucide-react';

export default function PageHero({ title, subtitle, lang = 'tr', homeLabel }) {
  return (
    <section className="page-hero">
      <div className="container">
        <div className="breadcrumb">
          <a href="#/">{homeLabel || (lang === 'tr' ? 'Anasayfa' : 'Home')}</a>
          <ChevronRight size={14} />
          <span>{title}</span>
        </div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </section>
  );
}
