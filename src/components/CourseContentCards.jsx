import React from 'react';
import {
  Calculator, Brain, UserCheck, Users, Sparkles, BookOpen,
  Eye, Zap, Sun, Award, Compass, Activity, Palette, PlusCircle
} from 'lucide-react';
import './CourseContentCards.css';

const courseContentItems = [
  { title: 'Abacus Mental Arithmetic', icon: Calculator, accent: 'green' },
  { title: 'International NLP', icon: Brain, accent: 'red' },
  { title: 'Personality Analysis', icon: UserCheck, accent: 'amber' },
  { title: 'Group Discussions & Role Plays', icon: Users, accent: 'green' },
  { title: 'Good Habits & Etiquette', icon: Sparkles, accent: 'red' },
  { title: 'Vocabulary & Spelling Skills', icon: BookOpen, accent: 'amber' },
  { title: 'Observation & Concentration Skills', icon: Eye, accent: 'green' },
  { title: 'Quick & Retentive Memory', icon: Zap, accent: 'red' },
  { title: 'Positive Belief System', icon: Sun, accent: 'amber' },
  { title: 'Leadership Skills', icon: Award, accent: 'green' },
  { title: 'Attitude Formation', icon: Compass, accent: 'red' },
  { title: 'Mental Gymnastics', icon: Activity, accent: 'amber' },
  { title: 'Creative Art & Story Writing', icon: Palette, accent: 'green' },
  { title: 'And Much More...', icon: PlusCircle, accent: 'red' }
];

const CourseContentCards = ({ heading = 'COURSE CONTENT' }) => {
  return (
    <section className="cc-section">
      <h2 className="section-title text-center">{heading}</h2>
      <div className="cc-cards-grid">
        {courseContentItems.map((item, idx) => {
          const IconComponent = item.icon;
          return (
            <div key={item.title} className={`cc-card cc-accent-${item.accent}`}>
              <div className="cc-card-top">
                <span className="cc-icon-badge">
                  <IconComponent size={22} />
                </span>
                <span className="cc-step-num">{String(idx + 1).padStart(2, '0')}</span>
              </div>
              <h3 className="cc-card-title">{item.title}</h3>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default CourseContentCards;
