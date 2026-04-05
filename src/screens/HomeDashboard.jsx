import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../AppContext';
import './HomeDashboard.css';

const HomeDashboard = ({ setActiveScreen }) => {
  const { balance, spentToday, survivalScore, initialSafeDailySpend, expenses, mode, goalWarnings } = useContext(AppContext);

  const daysLeft = Math.round((balance || 0) / (initialSafeDailySpend || 1));
  const isDanger = mode === 'Danger';
  const isDailyLimitExceeded = spentToday > initialSafeDailySpend;
  const dailyUsedPercent = Math.min(100, Math.round((spentToday / initialSafeDailySpend) * 100));
  const scoreParsed = Math.max(0, survivalScore || 0);
  const nowStr = new Date().toLocaleDateString();
  const todayExpenses = expenses ? expenses.filter(ex => {
    const d = ex.date ? new Date(ex.date) : new Date(ex.id);
    return d.toLocaleDateString() === nowStr;
  }).reverse().slice(0, 3) : [];

  useEffect(() => {
    const createSpeedLine = () => {
      const line = document.createElement('div');
      line.classList.add('speed-line');
      line.style.top = Math.random() * 100 + 'vh';
      const duration = Math.random() * 2 + 3;
      line.style.animationDuration = duration + 's';
      
      const container = document.getElementById('speed-lines-container');
      if (container) {
        container.appendChild(line);
        setTimeout(() => {
          if (container.contains(line)) {
            line.remove();
          }
        }, duration * 1000);
      }
    };

    const intervalId = setInterval(createSpeedLine, 1500);
    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="home-dashboard fade-in" style={{ '--energy-level': scoreParsed / 100 }}>
      {/* Dynamic AI-Avenger Suit Background */}
      <div className="dynamic-suit-bg-wrapper">
        <img 
          src="/avenger_suit.png" 
          className={`suit-bg-img ${isDanger ? 'suit-danger' : ''}`}
          alt="AI Avenger Suit"
        />
        {/* Energy overlay layer for glowing effects */}
        <div className="suit-energy-overlay"></div>
      </div>

      {/* Top Section */}
      <div className="home-header">
        <div className="header-top">
          <div 
            className="date-badge" 
            onClick={() => setActiveScreen('Analytics')}
            style={{ cursor: 'pointer' }}
            title="View Analytics"
          >
            <span className="badge-icon">📅</span>
            <span className="badge-text" style={{fontWeight: 600}}>
              {new Date().toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
            </span>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
            <div className="score-badge">
              <span className="score-icon">🔥</span>
              <div className="score-details">
                <span className="score-val">{scoreParsed}%</span>
                <span className="score-label">PARINGS</span>
              </div>
            </div>
            <button 
              onClick={() => setActiveScreen('Settings')} 
              style={{background: 'rgba(255,255,255,0.1)', border: 'none', padding: '8px', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'}}
            >
              ⚙️
            </button>
          </div>
        </div>

        {/* Info Bar */}
        <div className="info-bar glass-panel">
          <div className="info-item">
            <span className="info-icon">💸</span>
            <span className="info-label">Balance</span>
            <span className="info-value">₹{balance.toLocaleString()}</span>
          </div>
          <div className="info-item border-left">
            <span className="info-label">Today's Spent:</span>
            <span className="info-value" style={{color: isDailyLimitExceeded ? 'var(--neon-red)' : 'var(--neon-green)'}}>₹{spentToday.toLocaleString()}</span>
          </div>
        </div>

        {/* Daily Limit Progress Bar */}
        <div style={{ margin: '8px 0', padding: '0 2px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>Daily Limit: ₹{initialSafeDailySpend.toLocaleString()}</span>
            <span style={{ fontSize: '10px', fontWeight: 'bold', color: isDailyLimitExceeded ? 'var(--neon-red)' : 'var(--neon-green)' }}>{dailyUsedPercent}%</span>
          </div>
          <div style={{ height: '5px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px', overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${dailyUsedPercent}%`,
              background: dailyUsedPercent >= 100 ? 'var(--neon-red)' : dailyUsedPercent >= 75 ? '#f59e0b' : 'var(--neon-green)',
              borderRadius: '10px',
              transition: 'width 0.5s ease, background 0.5s ease'
            }}></div>
          </div>
        </div>

        {/* Daily Limit Exceeded Alert */}
        {isDailyLimitExceeded && (
          <div style={{
            margin: '8px 0',
            padding: '10px 14px',
            background: 'rgba(239,68,68,0.15)',
            border: '1px solid var(--neon-red)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            animation: 'pulse 1.5s ease-in-out infinite'
          }}>
            <span style={{ fontSize: '20px' }}>🚨</span>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--neon-red)' }}>DAILY LIMIT EXCEEDED!</div>
              <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Spent ₹{spentToday.toLocaleString()} of ₹{initialSafeDailySpend.toLocaleString()} limit today</div>
            </div>
          </div>
        )}

        {/* Monthly Danger Warning Banner */}
        {isDanger && (
          <div className="warning-banner glass-panel-red danger-bounce">
            <div className="warning-icon">⚠️</div>
            <div className="warning-text-container">
              <span className="warning-text-top">At this rate, you will be</span>
              <span className="warning-text-bottom">BROKE in {Math.max(1, daysLeft)} DAYS</span>
            </div>
            <div className="warning-date-badge">
              22 30/6!
            </div>
          </div>
        )}

        {/* Goal Early Warning Implementation (Point 11) */}
        {goalWarnings && goalWarnings.some(w => w.isSlow) && (
          <div className="goal-warning-strip glass-panel-purple fade-in" onClick={() => setActiveScreen('Goal')} style={{cursor: 'pointer', marginTop: '10px'}}>
             <span style={{fontSize: '1.2rem'}}>🎯</span>
             <div style={{flex: 1}}>
                <div style={{fontSize: '11px', fontWeight: 'bold', color: 'var(--neon-purple)'}}>GOAL PROGRESS WARNING</div>
                <div style={{fontSize: '10px', color: 'var(--text-secondary)'}}>
                  {(goalWarnings.find(w => w.isSlow) || {}).message}
                </div>
             </div>
             <span style={{fontSize: '0.8rem'}}>➔</span>
          </div>
        )}
      </div>

      {/* Dynamic Floating Expenses overlay (Reference UI left-aligned floating cards) */}
      <div className="floating-expenses-container">
        {todayExpenses.length > 0 && todayExpenses.map(ex => (
          <div key={ex.id} className="floating-expense-card glass-panel">
            <div className="floating-ex-header">
              <div className="floating-ex-icon">
                {ex.category === 'Food' ? '🍔' : ex.category === 'Transport' ? '⛽' : ex.category === 'Shopping' ? '🛍️' : '📝'}
              </div>
              <span className="floating-ex-cat" style={{fontWeight: 700}}>{ex.category}</span>
            </div>
            {ex.photo && (
              <div className="floating-ex-imgbox">
                <img src={ex.photo} className="floating-ex-image" alt="Receipt"/>
              </div>
            )}
            <div className="floating-ex-bottom">
              <span style={{fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)'}}>₹{ex.amount}</span>
              <span style={{fontSize: '12px', color: 'var(--text-secondary)', marginLeft: '4px'}}> {ex.category}</span>
            </div>
            <div className="floating-ex-near">
              <span style={{fontSize: '10px', color: 'var(--neon-green)'}}>✔️ Logged manually</span>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Dashboard Stats Block */}
      <div className="bottom-dashboard-stats glass-panel">
        <div className="stat-block">
          <span className="stat-label">Balance</span>
          <span className="stat-value">₹{balance.toLocaleString()}</span>
          <span className="stat-sub"><span style={{color: 'var(--neon-green)'}}>✔️</span> {balance.toLocaleString()}</span>
        </div>
        <div className="stat-block">
          <span className="stat-label">Spent Today</span>
          <span className="stat-value">₹{spentToday.toLocaleString()}</span>
          <span className="stat-sub"><span style={{color: 'var(--neon-red)'}}>🚀</span> {spentToday.toLocaleString()}</span>
        </div>
        <div className="stat-block">
          <span className="stat-label">Warnings</span>
          <span className="stat-value">{daysLeft} Days</span>
          <div className="stat-bars">
            {/* Visual bars mockup */}
            <div className="mini-bar green"></div>
            <div className="mini-bar green"></div>
            <div className="mini-bar green"></div>
            <div className="mini-bar red"></div>
            <div className="mini-bar red"></div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default HomeDashboard;
