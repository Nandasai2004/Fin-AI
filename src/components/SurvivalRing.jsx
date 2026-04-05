import React from 'react';
import './SurvivalRing.css';

const SurvivalRing = ({ score, statusColor, daysLeft, children }) => {
  const dynamicGlow = `0 0 40px ${statusColor}80, inset 0 0 20px ${statusColor}40`;
  const dynamicBorder = `2px solid ${statusColor}`;

  return (
    <div className="hero-container fade-in">
      <div 
        className="survival-ring" 
        style={{ boxShadow: dynamicGlow, border: dynamicBorder }}
      >
        {children ? (
          <div className="ring-content-custom">
            {children}
            <div className="ring-score-overlay">{score}%</div>
          </div>
        ) : (
          <div className="ring-score">
            <span className="score-value">{score}%</span>
          </div>
        )}
      </div>
      <div className="hero-text-block">
        <h2 className="hero-title">Survival Score</h2>
        <p className="hero-subtitle">{daysLeft} Days Left</p>
      </div>
    </div>
  );
};

export default SurvivalRing;
