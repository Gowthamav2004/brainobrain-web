import React, { useState, useEffect } from 'react';
import { Trophy } from 'lucide-react';
import { awardsCatalog } from '../data/awardsData';
import { API_URL, resolveAssetUrl } from '../config/api';
import './Awards.css';

const Awards = () => {
  const [awards, setAwards] = useState(awardsCatalog);
  const [expandedMap, setExpandedMap] = useState({});

  useEffect(() => {
    fetch(`${API_URL}/api/awards`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setAwards(data.map(a => ({
            ...a,
            image: a.image_url || a.image || '/logo.png',
            date: a.award_date || a.date || '',
            description: a.description || ''
          })));
        }
      })
      .catch(() => {});
  }, []);

  const toggleExpand = (id) => {
    setExpandedMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="page-container animate-fade-in">
      <div
        className="about-hero"
        style={{
          background: 'linear-gradient(135deg, var(--primary-green-dark) 0%, var(--primary-green) 100%)',
          padding: '100px 20px 80px',
          borderBottomLeftRadius: '50px',
          borderBottomRightRadius: '50px'
        }}
      >
        <div className="container text-center">
          <h1 className="hero-title text-white">Our Awards</h1>
          <p className="hero-subtitle text-white mt-10">
            We're committed to excellence in everything we do.
          </p>
        </div>
      </div>

      <div className="container section-padding">
        <div className="awards-intro-box mx-auto mb-10 text-center" style={{ maxWidth: '900px' }}>
          <Trophy size={46} className="mx-auto mb-4" style={{ color: 'var(--primary-red)' }} />
          <p className="mb-4 text-lg">
            Over the years, our innovative curriculum, dedicated instructors, and the consistent achievements of our students have been recognized on both national and international platforms.
          </p>
          <p className="text-lg">
            Join us as we continue to transform children's lives and shape the leaders of tomorrow.
          </p>
        </div>

        <div className="awards-showcase-list">
          {awards.map((award, idx) => {
            const isLong = award.description.length > 220;
            const isExpanded = Boolean(expandedMap[award.id]);
            const shownDesc = isLong && !isExpanded
              ? `${award.description.slice(0, 215).trim()}...`
              : award.description;

            return (
              <article
                key={award.id}
                className={`award-showcase-card ${idx % 3 === 0 ? 'highlight-divider' : 'shaded-card'}`}
              >
                <div className="award-showcase-media">
                  <img
                    src={resolveAssetUrl(award.image)}
                    alt={award.title}
                    loading="lazy"
                  />
                </div>
                <div className="award-showcase-body">
                  <span className="award-showcase-date">{award.date}</span>
                  <h2 className="award-showcase-title">{award.title}</h2>
                  <p className="award-showcase-desc">{shownDesc}</p>
                  {isLong && (
                    <button
                      type="button"
                      className="award-readmore-btn"
                      onClick={() => toggleExpand(award.id)}
                    >
                      {isExpanded ? 'Show Less' : 'Read More'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Awards;
