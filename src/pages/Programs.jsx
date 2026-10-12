import React from 'react';
import { useContent } from '../context/ContentContext';

const Programs = () => {
  const { content } = useContent();

  return (
    <div className="page-container animate-fade-in">
      <div className="about-hero" style={{ background: 'linear-gradient(135deg, var(--primary-green-dark) 0%, var(--primary-green) 100%)', padding: '100px 20px 80px', borderBottomLeftRadius: '50px', borderBottomRightRadius: '50px' }}>
        <div className="container text-center">
          <h1 className="hero-title text-white">
            {(() => {
              const titleText = content?.programs?.title || 'Brainobrain Programs';
              const words = titleText.trim().split(' ');
              const lastWord = words.pop();
              const firstPart = words.join(' ');
              return (
                <>
                  {firstPart} {firstPart && ' '}<span className="text-red">{lastWord}</span>
                </>
              );
            })()}
          </h1>
          <p className="hero-subtitle text-white mt-10">
            {content?.programs?.subtitle || "Empowering children through Advanced Abacus & Neuro-Linguistic Programming."}
          </p>
        </div>
      </div>

      <div className="container section-padding">
        <div className="franchise-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
          {/* LittleBobs Card (Modern Split Design) */}
          <div className="rounded-[30px] overflow-hidden group about-card" style={{ display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'white' }}>
            
            {/* Top Colored Header */}
            <div style={{ padding: '3.5rem 2.5rem', background: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)', color: 'white', position: 'relative', overflow: 'hidden' }}>
               {/* Decorative Background Element */}
               <div style={{ position: 'absolute', right: '-10px', top: '10px', fontSize: '9rem', opacity: '0.15', transform: 'rotate(15deg)', lineHeight: 1 }}>👶</div>
               
               <h2 className="text-4xl font-extrabold m-0 leading-tight text-white" style={{ position: 'relative', zIndex: 2, marginBottom: '1rem' }}>{content?.programs?.prog1Title || "LittleBobs"}</h2>
               <span className="inline-block font-bold rounded-full" style={{ padding: '6px 18px', fontSize: '0.9rem', backgroundColor: 'rgba(255,255,255,0.25)', color: 'white', backdropFilter: 'blur(10px)', position: 'relative', zIndex: 2, boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                  {content?.programs?.prog1Subtitle || "For Children aged 4 to 6 years"}
               </span>
            </div>

            {/* Bottom White Body */}
            <div style={{ padding: '2.5rem', backgroundColor: 'white', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <p className="text-gray-600 leading-relaxed" style={{ fontSize: '1.125rem', marginBottom: '2.5rem' }}>
                {content?.programs?.prog1Desc || "The First-of-its-kind abacus programme for little children. LittleBobs helps children use their right and left brain effectively, thereby building a strong foundation for their schooling."}
              </p>

              <ul style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: 'auto' }}>
                {[
                  content?.programs?.prog1Bullet1 || "Duration: 3 Months per module",
                  content?.programs?.prog1Bullet2 || "Total Modules: 6",
                  content?.programs?.prog1Bullet3 || "2 Hours per week",
                  content?.programs?.prog1Bullet4 || "Improves Focus & Concentration"
                ].map((item, index) => (
                  <li key={index} style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                    <div style={{ width: '28px', height: '28px', minWidth: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '4px', backgroundColor: '#fff8e1', color: '#ea580c' }}>
                      <svg style={{ width: '16px', height: '16px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                    </div>
                    <span className="text-gray-700 font-medium leading-tight" style={{ fontSize: '1.125rem' }}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Brainobrain Abacus Card (Modern Split Design) */}
          <div className="rounded-[30px] overflow-hidden group about-card" style={{ display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', border: '1px solid rgba(0,0,0,0.05)', backgroundColor: 'white' }}>
            
            {/* Top Colored Header */}
            <div style={{ padding: '3.5rem 2.5rem', background: 'linear-gradient(135deg, var(--primary-green-dark) 0%, var(--primary-green) 100%)', color: 'white', position: 'relative', overflow: 'hidden' }}>
               {/* Decorative Background Element */}
               <div style={{ position: 'absolute', right: '-15px', top: '5px', fontSize: '9rem', opacity: '0.15', transform: 'rotate(-10deg)', lineHeight: 1 }}>🧮</div>
               
               <h2 className="text-4xl font-extrabold m-0 leading-tight text-white" style={{ position: 'relative', zIndex: 2, marginBottom: '1rem' }}>{content?.programs?.prog2Title || "Brainobrain Abacus"}</h2>
               <span className="inline-block font-bold rounded-full" style={{ padding: '6px 18px', fontSize: '0.9rem', backgroundColor: 'rgba(255,255,255,0.2)', color: 'white', backdropFilter: 'blur(10px)', position: 'relative', zIndex: 2, boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                  {content?.programs?.prog2Subtitle || "For Children aged 7 to 14 years"}
               </span>
            </div>

            {/* Bottom White Body */}
            <div style={{ padding: '2.5rem', backgroundColor: 'white', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <p className="text-gray-600 leading-relaxed" style={{ fontSize: '1.125rem', marginBottom: '2.5rem' }}>
                {content?.programs?.prog2Desc || "Our core program utilizes the abacus and VAK (Visual, Auditory, Kinesthetic) methodology to enhance brain development, resulting in whole-brain stimulation."}
              </p>

              <ul style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: 'auto' }}>
                {[
                  content?.programs?.prog2Bullet1 || "Duration: 3-4 Months per level",
                  content?.programs?.prog2Bullet2 || "Total Levels: 10",
                  content?.programs?.prog2Bullet3 || "Enhances Memory & Speed",
                  content?.programs?.prog2Bullet4 || "Self-Confidence Building through NLP"
                ].map((item, index) => (
                  <li key={index} style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                    <div style={{ width: '28px', height: '28px', minWidth: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '4px', backgroundColor: '#e8f5e9', color: 'var(--primary-green-dark)' }}>
                      <svg style={{ width: '16px', height: '16px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                    </div>
                    <span className="text-gray-700 font-medium leading-tight" style={{ fontSize: '1.125rem' }}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Programs;
