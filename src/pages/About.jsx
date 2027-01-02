import React from 'react';
import { useContent } from '../context/ContentContext';
import './About.css';

const About = () => {
  const { content } = useContent();

  return (
    <div className="page-container about-page animate-fade-in">
      <div className="about-hero">
        <div className="container text-center">
          <h1 className="hero-title text-white">About Us</h1>
          <p className="hero-subtitle text-white mt-10">
            {content?.about?.heroSubtitle || "Welcome! Brainobrain is a global family committed to shaping tomorrow's world by empowering the leaders of today and tomorrow."}
          </p>
        </div>
      </div>

      <div className="container section-padding">
        <div className="about-grid">
          {/* Ribbon Cards Section */}
          <div className="ribbon-container" style={{ gridColumn: '1 / -1' }}>
            
            {/* Mission Card (Yellow / Orange like Template) */}
            <div className="ribbon-card-wrapper ribbon-yellow">
              <div className="ribbon-wing-left"></div>
              <div className="ribbon-wing-right"></div>
              <div className="ribbon-bottom-bar"></div>
              <div className="ribbon-number-tab">01</div>
              
              <div className="ribbon-card-inner">
                <div className="ribbon-icon-wrapper">
                  🎯
                </div>
                <h3 className="ribbon-title">{content?.about?.missionTitle || "Mission"}</h3>
                <p className="ribbon-text">
                  {content?.about?.missionDesc1 || "To help you become the hero of your journey. Whether you're a parent nurturing your child's growth, or an entrepreneur."}
                  <br/><br/>
                  {content?.about?.missionDesc2 || "To provide unwavering support to guide you toward your goals and foster personal connections within our Big Family."}
                </p>
              </div>
            </div>

            {/* Vision Card (Blue/Green like Template) */}
            <div className="ribbon-card-wrapper ribbon-card-green">
              <div className="ribbon-wing-left"></div>
              <div className="ribbon-wing-right"></div>
              <div className="ribbon-bottom-bar"></div>
              <div className="ribbon-number-tab">02</div>
              
              <div className="ribbon-card-inner">
                <div className="ribbon-icon-wrapper">
                  💡
                </div>
                <h3 className="ribbon-title">{content?.about?.visionTitle || "Vision"}</h3>
                <p className="ribbon-text">
                  {content?.about?.visionItem1Desc || "To become one of the admirable organisations in this world in spreading the values of love, honesty, fun and happiness."}
                  <br/><br/>
                  {content?.about?.visionItem2Desc || "To promote heart-based education for every one all over the world."}
                </p>
              </div>
            </div>

            {/* Core Values Card (Red) */}
            <div className="ribbon-card-wrapper ribbon-red">
              <div className="ribbon-wing-left"></div>
              <div className="ribbon-wing-right"></div>
              <div className="ribbon-bottom-bar"></div>
              <div className="ribbon-number-tab">03</div>
              
              <div className="ribbon-card-inner">
                <div className="ribbon-icon-wrapper">
                  💎
                </div>
                <h3 className="ribbon-title">Core Values</h3>
                <p className="ribbon-text">
                  {content?.about?.valuesItem1Desc || "At Brainobrain, we believe every child has the potential to shine. Guided by love, honesty, fun and happiness, we create a joyful space where children build confidence, think creatively and give their best."}
                  <br/><br/>
                  {content?.about?.valuesItem2Desc || "Together as one Big Family, we work towards brighter futures, stronger communities and a better world."}
                </p>
              </div>
            </div>

          </div>

          {/* About Family Card */}
          <div className="glass rounded-[30px] about-card mt-16" style={{ gridColumn: '1 / -1', background: '#ffffff', boxShadow: '0 20px 50px rgba(0,0,0,0.08)', padding: '3rem', display: 'flex', flexWrap: 'wrap', gap: '2.5rem', alignItems: 'center' }}>
            <div className="text-left" style={{ flex: '1 1 280px' }}>
              <div className="mb-6" style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#ffebee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>
                 👨‍👩‍👧‍👦
              </div>
              <h2 className="text-4xl md:text-5xl font-extrabold leading-tight mb-6" style={{ color: 'var(--primary-green-dark)' }}>
                {content?.about?.section1Title || 'About The Brainobrain Family'}
              </h2>
              <div style={{ width: '100px', height: '6px', backgroundColor: 'var(--primary-red)', borderRadius: '3px' }}></div>
            </div>

            <div className="text-left" style={{ flex: '1.4 1 360px' }}>
              <p className="leading-relaxed text-gray-600 mb-8" style={{ fontSize: '1.15rem', marginBottom: '1.5rem' }}>
                {content?.about?.section1Desc1 || 'We began our journey in 2003, driven by a passion for education and a belief in the transformative potential of Advanced Abacus and Neuro-Linguistic Programming. Today, we are a thriving network of 1000 successful franchises in 45 countries, united by a shared vision and a common purpose.'}
              </p>
              <div className="rounded-2xl" style={{ backgroundColor: '#f8fafc', borderLeft: '6px solid var(--primary-yellow)', padding: '1.5rem' }}>
                <p className="leading-relaxed text-gray-700 font-medium italic" style={{ fontSize: '1.05rem' }}>
                  "{content?.about?.section1Desc2 || 'Our diverse family comprises dynamic professionals, young in spirit and experienced in knowledge. We are immensely proud to have welcomed countless women entrepreneurs from various cultures and backgrounds. They have joined hands with us to build stronger communities.'}"
                </p>
              </div>
            </div>

            <div style={{ flex: '1 1 280px', textAlign: 'center' }}>
              <img
                src="/images/about-family.png"
                alt="About the Brainobrain Family"
                style={{ width: '100%', maxWidth: '420px', borderRadius: '18px', objectFit: 'cover', boxShadow: '0 16px 40px rgba(0,0,0,0.12)' }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
