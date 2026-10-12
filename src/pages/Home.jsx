import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useContent } from '../context/ContentContext';
import './Home.css';
import AnimatedStat from '../components/AnimatedStat';

const Home = () => {
  const { content } = useContent();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    '/carousel_1.jpg',
    '/carousel_2.jpg',
    '/carousel_3.jpg',
    '/carousel_4.jpg',
    '/carousel_5.jpg'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 5000); // Change slide every 5 seconds
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="home-page animate-fade-in">
      <div className="hero-sticky-container" style={{ position: 'relative' }}>
        {/* Hero Carousel Section */}
        <section className="hero-section">
          {slides.map((slide, index) => (
            <div 
              key={index} 
              className={`carousel-slide ${index === currentSlide ? 'active' : ''}`}
              style={{ backgroundImage: `url(${slide})` }}
            ></div>
          ))}
          
          {/* Carousel Indicators */}
          <div className="carousel-indicators">
            {slides.map((_, index) => (
              <button 
                key={index} 
                className={`indicator ${index === currentSlide ? 'active' : ''}`}
                onClick={() => setCurrentSlide(index)}
              ></button>
            ))}
          </div>
        </section>

        <section className="hero-text-section section-padding" style={{ backgroundColor: 'var(--white)' }}>
          <div className="container hero-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '40px', margin: '0 auto', flexWrap: 'wrap' }}>
            <div style={{ flex: '1', minWidth: '300px', textAlign: 'center', zIndex: 10 }}>
              <h1 className="hero-title animate-float">
                {content?.home?.heroTitle || "Unlock Your Child's Genius"}
              </h1>
              <p className="hero-subtitle">
                {content?.home?.heroSubtitle || "Every child deserves the chance to broaden their abilities and reach greater heights. Unlock your child's potential with Brainobrain's Advanced Abacus & NLP Learning."}
              </p>
              <div className="hero-buttons">
                <Link to="/contactus" className="btn btn-accent">{content?.home?.heroButton || "Find Nearest Center"}</Link>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Stats Section */}
      <section className="global-impact section-padding" style={{ background: 'var(--white)' }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '40px', flexWrap: 'wrap' }}>
          
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '30px', flex: '1 1 500px', width: '100%' }}>
            <div className="glass" style={{ textAlign: 'center', padding: '24px 20px', borderRadius: '20px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#e05a5a' }}><AnimatedStat value={content?.home?.stats1Value || "20+"} /></div>
              <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-light)', letterSpacing: '1px', textTransform: 'uppercase' }} dangerouslySetInnerHTML={{__html: (content?.home?.stats1Label || "Years of<br/>Experience").replace('\n', '<br/>')}}></div>
            </div>
            <div className="glass" style={{ textAlign: 'center', padding: '24px 20px', borderRadius: '20px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary-green)' }}><AnimatedStat value={content?.home?.stats2Value || "45"} /></div>
              <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-light)', letterSpacing: '1px', textTransform: 'uppercase' }} dangerouslySetInnerHTML={{__html: (content?.home?.stats2Label || "Countries<br/>Worldwide").replace('\n', '<br/>')}}></div>
            </div>
            <div className="glass" style={{ textAlign: 'center', padding: '24px 20px', borderRadius: '20px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#5b9bd5' }}><AnimatedStat value={content?.home?.stats3Value || "1,000+"} /></div>
              <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-light)', letterSpacing: '1px', textTransform: 'uppercase' }} dangerouslySetInnerHTML={{__html: (content?.home?.stats3Label || "Centres<br/>Worldwide").replace('\n', '<br/>')}}></div>
            </div>
            <div className="glass" style={{ textAlign: 'center', padding: '24px 20px', borderRadius: '20px' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: '800', color: '#f0a044' }}><AnimatedStat value={content?.home?.stats4Value || "500K+"} /></div>
              <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-light)', letterSpacing: '1px', textTransform: 'uppercase' }} dangerouslySetInnerHTML={{__html: (content?.home?.stats4Label || "Students<br/>Worldwide").replace('\n', '<br/>')}}></div>
            </div>
          </div>

          {/* Mascot Right of Stats */}
          <div style={{ flex: '0 0 auto', textAlign: 'center', minWidth: '220px' }}>
            <img 
              src="/greeny-removebg-preview.png" 
              alt="Brainobrain Greeny Mascot" 
              style={{ width: '100%', maxWidth: '250px', height: 'auto', objectFit: 'contain', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.15))' }}
              className="animate-float"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section section-padding">
        <div className="container">
          <h2 className="section-title">{content?.home?.featuresTitle || "Why Choose Brainobrain?"}</h2>
          <div className="features-grid">
            <div className="feature-card glass">
              <div className="feature-icon green-icon">🧠</div>
              <h3>{content?.home?.feature1Title || "Enhanced Cognitive Processing"}</h3>
              <p>{content?.home?.feature1Desc || "Our programs boost children's cognitive processes, enabling faster and more accurate decision-making."}</p>
            </div>
            <div className="feature-card glass">
              <div className="feature-icon red-icon">🚀</div>
              <h3>{content?.home?.feature2Title || "Skyrocketed Confidence"}</h3>
              <p>{content?.home?.feature2Desc || "Watch your child's confidence soar as they overcome academic hurdles and achieve their goals."}</p>
            </div>
            <div className="feature-card glass">
              <div className="feature-icon green-icon">🎓</div>
              <h3>{content?.home?.feature3Title || "Superior Academic Performance"}</h3>
              <p>{content?.home?.feature3Desc || "With improved focus & enhanced skills, your child's academic performance will reach new heights."}</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Testimonials */}
      <section className="testimonials-section section-padding glass">
        <div className="container">
          <h2 className="section-title">{content?.home?.testimonialTitle || "What Leaders Say"}</h2>
          <div className="testimonial-card">
            <p className="quote">{content?.home?.testimonialQuote || "\"Children from Brainobrain demonstrate extraordinary powers and do things that they all thought was impossible... I have no doubt, these children will make this a better country & better world.\""}</p>
            <div className="author">{content?.home?.testimonialAuthor || "- NR Narayana Murthy, Chief Mentor, Infosys"}</div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
