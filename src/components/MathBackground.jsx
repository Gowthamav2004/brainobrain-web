import React from 'react';
import './MathBackground.css';

const MathBackground = () => {
  const elements = ['+', '-', '×', '÷', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '='];
  const colors = [
    'rgba(4, 114, 77, 0.15)', // faint primary green
    'rgba(220, 38, 38, 0.12)', // faint red
    'rgba(0, 0, 0, 0.08)',    // faint grey
    'rgba(255, 255, 255, 0.3)' // faint white (for dark sections)
  ];
  
  // Create an array of 40 random elements for the full page background
  const backgroundItems = Array.from({ length: 40 }).map((_, i) => {
    const symbol = elements[Math.floor(Math.random() * elements.length)];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const left = Math.random() * 100;
    const top = Math.random() * 100;
    const size = 30 + Math.random() * 60; // 30px to 90px
    const duration = 15 + Math.random() * 25; // 15s to 40s
    const delay = Math.random() * 15;
    
    return { id: i, symbol, color, left, top, size, duration, delay };
  });

  return (
    <div className="math-background">
      {backgroundItems.map((item) => (
        <div 
          key={item.id} 
          className="math-element"
          style={{
            left: `${item.left}%`,
            top: `${item.top}%`,
            fontSize: `${item.size}px`,
            color: item.color,
            animationDuration: `${item.duration}s`,
            animationDelay: `-${item.delay}s`
          }}
        >
          {item.symbol}
        </div>
      ))}
    </div>
  );
};

export default MathBackground;
