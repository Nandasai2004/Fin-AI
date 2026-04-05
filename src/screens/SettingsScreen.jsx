import React, { useContext, useState } from 'react';
import GlassCard from '../components/GlassCard';
import { AppContext } from '../AppContext';
import './AuthScreens.css';

const SettingsScreen = ({ onBack }) => {
  const { 
    userName, setUserName, 
    userPhone, setUserPhone, 
    backupEmail, setBackupEmail,
    userGender, setUserGender,
    monthlySalary, setMonthlySalary,
    monthlyEMIs, setMonthlyEMIs,
    theme, setTheme,
    logout
  } = useContext(AppContext);

  const [localSalary, setLocalSalary] = useState(monthlySalary || '');
  const [localEMIs, setLocalEMIs] = useState(monthlyEMIs || '');
  const [saveStatus, setSaveStatus] = useState('');

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleSaveFinancials = () => {
    setMonthlySalary(Number(localSalary) || 0);
    setMonthlyEMIs(Number(localEMIs) || 0);
    setSaveStatus('Saved!');
    setTimeout(() => setSaveStatus(''), 2000);
  };

  return (
    <div className="screen fade-in" style={{ overflowY: 'auto', paddingBottom: '40px' }}>
      <div className="auth-header" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button onClick={onBack} style={{background: 'transparent', border: 'none', color: 'var(--text-primary)', fontSize: '20px', cursor: 'pointer', padding: '8px'}}>←</button>
        <h1 className="auth-title" style={{ flex: 1, margin: 0 }}>Settings</h1>
      </div>

      {/* Google Play-style Profile Circle */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '24px' }}>
        <div style={{
          width: '88px', height: '88px', borderRadius: '50%',
          overflow: 'hidden', border: '3px solid',
          borderColor: userGender === 'female' ? '#ec4899' : '#3b82f6',
          boxShadow: userGender === 'female' ? '0 0 20px rgba(236,72,153,0.4)' : '0 0 20px rgba(59,130,246,0.4)',
          background: 'rgba(0,0,0,0.3)'
        }}>
          <img
            src={userGender === 'female' ? '/avatar_female.png' : '/avatar_male.png'}
            alt="Profile Avatar"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
        <p style={{ marginTop: '8px', fontWeight: '600', color: 'var(--text-primary)' }}>{userName || 'User'}</p>
        <p style={{ fontSize: '12px', color: userGender === 'female' ? '#ec4899' : '#3b82f6', fontWeight: '500' }}>
          {userGender === 'female' ? '♀ Female' : '♂ Male'}
        </p>
      </div>

      <GlassCard title="Profile Details (Locked)">
        <div style={{ marginBottom: '16px' }}>
          <label className="auth-label">Name</label>
          <input type="text" className="auth-input" value={userName} readOnly style={{ opacity: 0.7, cursor: 'not-allowed', background: 'rgba(255,255,255,0.05)' }} />
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label className="auth-label">Mobile Number</label>
          <input type="tel" className="auth-input" value={userPhone} readOnly style={{ opacity: 0.7, cursor: 'not-allowed', background: 'rgba(255,255,255,0.05)' }} />
        </div>
        <div style={{ marginBottom: '16px' }}>
          <label className="auth-label">Email</label>
          <input type="email" className="auth-input" value={backupEmail} readOnly style={{ opacity: 0.7, cursor: 'not-allowed', background: 'rgba(255,255,255,0.05)' }} />
        </div>
      </GlassCard>

      <GlassCard title="Financial Setup">
        <div style={{ marginBottom: '16px' }}>
          <label className="auth-label">Monthly Salary (₹)</label>
          <input 
            type="number" 
            className="auth-input" 
            style={{ fontSize: '18px', fontWeight: 'bold' }}
            value={localSalary} 
            onChange={(e) => setLocalSalary(e.target.value)} 
            placeholder="e.g. 50000"
          />
        </div>
        <div>
          <label className="auth-label">Monthly EMIs & rent (₹)</label>
          <input 
            type="number" 
            className="auth-input" 
            style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--neon-red)' }}
            value={localEMIs} 
            onChange={(e) => setLocalEMIs(e.target.value)} 
            placeholder="e.g. 15000"
          />
        </div>
        <div style={{ marginTop: '16px', padding: '12px', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', textAlign: 'center' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>Your Starting Base Balance</span>
          <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--neon-green)', marginTop: '4px' }}>
            ₹{(Number(localSalary) - Number(localEMIs)).toLocaleString()}
          </div>
        </div>
        <button 
          onClick={handleSaveFinancials}
          className="btn-primary"
          style={{ width: '100%', marginTop: '16px', padding: '12px', background: saveStatus ? 'var(--neon-green)' : 'var(--neon-blue)', color: saveStatus ? '#000' : '#fff' }}
        >
          {saveStatus ? saveStatus : 'Save Financial Setup'}
        </button>
      </GlassCard>

      <GlassCard title="Preferences" align="center">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '10px 0' }}>
          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Theme Mode</span>
          <button 
            onClick={toggleTheme}
            style={{
              padding: '8px 16px',
              borderRadius: '20px',
              border: '1px solid var(--glass-border)',
              background: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
              color: 'var(--text-primary)',
              cursor: 'pointer'
            }}
          >
            {theme === 'dark' ? '🌙 Dark' : '☀️ Light'}
          </button>
        </div>
      </GlassCard>

      <div style={{ marginTop: '20px', marginBottom: '20px' }}>
        <button 
          className="btn-primary" 
          onClick={logout} 
          style={{ width: '100%', background: 'var(--neon-red)', boxShadow: '0 4px 15px var(--glow-red)' }}
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default SettingsScreen;
