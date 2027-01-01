import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { API_URL, resolveAssetUrl } from '../config/api';
import './Gallery.css';

const Gallery = () => {
  const fallbackImages = [
    '/carousel_1.jpg',
    '/carousel_2.jpg',
    '/carousel_3.jpg',
    '/carousel_4.jpg',
    '/carousel_5.jpg'
  ];

  const [images, setImages] = useState(fallbackImages);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/gallery`)
      .then(res => {
        if (!res.ok) throw new Error('Network response was not ok');
        return res.json();
      })
      .then(data => {
        if (data && data.length > 0) {
          setImages(data);
        }
      })
      .catch(err => {
        console.warn('Backend not running or failed to fetch, using fallback images.', err);
      });
  }, []);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  useEffect(() => {
    if (!isModalOpen) {
      const timer = setInterval(nextSlide, 3000);
      return () => clearInterval(timer);
    }
  }, [currentIndex, isModalOpen]);

  return (
    <div className="page-container gallery-page animate-fade-in" style={{ padding: '4rem 1rem' }}>
      <div className="container" style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 className="section-title" style={{ textAlign: 'center', marginBottom: '3rem', fontSize: '2.5rem', fontWeight: 'bold' }}>Our Gallery</h1>
        
        {/* Carousel */}
        <div style={{ position: 'relative', width: '100%', maxWidth: '800px', margin: '0 auto', overflow: 'hidden', borderRadius: '1rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}>
          <div style={{ display: 'flex', transition: 'transform 0.5s ease-in-out', transform: `translateX(-${currentIndex * 100}%)` }}>
            {images.map((src, index) => (
              <img 
                key={index} 
                src={resolveAssetUrl(src)} 
                alt={`Gallery ${index + 1}`} 
                style={{ width: '100%', flexShrink: 0, objectFit: 'contain', backgroundColor: '#1a1a1a', height: '500px', cursor: 'pointer' }}
                onClick={() => setIsModalOpen(true)}
              />
            ))}
          </div>
          
          <button 
            onClick={prevSlide}
            style={{ position: 'absolute', top: '50%', left: '1rem', transform: 'translateY(-50%)', backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: '50%', padding: '0.5rem', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,1)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.7)'}
          >
            <ChevronLeft size={24} color="#333" />
          </button>
          <button 
            onClick={nextSlide}
            style={{ position: 'absolute', top: '50%', right: '1rem', transform: 'translateY(-50%)', backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: '50%', padding: '0.5rem', border: 'none', cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,1)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.7)'}
          >
            <ChevronRight size={24} color="#333" />
          </button>

          {/* Indicators */}
          <div style={{ position: 'absolute', bottom: '1rem', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '0.5rem' }}>
            {images.map((_, index) => (
              <button 
                key={index}
                onClick={() => setCurrentIndex(index)}
                style={{ width: '10px', height: '10px', borderRadius: '50%', border: 'none', backgroundColor: currentIndex === index ? '#fff' : 'rgba(255,255,255,0.5)', cursor: 'pointer', transition: 'all 0.2s' }}
              />
            ))}
          </div>
        </div>

        {/* Thumbnail Grid below Carousel */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginTop: '3rem' }}>
          {images.map((src, index) => (
            <div key={index} style={{ overflow: 'hidden', borderRadius: '0.5rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', cursor: 'pointer' }} onClick={() => { setCurrentIndex(index); setIsModalOpen(true); }}>
              <img 
                src={resolveAssetUrl(src)} 
                alt={`Thumbnail ${index + 1}`} 
                style={{ width: '100%', height: '150px', objectFit: 'cover', transition: 'transform 0.3s' }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <button 
            onClick={() => setIsModalOpen(false)}
            style={{ position: 'absolute', top: '2rem', right: '2rem', background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
          >
            <X size={40} />
          </button>
          
          <img 
            src={resolveAssetUrl(images[currentIndex])} 
            alt="Fullscreen Gallery" 
            style={{ width: '100%', height: '100%', padding: '4rem', objectFit: 'contain' }}
          />

          <button 
            onClick={(e) => { e.stopPropagation(); prevSlide(); }}
            style={{ position: 'absolute', top: '50%', left: '2rem', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
          >
            <ChevronLeft size={60} />
          </button>

          <button 
            onClick={(e) => { e.stopPropagation(); nextSlide(); }}
            style={{ position: 'absolute', top: '50%', right: '2rem', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
          >
            <ChevronRight size={60} />
          </button>
        </div>
      )}
    </div>
  );
};

export default Gallery;
