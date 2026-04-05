import React, { useContext, useState, useMemo, useEffect } from 'react';
import { AppContext } from '../AppContext';
import './GoalScreen.css';

// --- THEORY-BASED CONFIGURATION ---
const GOAL_SYSTEM = {
  Home: {
    icon: '🏠',
    variants: [
      { name: '1BHK Flat', amount: 2500000 },
      { name: '2BHK Apartment', amount: 5500000 },
      { name: 'Luxury Villa', amount: 15000000 },
      { name: 'Custom Home', amount: '' }
    ],
    levels: [
      { p: 15, label: 'L1: Foundation Laid' },
      { p: 40, label: 'L2: Walls Rising' },
      { p: 65, label: 'L3: Roof Completed' },
      { p: 85, label: 'L4: Keys Ready' },
      { p: 100, label: 'L5: Move-In Day' }
    ]
  },
  Car: {
    icon: '🚗',
    variants: [
      { name: 'Hatchback', amount: 800000 },
      { name: 'SUV / MPV', amount: 2200000 },
      { name: 'Luxury Sedan', amount: 7500000 },
      { name: 'Custom Car', amount: '' }
    ],
    levels: [
      { p: 20, label: 'L1: Model Selected' },
      { p: 50, label: 'L2: Booking Done' },
      { p: 80, label: 'L3: Loan Approved' },
      { p: 100, label: 'L4: Showroom Delivery' }
    ]
  },
  Bike: {
    icon: '🏍️',
    variants: [
      { name: 'Commuter', amount: 120000 },
      { name: 'Sports Bike', amount: 450000 },
      { name: 'Cruiser', amount: 1800000 },
      { name: 'Custom Bike', amount: '' }
    ],
    levels: [
      { p: 25, label: 'L1: Research' },
      { p: 50, label: 'L2: Down-payment' },
      { p: 75, label: 'L3: Test Ride' },
      { p: 100, label: 'L4: Ride Home' }
    ]
  },
  Land: {
    icon: '🌍',
    variants: [
      { name: 'Residential Plot', amount: 1500000 },
      { name: 'Farm Land', amount: 6000000 },
      { name: 'Commercial Square', amount: 25000000 },
      { name: 'Custom Land', amount: '' }
    ],
    levels: [
      { p: 30, label: 'L1: Location Survey' },
      { p: 60, label: 'L2: Token Amount' },
      { p: 100, label: 'L3: Registration' }
    ]
  },
  Gold: {
    icon: '🪙',
    variants: [
      { name: 'Gold Coins', amount: 150000 },
      { name: 'Jewellery Set', amount: 600000 },
      { name: 'Bullion / Bars', amount: 3000000 }
    ],
    levels: [
      { p: 33, label: 'L1: Price Locked' },
      { p: 66, label: 'L2: Metal Reserved' },
      { p: 100, label: 'L3: In Safe Locker' }
    ]
  },
  Education: {
    icon: '🎓',
    variants: [
      { name: 'Short Course', amount: 150000 },
      { name: 'Bachelors Degree', amount: 1500000 },
      { name: 'Masters / MBA', amount: 3500000 }
    ],
    levels: [
      { p: 20, label: 'L1: Applied' },
      { p: 60, label: 'L2: Fee Secured' },
      { p: 100, label: 'L3: Graduation' }
    ]
  }
};
const CATEGORIES = Object.keys(GOAL_SYSTEM);

// --- VISUAL COMPONENTS ---
const DestinationView = ({ category, percent }) => {
  const scale = 0.8 + (0.4 * (percent / 100));
  const glow = percent >= 100 ? '0 0 20px #00e5ff' : 'none';
  const opacity = percent >= 100 ? 1 : 0.6;
  
  return (
    <div className="destination-view" style={{ transform: `scale(${scale})`, opacity, filter: percent >= 100 ? 'drop-shadow(0 0 10px #00e5ff)' : 'none' }}>
      <span className="dest-emoji">{GOAL_SYSTEM[category]?.icon || '✨'}</span>
    </div>
  );
};

// --- CORE LOGIC ---
const calculateGoalMetrics = (goal) => {
  const saved = goal.savedAmount || 0;
  const target = goal.targetAmount || 1;
  const now = new Date();
  const created = goal.createdAt ? new Date(goal.createdAt) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const deadline = goal.deadline ? new Date(goal.deadline) : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
  
  const totalMonths = Math.max(1, (deadline - created) / (1000 * 60 * 60 * 24 * 30));
  const elapsedMonths = Math.max(0, (now - created) / (1000 * 60 * 60 * 24 * 30));
  const remainingMonths = Math.max(0, (deadline - now) / (1000 * 60 * 60 * 24 * 30));
  
  const expectedAtNow = (target / totalMonths) * elapsedMonths;
  const delayAmount = expectedAtNow - saved;
  const reqMonthly = remainingMonths <= 0 ? 0 : (Math.max(0, target - saved) / remainingMonths);

  let statusText = '🟢 On Track';
  let statusClass = 'status-good';
  if (delayAmount > target * 0.15) {
     statusText = '🔴 High Risk'; statusClass = 'status-bad';
  } else if (delayAmount > 0) {
     statusText = '🟡 Slight Delay'; statusClass = 'status-warn';
  }

  return { statusText, statusClass, delayAmount, reqMonthly, remainingMonths: Math.ceil(remainingMonths) };
};

const GoalItemCard = ({ goal, deleteGoal, addSavingsToGoal }) => {
  const [simAmt, setSimAmt] = useState(0);
  const total = goal.savedAmount + simAmt;
  const target = goal.targetAmount;
  const progressPercent = Math.min(100, (total / target) * 100);
  const realPercent = Math.min(100, (goal.savedAmount / target) * 100);
  const isFinished = realPercent >= 100;

  const [celebrating, setCelebrating] = useState(false);
  const prevFinished = React.useRef(isFinished);

  useEffect(() => {
    if (isFinished && !prevFinished.current) setCelebrating(true);
    prevFinished.current = isFinished;
  }, [isFinished]);

  const metrics = calculateGoalMetrics(goal);
  const theme = GOAL_SYSTEM[goal.category] || GOAL_SYSTEM.Other;
  
  let currentLevel = theme.levels[0].label;
  theme.levels.forEach(l => { if (progressPercent >= l.p) currentLevel = l.label; });

  return (
    <div className="goal-item-card fade-in">
      {celebrating && (
        <div className="goal-celeb-overlay" onClick={() => setCelebrating(false)}>
          <div className="confetti-container">
            {Array.from({length: 30}).map((_, i) => <div key={i} className="confetti-piece"></div>)}
          </div>
          <div className="celeb-content">
            <h1>🎉 Goal Achieved! 🎉</h1>
            <p>Your dream {goal.name} is now a reality!</p>
            <button className="celeb-close-btn">Excellent!</button>
          </div>
        </div>
      )}

      <div className="goal-card-top">
        <div className="goal-header-text">
          <h3 className="goal-name-label">{goal.name}</h3>
          <div className="goal-tags">
            <span className="goal-cat-tag">{theme.icon} {goal.category}</span>
            {goal.variant && <span className="goal-variant-tag">{goal.variant}</span>}
            {!isFinished && <span className={`goal-status-tag ${metrics.statusClass}`}>{metrics.statusText}</span>}
          </div>
        </div>
        <button className="goal-card-del" title="Delete Goal" onClick={() => deleteGoal(goal.id)}>✕</button>
      </div>

      <div className="current-level-badge">Current Milestone: <span>{currentLevel}</span></div>

      <div className="visual-path-container">
          <div className="path-start">📍</div>
          <div className="path-track">
             <div className="track-rail"></div>
             <div className="track-sim-fill" style={{ width: `${progressPercent}%` }}></div>
             <div className="track-real-fill" style={{ width: `${realPercent}%` }}></div>
             
             {theme.levels.map((lvl, index) => (
                <div key={index} className={`track-milestone ${progressPercent >= lvl.p ? 'active':''}`} style={{ left: `${lvl.p}%` }}>
                   <span className="milestone-name">{lvl.label}</span>
                </div>
             ))}

             <div className={`track-avatar ${simAmt > 0 ? 'moving' : ''}`} style={{ left: `${progressPercent}%` }}>
                🏃‍♂️
             </div>
          </div>
          <DestinationView category={goal.category} percent={progressPercent} />
      </div>

      <div className="goal-time-rows">
        <div className="time-row">
          <span className="row-label">Time Remaining</span>
          <span className="row-value">{metrics.remainingMonths > 0 ? `${metrics.remainingMonths} Months` : 'Target Date Passed'}</span>
        </div>
        {!isFinished && (
          <div className="time-row align-right">
            <span className="row-label">Monthly Goal</span>
            <span className="row-value">₹{Math.round(metrics.reqMonthly).toLocaleString()}</span>
          </div>
        )}
      </div>

      <div className="goal-monetary-stats">
        <div className="stat-box">
          <span className="box-label">Total Saved {simAmt > 0 && <small>(Simulated)</small>}</span>
          <span className={`box-value ${simAmt > 0 ? 'sim-color' : 'real-color'}`}>₹{total.toLocaleString()} <i>({progressPercent.toFixed(1)}%)</i></span>
        </div>
        <div className="stat-box align-right">
          <span className="box-label">Target Amount</span>
          <span className="box-value">₹{goal.targetAmount.toLocaleString()}</span>
        </div>
      </div>

      {!isFinished && (
        <div className="goal-interact-panel">
          <div className="panel-header">
            <span>Manual Savings Adjustment</span>
            {simAmt > 0 && <span className="sim-indicator">+ ₹{simAmt.toLocaleString()}</span>}
          </div>
          <input 
            type="range" className="panel-slider" 
            min="0" max={target - goal.savedAmount} step={target > 1000000 ? 50000 : 5000}
            value={simAmt} onChange={(e) => setSimAmt(Number(e.target.value))} 
          />
          <div className="panel-quick-btns">
            {[10000, 50000, 100000, 500000, 1000000].map(val => (
              <button key={val} className="quick-add-btn" onClick={() => setSimAmt(prev => prev + val)}>
                +{val >= 100000 ? (val/100000)+'L' : (val/1000)+'K'}
              </button>
            ))}
          </div>
          <button 
            className="lock-sim-btn" 
            disabled={simAmt === 0}
            onClick={() => { addSavingsToGoal(goal.id, simAmt); setSimAmt(0); }}
            style={{ opacity: simAmt === 0 ? 0.5 : 1, cursor: simAmt === 0 ? 'not-allowed' : 'pointer' }}
          >
            {simAmt > 0 ? 'COMMIT & SAVE PROGRESS' : 'SAVED'}
          </button>
        </div>
      )}
    </div>
  );
};

const GoalScreen = () => {
  const { goals, addGoal, deleteGoal, addSavingsToGoal } = useContext(AppContext);
  const [modalOpen, setModalOpen] = useState(false);

  // Form
  const [gName, setGName] = useState('');
  const [gCat, setGCat] = useState(CATEGORIES[0]);
  const [gVar, setGVar] = useState(GOAL_SYSTEM[CATEGORIES[0]].variants[0].name);
  const [gTarget, setGTarget] = useState(GOAL_SYSTEM[CATEGORIES[0]].variants[0].amount.toString());
  const [gDeadline, setGDeadline] = useState(new Date(Date.now() + 365*24*60*60*1000*2).toISOString().split('T')[0]);

  const onCatPick = (c) => {
    setGCat(c);
    const first = GOAL_SYSTEM[c].variants[0];
    setGVar(first.name);
    setGTarget(first.amount.toString());
  };

  const onVarPick = (v) => {
    setGVar(v.name);
    if (v.amount) setGTarget(v.amount.toString());
  };

  const handleCreate = () => {
    if (!gTarget) return;
    const finalName = gName || gVar || gCat;
    addGoal({
      id: Date.now().toString(),
      name: finalName,
      category: gCat,
      variant: gVar && !gVar.includes('Custom') ? gVar : null,
      targetAmount: Number(gTarget),
      savedAmount: 0,
      createdAt: new Date().toISOString(),
      deadline: new Date(gDeadline).toISOString()
    });
    setModalOpen(false);
    setGName('');
  };

  return (
    <div className="screen goal-screen-root fade-in">
      <header className="screen-header">
        <h1>Dream Goal Tracker</h1>
      </header>

      <div className="goal-scroller">
        {goals.length === 0 ? (
          <div className="empty-journey-placeholder">
             <div className="placeholder-icon">🚀</div>
             <h3>No Journey Underway</h3>
             <p>Use the + button to launch your first financial goal tracker.</p>
          </div>
        ) : (
          goals.map(g => <GoalItemCard key={g.id} goal={g} deleteGoal={deleteGoal} addSavingsToGoal={addSavingsToGoal} />)
        )}
      </div>

      <button className="goal-fab-main" onClick={() => setModalOpen(true)}>+</button>

      {modalOpen && (
        <div className="goal-creation-overlay" onClick={() => setModalOpen(false)}>
          <div className="goal-creation-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header-row">
              <h2>Launch New Journey</h2>
              <button className="modal-close-x" onClick={() => setModalOpen(false)}>✕</button>
            </div>

            <div className="modal-form-body">

              <div className="form-item">
                <label>Core Category</label>
                <div className="pills-scroll">
                  {CATEGORIES.map(c => <button key={c} className={`theory-pill ${gCat === c ? 'active':''}`} onClick={() => onCatPick(c)}>{c}</button>)}
                </div>
              </div>

              <div className="form-item">
                <label>Select Variant (Auto-Target)</label>
                <div className="pills-scroll-vars">
                  {GOAL_SYSTEM[gCat].variants.map(v => <button key={v.name} className={`theory-pill-v ${gVar === v.name ? 'active':''}`} onClick={() => onVarPick(v)}>{v.name}</button>)}
                </div>
              </div>

              <div className="form-item">
                <label>Target Funding (₹)</label>
                <input type="number" className="theory-input" value={gTarget} onChange={e => setGTarget(e.target.value)} disabled={gVar.includes('Custom')} />
              </div>

              <div className="form-item">
                <label>Completion Deadline</label>
                <input type="date" className="theory-input" value={gDeadline} onChange={e => setGDeadline(e.target.value)} />
              </div>

              <button className="launch-journey-final-btn" onClick={handleCreate}>Start Journey Now</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoalScreen;
