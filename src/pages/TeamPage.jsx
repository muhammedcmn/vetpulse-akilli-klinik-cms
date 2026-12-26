import React from 'react';
import PageHero from '../components/PageHero.jsx';

export default function TeamPage({ cms, lang }) {
  const team = cms.pages.team;

  return (
    <>
      <PageHero title={team.title?.[lang]} subtitle={team.subtitle?.[lang]} lang={lang} />

      <section className="section">
        <div className="container">
          <div className="grid-4">
            {(team.members || []).map((member) => (
              <article className="card team-card" key={member.id}>
                <div className="card-media">
                  <img src={member.image} alt={member.name} />
                </div>
                <div className="card-body">
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>{member.name}</h3>
                  <div className="team-role">{member.role?.[lang]}</div>
                  {member.specialty?.[lang] && (
                    <span className="team-spec">{member.specialty[lang]}</span>
                  )}
                  <p style={{ fontSize: '0.91rem', margin: 0 }}>{member.bio?.[lang]}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
