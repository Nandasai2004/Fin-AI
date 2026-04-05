import React, { useContext } from 'react';
import SurvivalRing from '../components/SurvivalRing';
import GlassCard from '../components/GlassCard';
import { AppContext } from '../AppContext';

const DangerModeScreen = () => {
  const { balance, spentToday, survivalScore, initialSafeDailySpend } = useContext(AppContext);

  const daysLeft = Math.round(balance / initialSafeDailySpend);

  return (
    <div className="screen fade-in" style={{
      background: 'radial-gradient(circle at 50% 20%, rgba(255,59,48,0.1), transparent 60%)'
    }}>
      <SurvivalRing score={survivalScore} statusColor="var(--neon-red)" daysLeft={daysLeft}>
        <img src="/avatar_clean.png" alt="Avatar Panic" className="character-in-ring" style={{filter: 'hue-rotate(320deg) brightness(0.8)'}} />
      </SurvivalRing>
      
      <h3 className="warning-text">
        ⚠️ You will run out of money in {daysLeft} days
      </h3>

      <div className="card-list">
        <GlassCard title="Balance" value={`₹${balance.toLocaleString()}`} />
        
        <div style={{display: 'flex', gap: '12px'}}>
          <GlassCard title="Safe Daily Spend" value={`₹${initialSafeDailySpend}`} highlight={false} />
          <GlassCard title="Spent Today" value={`₹${spentToday.toLocaleString()}`} highlight={true} />
        </div>
      </div>
    </div>
  );
};

export default DangerModeScreen;
