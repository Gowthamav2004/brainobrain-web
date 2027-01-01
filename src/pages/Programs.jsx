import React from 'react';
import { Download } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import CourseContentCards from '../components/CourseContentCards';
import './Programs.css';

const Programs = () => {
  const { content } = useContent();

  return (
    <div className="page-container animate-fade-in">
      <div className="about-hero" style={{ background: 'linear-gradient(135deg, var(--primary-green-dark) 0%, var(--primary-green) 100%)', padding: '100px 20px 80px', borderBottomLeftRadius: '50px', borderBottomRightRadius: '50px' }}>
        <div className="container text-center">
          <h1 className="hero-title text-white">Courses</h1>
          <p className="hero-subtitle text-white mt-10">
            {content?.programs?.subtitle || 'Empowering children through Advanced Abacus & Neuro-Linguistic Programming.'}
          </p>
        </div>
      </div>

      <div className="container section-padding">
        <div className="franchise-grid programs-split-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', marginBottom: '3.5rem' }}>
          {/* LittleBobs card */}
          <div className="program-card-clean" style={{ display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.12)', backgroundColor: 'white', borderRadius: '30px', overflow: 'hidden', border: 'none' }}>
            <div style={{ padding: '3rem 2.5rem', background: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)', color: 'white' }}>
              <h2 className="text-4xl font-extrabold m-0 text-white" style={{ marginBottom: '1rem' }}>Little Bobs</h2>
              <span style={{ display: 'inline-block', padding: '6px 18px', fontSize: '0.9rem', backgroundColor: 'rgba(255,255,255,0.25)', fontWeight: 700, borderRadius: '6px' }}>
                Age Group: 4 to 6 yrs
              </span>
            </div>
            <div style={{ padding: '2.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.75rem', fontSize: '1.05rem', color: '#374151', lineHeight: 1.9 }}>
                <li><strong>Age Group:</strong> 4 to 6 yrs</li>
                <li><strong>No. of Modules:</strong> 8</li>
                <li><strong>Duration of each Module:</strong> 3 months</li>
                <li><strong>Classes:</strong> once in a week for 2 hours</li>
              </ul>
              <a
                href="/brochures/little-bobs-course-brochure.pdf?v=2"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-accent"
                style={{ marginTop: 'auto', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <Download size={18} /> Little Bobs Brochure
              </a>
            </div>
          </div>

          {/* Brainobrain card */}
          <div className="program-card-clean" style={{ display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.12)', backgroundColor: 'white', borderRadius: '30px', overflow: 'hidden', border: 'none' }}>
            <div style={{ padding: '3rem 2.5rem', background: 'linear-gradient(135deg, var(--primary-green-dark) 0%, var(--primary-green) 100%)', color: 'white' }}>
              <h2 className="text-4xl font-extrabold m-0 text-white" style={{ marginBottom: '1rem' }}>Brainobrain</h2>
              <span style={{ display: 'inline-block', padding: '6px 18px', fontSize: '0.9rem', backgroundColor: 'rgba(255,255,255,0.2)', fontWeight: 700, borderRadius: '6px' }}>
                Age Group: 7 to 14 yrs
              </span>
            </div>
            <div style={{ padding: '2.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.75rem', fontSize: '1.05rem', color: '#374151', lineHeight: 1.9 }}>
                <li><strong>Age Group:</strong> 7 to 14 yrs</li>
                <li><strong>No. of Levels:</strong> 10</li>
                <li><strong>Duration of each level:</strong> 3 months</li>
                <li><strong>Classes:</strong> once in a week for 2 hours</li>
              </ul>
              <a
                href="/brochures/brainobrain-course-flyer-brochure.pdf?v=3"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                style={{ marginTop: 'auto', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <Download size={18} /> Brainobrain Brochure
              </a>
            </div>
          </div>
        </div>

        <CourseContentCards heading="COURSE CONTENT" />
      </div>
    </div>
  );
};

export default Programs;
