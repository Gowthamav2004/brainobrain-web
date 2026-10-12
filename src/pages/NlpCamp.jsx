import React from 'react';
import './NlpCamp.css';

const NlpCamp = () => {
  return (
    <div className="page-container nlpcamp-page animate-fade-in">
      <div className="about-hero" style={{ background: 'linear-gradient(135deg, var(--primary-green-dark) 0%, var(--primary-green) 100%)', padding: '100px 20px 80px', borderBottomLeftRadius: '50px', borderBottomRightRadius: '50px' }}>
        <div className="container text-center">
          <h1 className="hero-title text-white">NLP Leadership <span className="text-red">Camp</span></h1>
        </div>
      </div>

      {/* NLP Leadership Camp Section */}
      <div className="container section-padding" style={{ marginTop: '2rem', paddingBottom: '6rem' }}>
        
        {/* Top Row: Info & Overlapping Images */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center', marginBottom: '6rem' }}>
          
          {/* Left: Text */}
          <div>
            <h2 className="text-4xl font-extrabold m-0 leading-tight" style={{ color: 'var(--primary-green-dark)', marginBottom: '1.5rem', textTransform: 'uppercase' }}>NLP LEADERSHIP CAMP</h2>
            <p className="text-gray-600 leading-relaxed mb-4" style={{ fontSize: '1.1rem' }}>
              There are a lot of new ways of learning that have evolved in the last few decades, and there are very few chances that these innovative ways will reach your children, as children are very much absorbed in their school studies & exams these days. This leadership camp is aimed at helping your children with some modern ways of learning. The leadership camps that we conducted last year have been highly successful, and most of the parents found that it is a life-changing experience for their child. We are very proud to present these NLP-based leadership camps again this year.
            </p>
            <p className="text-gray-600 leading-relaxed" style={{ fontSize: '1.1rem' }}>
              The focus of the camp is to help children master leadership skills at a very young age so that they can really make a difference at home, at school, or wherever they go. The training will be in a very informal way with loads of fun & laughter, as we challenge your child to change for the better. Our trainers for these programmes are hand-picked and trained with great care. Hence, we offer these courses in select locations only. We take only 15 children in a batch. So hurry your registrations now!
            </p>
          </div>

          {/* Right: Overlapping Images */}
          <div style={{ position: 'relative', height: '400px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            {/* Dotted background pattern */}
            <div style={{ position: 'absolute', right: '5%', bottom: '5%', width: '200px', height: '200px', backgroundImage: 'radial-gradient(circle, #ccc 2px, transparent 2.5px)', backgroundSize: '15px 15px', zIndex: 0 }}></div>
            
            {/* Image 1 (Top right) */}
            <div style={{ position: 'absolute', top: '5%', right: '10%', width: '250px', height: '180px', borderRadius: '4px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.15)', border: '6px solid white', zIndex: 2 }}>
              {/* Replace with exactly matched uploaded image if available */}
              <img src="/images/nlp-1.jpg" onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&q=80" }} alt="NLP Camp Kids 1" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>

            {/* Image 2 (Bottom left) */}
            <div style={{ position: 'absolute', bottom: '10%', left: '10%', width: '300px', height: '220px', borderRadius: '4px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.15)', border: '6px solid white', zIndex: 3 }}>
              {/* Replace with exactly matched uploaded image if available */}
              <img src="/images/nlp-2.jpg" onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1511629091441-ee46146481b6?w=800&q=80" }} alt="NLP Camp Kids 2" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          </div>
        </div>

        {/* Bottom Row: Image & Outcomes */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'flex-start' }}>
          
          {/* Left: Single Image */}
          <div style={{ borderRadius: '4px', overflow: 'hidden', boxShadow: '0 15px 40px rgba(0,0,0,0.1)' }}>
            {/* Replace with exactly matched uploaded image if available */}
            <img src="/images/nlp-3.jpg" onError={(e) => { e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80" }} alt="NLP Camp Classroom" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>

          {/* Right: Outcomes List */}
          <div>
            <h2 className="text-4xl font-extrabold m-0 leading-tight" style={{ color: 'var(--primary-green-dark)', marginBottom: '2rem', textTransform: 'uppercase' }}>OUTCOMES</h2>
            
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', margin: 0, padding: 0 }}>
              {[
                "To help your child know about his/her mind and to learn to think in a way he/she continuously takes responsibility for happenings around him/her and to learn continuously from that.",
                "To help your child learn the foundation skills of leadership so that he/she can know what it takes to be a world-class inspiring leader.",
                "To learn the world's most modern concepts of communication and to connect respectfully with each and every person in his/her life and get what he/she wants.",
                "To learn your patterns of excellence and to nurture them in a way you are celebrated as a model of excellence wherever you go.",
                "To understand your limiting patterns and to challenge them in a way that you truly grow beyond what you are and make a difference to people around you as a vivid learner.",
                "To learn how to use your language to influence yourself and others all the time on a win-win basis.",
                "To learn about modern methods of Goal Setting and how you can continuously adjust yourself and your goals to catch up with the changes in time and achieve what you want in your life."
              ].map((item, index) => (
                <li key={index} style={{ fontSize: '1.05rem', color: '#4b5563', lineHeight: '1.6', listStyle: 'none' }}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NlpCamp;
