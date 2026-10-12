import React from 'react';
import { Award, Star, Trophy } from 'lucide-react';

const Awards = () => {
  return (
    <div className="page-container animate-fade-in">
      <div className="about-hero" style={{ background: 'linear-gradient(135deg, var(--primary-green-dark) 0%, var(--primary-green) 100%)', padding: '100px 20px 80px', borderBottomLeftRadius: '50px', borderBottomRightRadius: '50px' }}>
        <div className="container text-center">
          <h1 className="hero-title text-white">Our <span className="text-red">Awards</span></h1>
          <p className="hero-subtitle text-white mt-10">
            We're committed to excellence in everything we do.
          </p>
        </div>
      </div>

      <div className="container section-padding">
        
        <div className="glass p-8 rounded-xl mx-auto mb-10 text-center" style={{ maxWidth: '900px' }}>
          <Trophy size={48} className="text-red mx-auto mb-4" style={{ color: 'var(--primary-red)' }} />
          <p className="mb-4 text-lg">
            Over the years, our innovative curriculum, dedicated instructors, and the consistent achievements of our students have been recognized on both national and international platforms. This page celebrates these acknowledgments, showcasing our dedication to transforming children’s lives.
          </p>
          <p className="mb-4 text-lg">
            We’re immensely proud of these accolades, but our true reward lies in the success and growth of our students. Join us as we continue to shape the leaders of tomorrow.
          </p>
          <p className="text-lg">
            Parents want the best for their child’s education. Improving their skills promote better hope for the future. Our programs develop skills and motivation, so children achieve life long benefits and become tomorrow’s leaders.
          </p>
        </div>

        <div className="awards-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px', marginTop: '40px' }}>
          <div className="glass p-8 rounded-xl text-center flex-column flex-center">
            <Award size={40} className="mb-4 text-green" style={{ color: 'var(--primary-green)' }} />
            <h3>International Recognition</h3>
            <p className="mt-4">Celebrating continuous excellence across 45 countries worldwide.</p>
          </div>
          
          <div className="glass p-8 rounded-xl text-center flex-column flex-center">
            <Star size={40} className="mb-4 text-red" style={{ color: 'var(--primary-red)' }} />
            <h3>Guinness World Record</h3>
            <p className="mt-4">Brainobrain holds multiple Guinness World Records for the largest Abacus lessons.</p>
          </div>

          <div className="glass p-8 rounded-xl text-center flex-column flex-center">
            <Trophy size={40} className="mb-4 text-green" style={{ color: 'var(--primary-green)' }} />
            <h3>Best Education Brand</h3>
            <p className="mt-4">Recognized as a leading institute for children's skill development globally.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Awards;
