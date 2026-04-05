import React, { useContext } from 'react';
import SurvivalRing from '../components/SurvivalRing';
import GlassCard from '../components/GlassCard';
import { AppContext } from '../AppContext';

const AdaptiveRecoveryScreen = () => {
  const { balance, spentToday, survivalScore, initialSafeDailySpend } = useContext(AppContext);
  const overspent = Math.max(0, spentToday - initialSafeDailySpend);
  const daysLeft = Math.round(balance / initialSafeDailySpend);

  return (
    <div className="screen fade-in" style={{
      background: 'radial-gradient(circle at 50% 20%, rgba(255,138,0,0.1), transparent 60%)'
    }}>
      <SurvivalRing score={survivalScore} statusColor="var(--neon-orange)" daysLeft={daysLeft}>
        <img src="/avatar_clean.png" alt="Avatar Worried" className="character-in-ring" style={{filter: 'sepia(1) hue-rotate(-20deg) saturate(3)'}} />
      </SurvivalRing>
      
      <GlassCard align="center">
        <p className="card-subtitle" style={{color: 'var(--neon-orange)'}}>Warning</p>
        <h3 className="card-title" style={{color: 'var(--text-primary)', fontSize: '18px'}}>
          You overspent ₹{overspent.toLocaleString()} today
        </h3>
      </GlassCard>

      <div className="plan-cards">
        <GlassCard align="center" title="Balanced" value="₹689/day" highlight={false}>
          <p className="card-subtitle" style={{marginTop: '4px'}}>Minimal lifestyle impact</p>
        </GlassCard>
        
        <GlassCard align="center" title="Smart" value="₹650/day" highlight={true}>
          <p className="card-subtitle" style={{marginTop: '4px'}}>Recover in 5 days</p>
        </GlassCard>
        
        <GlassCard align="center" title="Strict" value="₹600/day" highlight={false}>
          <p className="card-subtitle" style={{marginTop: '4px'}}>Aggressive savings</p>
        </GlassCard>
      </div>

      <div className="plan-buttons">
        <button className="btn-primary" style={{flex: 1}}>Apply Plan</button>
        <button className="btn-secondary">Customize Plan</button>
      </div>
    </div>
  );
};

export default AdaptiveRecoveryScreen;
