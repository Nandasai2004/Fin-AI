import React, { useState, useContext } from 'react';
import GlassCard from '../components/GlassCard';
import { AppContext } from '../AppContext';
import './AuthScreens.css';
import './Toast.css';

const SignupScreen = ({ onNavigateLogin }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+91');
  const [gender, setGender] = useState('male'); // 'male' or 'female' or 'other'
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [toastMsg, setToastMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useContext(AppContext);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!fullName.trim() || !email.trim() || !phone.trim() || !password || !confirmPassword) {
      setToastMsg('Please fill in all fields.');
      setTimeout(() => setToastMsg(''), 3000);
      return;
    }

    if (password.length < 8) {
      setToastMsg('Password must be at least 8 characters long.');
      setTimeout(() => setToastMsg(''), 3000);
      return;
    }

    if (password !== confirmPassword) {
      setToastMsg('Passwords do not match!');
      setTimeout(() => setToastMsg(''), 3000);
      return;
    }

    setLoading(true);

    setTimeout(async () => {
      const res = register(fullName, email, password, phone, gender);
      
      if (res.success) {
        // Send data to Google Sheets
        try {
          // The actual Google Apps Script Web App URL provided by the user
          const GOOGLE_APP_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyxCRnl_92qrZbNP9acjJCkKCl2CuabTNdPVpPvsDLBqrIV9i4dyVYzKHcG3i6UIqDuGQ/exec';
          
          const payload = {
            Name: fullName,
            Email: email,
            Phone: phone,
            Gender: gender,
            Timestamp: new Date().toISOString()
          };

          if (GOOGLE_APP_SCRIPT_URL !== 'YOUR_GOOGLE_SCRIPT_WEBHOOK_URL_HERE') {
            await fetch(GOOGLE_APP_SCRIPT_URL, {
              method: 'POST',
              mode: 'no-cors',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(payload)
            });
          } else {
             console.log("Mocking Google Sheets save since webhook URL is missing. Payload: ", payload)
          }

          setToastMsg('Account created & User Data Exported!');
        } catch (error) {
          console.error("Error exporting to Google Sheets:", error);
          setToastMsg('Account created, but export failed.');
        }

        setLoading(false);
        setTimeout(() => {
          setToastMsg('');
          onNavigateLogin();
        }, 1500);
      } else {
        setLoading(false);
        setToastMsg(res.message || 'Error creating account');
        setTimeout(() => setToastMsg(''), 3000);
      }
    }, 800);
  };

  return (
    <div className="screen fade-in auth-screen" style={{position: 'relative', overflowY: 'auto', paddingBottom: '40px', display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: '100vh'}}>
      {toastMsg && (
        <div className="toast-message fade-in" style={{ zIndex: 100 }}>
          {toastMsg}
        </div>
      )}
      
      <div className="auth-header">
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Join the next generation of finance</p>
      </div>

      <GlassCard align="center">
        <form onSubmit={handleSubmit} className="auth-form">
          <div style={{ textAlign: 'left' }}>
            <label className="auth-label">Full Name</label>
            <div className="auth-input-wrapper">
              <input 
                type="text" 
                className="auth-input" 
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div style={{ textAlign: 'left' }}>
            <label className="auth-label">Email Address</label>
            <div className="auth-input-wrapper">
              <input 
                type="email" 
                className="auth-input" 
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div style={{ textAlign: 'left' }}>
            <label className="auth-label">Phone Number</label>
            <div className="auth-input-wrapper">
              <input 
                type="tel" 
                className="auth-input" 
                placeholder="+91 0000000000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div style={{ textAlign: 'left' }}>
            <label className="auth-label">Gender</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              {['male', 'female', 'other'].map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  style={{
                    flex: 1, padding: '10px', borderRadius: '12px', border: '1px solid',
                    borderColor: gender === g ? 'var(--neon-blue)' : 'var(--glass-border)',
                    background: gender === g ? 'rgba(0, 229, 255, 0.1)' : 'rgba(0,0,0,0.4)',
                    color: gender === g ? '#fff' : 'var(--text-secondary)',
                    fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.3s ease',
                    textTransform: 'capitalize', fontSize: '14px'
                  }}
                  disabled={loading}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div style={{ textAlign: 'left' }}>
            <label className="auth-label">Password</label>
            <div className="auth-input-wrapper">
              <input 
                type={showPassword ? "text" : "password"} 
                className="auth-input" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
              <button 
                type="button" 
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <div style={{ textAlign: 'left' }}>
            <label className="auth-label">Confirm Password</label>
            <div className="auth-input-wrapper">
              <input 
                type={showConfirmPassword ? "text" : "password"} 
                className={`auth-input ${password && confirmPassword && password !== confirmPassword ? 'error' : ''}`} 
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                required
              />
              <button 
                type="button" 
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                tabIndex="-1"
              >
                {showConfirmPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-button" disabled={loading} style={{marginTop: '16px'}}>
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-switch-text">
          Already have an account? 
          <button type="button" className="auth-switch-link" onClick={onNavigateLogin}>
            Login
          </button>
        </div>
      </GlassCard>
    </div>
  );
};

export default SignupScreen;
