import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './IntroOverlay.css';

const finishIntro = () => {
  document.body.classList.remove('intro-lock');
  window.dispatchEvent(new Event('site-intro-done'));
};

const IntroOverlay = () => {
  const location = useLocation();
  const [visible, setVisible] = useState(() => {
    if (location.pathname.startsWith('/admin')) return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  });
  const [phase, setPhase] = useState('play'); // 'play' | 'exit'

  useEffect(() => {
    if (!visible) return undefined;

    document.body.classList.add('intro-lock');

    // Show circle loader for 1.1 seconds, then smooth fade exit
    const exitTimer = window.setTimeout(() => {
      setPhase('exit');
    }, 1100);

    const finishTimer = window.setTimeout(() => {
      finishIntro();
      setVisible(false);
    }, 1600);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(finishTimer);
      document.body.classList.remove('intro-lock');
    };
  }, [visible]);

  if (!visible) return null;

  const skip = () => {
    finishIntro();
    sessionStorage.setItem('bob_intro_shown', 'true');
    setVisible(false);
  };

  return (
    <div 
      className={`intro-overlay ${phase === 'exit' ? 'exit' : ''}`} 
      role="dialog" 
      aria-label="Loading Brainobrain"
      onClick={skip}
    >
      <div className="circle-loader-container">
        
        {/* Centered Circle Loader & Logo */}
        <div className="circle-loader-wrapper">
          <div className="spinning-circle-ring" />
          <div className="spinning-circle-pulse" />
          <img 
            src="/logo.png" 
            alt="Brainobrain Logo" 
            className="loader-center-logo" 
          />
        </div>

        <div className="loader-status-bar">
          <span className="loading-dot" />
          <span className="loading-dot" />
          <span className="loading-dot" />
        </div>
      </div>
    </div>
  );
};

export default IntroOverlay;
