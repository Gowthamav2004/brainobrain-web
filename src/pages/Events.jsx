import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, ArrowRight } from 'lucide-react';
import { API_URL, resolveAssetUrl } from '../config/api';
import './Events.css';

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/events`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setEvents(data);
      })
      .catch(err => console.error('Error fetching events:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-container events-page animate-fade-in">
      <div className="about-hero" style={{ background: 'linear-gradient(135deg, var(--primary-green-dark) 0%, var(--primary-green) 100%)', padding: '100px 20px 80px', borderBottomLeftRadius: '50px', borderBottomRightRadius: '50px' }}>
        <div className="container text-center">
          <h1 className="hero-title text-white">Upcoming Events</h1>
          <p className="hero-subtitle text-white mt-10">
            Regional championships, demo days, NLP summer camps, and student showcases.
          </p>
        </div>
      </div>

      <div className="container section-padding">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>Loading events...</div>
        ) : events.length === 0 ? (
          <div className="glass p-8 rounded-xl text-center">
            <p className="text-lg">No upcoming events scheduled right now. Check back soon!</p>
          </div>
        ) : (
          <div className="events-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '30px' }}>
            {events.map(ev => (
              <div key={ev.id} className="glass rounded-xl overflow-hidden" style={{ display: 'flex', flexDirection: 'column' }}>
                {ev.banner_url && (
                  <img src={resolveAssetUrl(ev.banner_url)} alt={ev.title} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
                )}
                <div style={{ padding: '24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.88rem', color: '#6b7280', marginBottom: '14px' }}>
                    {ev.starts_at && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Calendar size={15} color="var(--primary-green)" />
                        <span>{new Date(ev.starts_at).toLocaleString()}</span>
                      </div>
                    )}
                    {ev.venue && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <MapPin size={15} color="var(--primary-red)" />
                        <span>{ev.venue}</span>
                      </div>
                    )}
                  </div>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '12px', color: '#111827' }}>{ev.title}</h3>
                  <p style={{ color: '#4b5563', lineHeight: '1.6', fontSize: '0.95rem', flex: 1, marginBottom: '20px' }}>
                    {ev.description}
                  </p>
                  <div style={{ marginTop: 'auto' }}>
                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new Event('openFranchiseModal'))}
                      className="btn btn-primary"
                      style={{ width: '100%', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                    >
                      Register Interest <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;
