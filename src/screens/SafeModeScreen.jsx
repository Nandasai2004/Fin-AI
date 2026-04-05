import React, { useContext } from 'react';
import SurvivalRing from '../components/SurvivalRing';
import GlassCard from '../components/GlassCard';
import { AppContext } from '../AppContext';

const SafeModeScreen = () => {
  const { balance, spentToday, survivalScore, initialSafeDailySpend } = useContext(AppContext);

  return (
    <div className="screen fade-in">
      <SurvivalRing score={survivalScore} statusColor="var(--neon-green)" daysLeft={Math.round(balance / initialSafeDailySpend)}>
        <img src="/avatar_clean.png" alt="Avatar" className="character-in-ring" />
      </SurvivalRing>
      
      <div className="card-list">
        <GlassCard align="center">
          <p className="card-subtitle" style={{marginBottom: '4px'}}>You are in</p>
          <h2 style={{color: 'var(--neon-green)', letterSpacing: '2px', textShadow: '0 0 10px rgba(0,255,133,0.5)'}}>SAFE MODE</h2>
        </GlassCard>
        
        <GlassCard title="Balance" value={`₹${balance.toLocaleString()}`} />
        
        <div style={{display: 'flex', gap: '12px'}}>
          <GlassCard title="Safe Daily Spend" value={`₹${initialSafeDailySpend}`} highlight={true} />
          <GlassCard title="Spent Today" value={`₹${spentToday.toLocaleString()}`} />
        </div>
      </div>
    </div>
  );
};

export default SafeModeScreen;
