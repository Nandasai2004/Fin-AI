import React from 'react';
import './GlassCard.css';

const GlassCard = ({ title, value, subtitle, highlight, align = 'left', children }) => {
  return (
    <div className={`glass-card ${align}`}>
      {title && <h3 className="card-title">{title}</h3>}
      {value && <div className={`card-value ${highlight ? 'highlight' : ''}`}>{value}</div>}
      {subtitle && <p className="card-subtitle">{subtitle}</p>}
      {children}
    </div>
  );
};

export default GlassCard;
