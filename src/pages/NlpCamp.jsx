import React from 'react';
import './NlpCamp.css';

const NlpCamp = () => {
  return (
    <div className="page-container nlpcamp-page animate-fade-in">
      <div className="about-hero" style={{ background: 'linear-gradient(135deg, var(--primary-green-dark) 0%, var(--primary-green) 100%)', padding: '100px 20px 80px', borderBottomLeftRadius: '50px', borderBottomRightRadius: '50px' }}>
        <div className="container text-center">
          <h1 className="hero-title text-white">NLP Camp</h1>
        </div>
      </div>

      <div className="container section-padding nlp-body">
        {/* Top Row: Info & Overlapping Images */}
        <div className="nlp-split-row nlp-top-row">
          <div className="nlp-copy">
            <h2 className="nlp-heading">NLP LEADERSHIP CAMP</h2>
            <p className="nlp-text">
              There are a lot of new ways of learning that have evolved in the last few decades, and there are very few chances that these innovative ways will reach your children, as children are very much absorbed in their school studies & exams these days. This leadership camp is aimed at helping your children with some modern ways of learning. The leadership camps that we conducted last year have been highly successful, and most of the parents found that it is a life-changing experience for their child. We are very proud to present these NLP-based leadership camps again this year.
            </p>
            <p className="nlp-text">
              The focus of the camp is to help children master leadership skills at a very young age so that they can really make a difference at home, at school, or wherever they go. The training will be in a very informal way with loads of fun & laughter, as we challenge your child to change for the better. Our trainers for these programmes are hand-picked and trained with great care. Hence, we offer these courses in select locations only. We take only 15 children in a batch. So hurry your registrations now!
            </p>
          </div>

          <div className="nlp-media-stack">
            <div className="nlp-dots" aria-hidden="true" />
            <div className="nlp-photo nlp-photo-a">
              <img
                src="/images/nlp-1.jpg"
                onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&q=80'; }}
                alt="NLP Camp Kids 1"
              />
            </div>
            <div className="nlp-photo nlp-photo-b">
              <img
                src="/images/nlp-2.jpg"
                onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1511629091441-ee46146481b6?w=800&q=80'; }}
                alt="NLP Camp Kids 2"
              />
            </div>
          </div>
        </div>

        {/* Bottom Row: Image & Outcomes */}
        <div className="nlp-split-row nlp-bottom-row">
          <div className="nlp-single-photo">
            <img
              src="/images/nlp-3.jpg"
              onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80'; }}
              alt="NLP Camp Classroom"
            />
          </div>

          <div className="nlp-outcomes">
            <h2 className="nlp-heading">OUTCOMES</h2>
            <ul className="nlp-outcomes-list">
              {[
                "To help your child know about his/her mind and to learn to think in a way he/she continuously takes responsibility for happenings around him/her and to learn continuously from that.",
                "To help your child learn the foundation skills of leadership so that he/she can know what it takes to be a world-class inspiring leader.",
                "To learn the world's most modern concepts of communication and to connect respectfully with each and every person in his/her life and get what he/she wants.",
                "To learn your patterns of excellence and to nurture them in a way you are celebrated as a model of excellence wherever you go.",
                "To understand your limiting patterns and to challenge them in a way that you truly grow beyond what you are and make a difference to people around you as a vivid learner.",
                "To learn how to use your language to influence yourself and others all the time on a win-win basis.",
                "To learn about modern methods of Goal Setting and how you can continuously adjust yourself and your goals to catch up with the changes in time and achieve what you want in your life."
              ].map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NlpCamp;
