import React, { useState, useEffect, useRef } from 'react';

const AnimatedStat = ({ value }) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const statRef = useRef(null);

  const stringValue = String(value || '');
  const match = stringValue.match(/^([^0-9]*)([0-9,.]+)([^0-9]*)$/);
  
  const prefix = match ? match[1] : '';
  const numStr = match ? match[2].replace(/,/g, '') : '0';
  const suffix = match ? match[3] : '';
  const hasComma = match ? match[2].includes(',') : false;
  
  const targetNumber = parseFloat(numStr) || 0;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (statRef.current) {
      observer.observe(statRef.current);
    }

    return () => {
      if (observer) observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    if (targetNumber === 0) return;

    let currentFrame = 0;
    const duration = 2000; // 2 seconds
    const fps = 60;
    const totalFrames = Math.round((duration / 1000) * fps);

    // Easing function for smoother animation
    const easeOutQuad = (t) => t * (2 - t);

    const counter = setInterval(() => {
      currentFrame++;
      const progress = currentFrame / totalFrames;
      const currentCount = targetNumber * easeOutQuad(progress);
      
      setCount(currentCount);

      if (currentFrame >= totalFrames) {
        clearInterval(counter);
        setCount(targetNumber);
      }
    }, 1000 / fps);

    return () => clearInterval(counter);
  }, [isVisible, targetNumber]);

  if (!match) {
    return <span ref={statRef}>{value}</span>;
  }

  const isFloat = !Number.isInteger(targetNumber) && stringValue.includes('.');
  let formattedCount;
  
  if (isFloat) {
    formattedCount = count.toFixed(1);
  } else {
    formattedCount = Math.round(count).toString();
    if (hasComma) {
      formattedCount = Math.round(count).toLocaleString();
    }
  }

  return (
    <span ref={statRef}>
      {prefix}{formattedCount}{suffix}
    </span>
  );
};

export default AnimatedStat;
