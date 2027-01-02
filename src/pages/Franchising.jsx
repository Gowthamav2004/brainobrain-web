import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Map, MapPin, Info } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { centersData, districtsList } from '../data/centersData';
import { API_URL } from '../config/api';
import franchiseImg from '../assets/franchising.png';
import './Franchising.css';

const fallbackDistricts = districtsList?.length
  ? districtsList
  : [
      'Madurai', 'Theni', 'Batlagundu', 'Nilakottai',
      'Sivakasi', 'Sivagangai', 'Sattur', 'Cumbum',
      'Rajapalayam', 'Tirunelveli', 'Thoothukudi', 'Kanyakumari'
    ];

const Franchising = () => {
  const { content } = useContent();
  const [searchParams] = useSearchParams();
  const centersOnly = searchParams.get('view') === 'centers';
  const [districts, setDistricts] = useState(fallbackDistricts);
  // Seed with static centers so Netlify/mobile still shows listings when API is unreachable
  const [centers, setCenters] = useState(centersData);
  const [selectedDistrict, setSelectedDistrict] = useState('Madurai');
  const [selectedCenterId, setSelectedCenterId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [distRes, centersRes] = await Promise.all([
          fetch(`${API_URL}/api/districts`).catch(() => null),
          fetch(`${API_URL}/api/centers`).catch(() => null)
        ]);

        if (distRes && distRes.ok) {
          const dData = await distRes.json();
          if (Array.isArray(dData) && dData.length > 0) {
            setDistricts(dData.map(d => d.name || d).filter(Boolean));
          }
        }

        if (centersRes && centersRes.ok) {
          const cData = await centersRes.json();
          if (Array.isArray(cData) && cData.length > 0) {
            setCenters(cData);
          }
        }
      } catch (e) {
        console.error('Failed to load centers data from API — using local fallback', e);
        setCenters(centersData);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const currentCenters = centers
    .filter(c => (c.district || '').toLowerCase() === (selectedDistrict || '').toLowerCase())
    .sort((a, b) => {
      const isPrimary = (c) =>
        (c.slug || '').toLowerCase() === 'madurai' ||
        (c.name || '').trim().toLowerCase() === 'brainobrain madurai';
      const aPrimary = isPrimary(a) ? 0 : 1;
      const bPrimary = isPrimary(b) ? 0 : 1;
      if (aPrimary !== bPrimary) return aPrimary - bPrimary;
      return 0;
    });

  return (
    <div className="page-container franchising-page animate-fade-in" style={{ position: 'relative' }}>
      {!centersOnly && (
        <div className="about-hero" style={{ position: 'relative', zIndex: 1, background: 'linear-gradient(135deg, var(--primary-green-dark) 0%, var(--primary-green) 100%)', padding: '100px 20px 80px', borderBottomLeftRadius: '50px', borderBottomRightRadius: '50px' }}>
          <div className="container text-center">
            <h1 className="hero-title text-white">Franchising Opportunities</h1>
            <p className="hero-subtitle text-white mt-10">
              {content?.franchising?.subtitle || "Join the world's leading institute for children's skill development."}
            </p>
          </div>
        </div>
      )}

      <section className="section-padding">
        <div className="container">

          {!centersOnly && (
            <div style={{ display: 'flex', gap: '60px', alignItems: 'flex-end', justifyContent: 'center', marginBottom: '60px', maxWidth: '1050px', margin: '0 auto', flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 500px', maxWidth: '600px' }}>
                <h2 className="section-title text-left" style={{ textAlign: 'left', fontSize: '2rem', marginBottom: '20px' }}>ELEVATE YOUR FUTURE WITH A BRAINOBRAIN FRANCHISE</h2>
                <p style={{ marginBottom: '25px', fontSize: '1.1rem', lineHeight: '1.6' }}>
                  Discover our franchise opportunities designed to shape future leaders while providing entrepreneurial opportunities for aspiring individuals across the globe.
                </p>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginTop: '30px', marginBottom: '20px', color: 'var(--primary-green)' }}>WHY A BRAINOBRAIN FRANCHISE?</h3>
                <ul className="benefits-list text-left" style={{ textAlign: 'left' }}>
                  <li style={{ display: 'flex', alignItems: 'center', marginBottom: '30px' }}>
                    <span className="check" style={{ minWidth: '32px', height: '32px', background: '#e8f5e9', color: '#04724d', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>✓</span>
                    <div style={{ color: '#555', fontSize: '1.05rem', marginLeft: '12px' }}>
                      <span style={{ color: '#333', fontWeight: '500', fontSize: '1.1rem' }}>Women Empowerment:</span> Ideal for women entrepreneurs looking for fulfilling careers.
                    </div>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'center', marginBottom: '30px' }}>
                    <span className="check" style={{ minWidth: '32px', height: '32px', background: '#e8f5e9', color: '#04724d', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>✓</span>
                    <div style={{ color: '#555', fontSize: '1.05rem', marginLeft: '12px' }}>
                      <span style={{ color: '#333', fontWeight: '500', fontSize: '1.1rem' }}>Trusted, Established Brand:</span> High reputation and 20+ years of proven success.
                    </div>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'center', marginBottom: '30px' }}>
                    <span className="check" style={{ minWidth: '32px', height: '32px', background: '#e8f5e9', color: '#04724d', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>✓</span>
                    <div style={{ color: '#555', fontSize: '1.05rem', marginLeft: '12px' }}>
                      <span style={{ color: '#333', fontWeight: '500', fontSize: '1.1rem' }}>Extensive Support:</span> Comprehensive teacher training, marketing resources, and academic materials.
                    </div>
                  </li>
                </ul>
              </div>

              <div style={{ flex: '1 1 400px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '18px' }}>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event('openFranchiseModal'))}
                  className="btn btn-accent"
                  style={{ cursor: 'pointer', border: 'none', padding: '12px 32px', fontSize: '1rem', fontWeight: 700, borderRadius: '999px' }}
                >
                  Enquire
                </button>
                <img src={franchiseImg} alt="Brainobrain Franchise" style={{ maxWidth: '100%', height: 'auto', maxHeight: '450px', objectFit: 'contain' }} />
              </div>
            </div>
          )}

          <div className="section-title-area text-center mb-10">
            <h2 className="section-title">FIND A CENTER</h2>
            <p className="section-subtitle">Select your district to locate Brainobrain centers in your area</p>
          </div>

          <div className="district-dropdown-wrap" style={{ maxWidth: '420px', margin: '0 auto 32px' }}>
            <label htmlFor="district-select" style={{ display: 'block', marginBottom: '8px', fontWeight: 600, color: '#374151' }}>
              Choose District
            </label>
            <select
              id="district-select"
              value={selectedDistrict}
              onChange={(e) => {
                setSelectedDistrict(e.target.value);
                setSelectedCenterId(null);
              }}
              style={{
                width: '100%',
                padding: '14px 16px',
                borderRadius: '12px',
                border: '1px solid #d1d5db',
                fontSize: '1rem',
                background: '#fff',
                color: '#111827',
                fontWeight: 600
              }}
            >
              {districts.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

          </div>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>Loading centers...</div>
          ) : (
            <div className="franchise-map-section mt-10" style={{ maxWidth: '1100px', margin: '0 auto' }}>
              <div className="district-header" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <h3 style={{ fontSize: '1.5rem', color: 'var(--primary-green)', margin: 0 }}>
                  <MapPin size={22} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />
                  {selectedDistrict} District Centers
                </h3>
                <span className="badge" style={{ background: '#e8f5e9', color: 'var(--primary-green-dark)', padding: '6px 14px', borderRadius: '20px', fontWeight: 'bold' }}>
                  {currentCenters.length} {currentCenters.length === 1 ? 'Center' : 'Centers'} Available
                </span>
              </div>

              {currentCenters.length === 0 ? (
                <div className="glass p-8 text-center rounded-xl" style={{ border: 'none' }}>
                  <p style={{ fontSize: '1.1rem', color: '#555', marginBottom: '15px' }}>
                    Currently no center listed in <strong>{selectedDistrict}</strong> district.
                  </p>
                  <p style={{ color: '#777', fontSize: '0.95rem' }}>
                    Be the pioneer! Start your own Brainobrain center in {selectedDistrict}.
                  </p>
                  <button
                    type="button"
                    onClick={() => window.dispatchEvent(new Event('openFranchiseModal'))}
                    className="btn btn-accent mt-4"
                    style={{ cursor: 'pointer', border: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                  >
                    Apply for {selectedDistrict} Franchise
                  </button>
                </div>
              ) : (
                <div className="centers-layout" style={{ display: 'flex', gap: '30px', flexWrap: 'wrap' }}>
                  <div className="centers-list-col" style={{ flex: '1 1 340px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {currentCenters.map((c, idx) => {
                      const isSelected = selectedCenterId === idx;
                      return (
                        <div
                          key={c.id || c.slug}
                          className={`location-card glass p-5 rounded-xl ${isSelected ? 'selected' : ''}`}
                          onClick={() => setSelectedCenterId(idx)}
                          style={{
                            cursor: 'pointer',
                            border: 'none',
                            outline: 'none',
                            boxShadow: isSelected ? '0 10px 25px rgba(4, 114, 77, 0.16)' : '0 4px 16px rgba(0, 0, 0, 0.05)',
                            transform: isSelected ? 'translateY(-2px)' : 'none',
                            transition: 'all 0.25s ease'
                          }}
                        >
                          <div className="location-info">
                            <div className="location-header" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                              <h4 style={{ margin: 0, fontSize: '1.15rem', color: '#1f2937' }}>{c.name}</h4>
                            </div>
                            <p className="address" style={{ color: '#4b5563', fontSize: '0.9rem', marginBottom: '8px' }}>
                              {c.address}
                            </p>
                            <p className="status text-green" style={{ fontSize: '0.95rem', fontWeight: 'bold' }}>
                              {c.status_text || c.status || "Opens 9 AM"}
                            </p>
                          </div>

                          <div
                            className="location-actions"
                            style={{
                              position: 'static',
                              transform: 'none',
                              opacity: 1,
                              marginTop: '16px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '12px',
                              flexWrap: 'wrap'
                            }}
                          >
                            <Link
                              to={`/center/${c.slug || c.id}`}
                              className="btn btn-primary"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 18px',
                                fontSize: '0.9rem',
                                fontWeight: '600',
                                borderRadius: '30px'
                              }}
                            >
                              <Info size={15} />
                              <span>About</span>
                            </Link>

                            <a
                              href={c.map_link || c.mapLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-accent"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '8px 18px',
                                fontSize: '0.9rem',
                                fontWeight: '600',
                                borderRadius: '30px'
                              }}
                            >
                              <MapPin size={15} />
                              <span>Get Directions</span>
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="map-col" style={{ flex: '2 1 500px' }}>
                    <iframe
                      key={selectedCenterId !== null && currentCenters[selectedCenterId] ? `center-${selectedCenterId}` : `district-${selectedDistrict}`}
                      src={(() => {
                        const extractEmbedUrl = (val) => {
                          if (!val || typeof val !== 'string') return '';
                          const trimmed = val.trim();
                          if (!trimmed) return '';
                          const srcMatch = trimmed.match(/src=["']([^"']+)["']/i);
                          const candidate = srcMatch ? srcMatch[1].trim() : trimmed;
                          return /^https?:\/\//i.test(candidate) ? candidate : '';
                        };
                        const center = selectedCenterId !== null && currentCenters[selectedCenterId] ? currentCenters[selectedCenterId] : (currentCenters[0] || null);
                        const customEmbed = extractEmbedUrl(center?.map_embed_url) || extractEmbedUrl(center?.mapEmbed);
                        if (customEmbed) return customEmbed;
                        const query = center ? `${center.address || center.name}, Tamil Nadu` : `${selectedDistrict}, Tamil Nadu`;
                        return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
                      })()}
                      width="100%"
                      height="100%"
                      style={{ border: 0, borderRadius: '15px', minHeight: '480px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                      allowFullScreen=""
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    ></iframe>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('openFranchiseModal'))}
              className="btn btn-accent"
              style={{ cursor: 'pointer', border: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              Enquire to start a new Franchise
            </button>
          </div>

        </div>
      </section>
    </div>
  );
};

export default Franchising;
