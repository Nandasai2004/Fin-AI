import React, { useState, useContext } from 'react';
import GlassCard from '../components/GlassCard';
import { AppContext } from '../AppContext';
import './AuthScreens.css';
import './Toast.css';

const LoginScreen = ({ onNavigateSignup }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AppContext);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!email.trim() || !password.trim()) {
      setToastMsg('Please enter both email and password.');
      setTimeout(() => setToastMsg(''), 3000);
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      const res = login(email, password);
      if (!res.success) {
        setToastMsg(res.message || 'Invalid credentials');
        setTimeout(() => setToastMsg(''), 3000);
      }
    }, 800); // Simulate network delay
  };

  return (
    <div className="screen fade-in auth-screen" style={{position: 'relative', overflowY: 'auto', paddingBottom: '40px', display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100vh'}}>
      {toastMsg && (
        <div className="toast-message fade-in" style={{ zIndex: 100 }}>
          {toastMsg}
        </div>
      )}
      
      <div className="auth-header">
        <h1 className="auth-title">Welcome Back</h1>
        <p className="auth-subtitle">Access your financial dashboard</p>
      </div>

      <GlassCard align="center">
        <form onSubmit={handleSubmit} className="auth-form">
          <div style={{ textAlign: 'left' }}>
            <label className="auth-label">Email / Username</label>
            <div className="auth-input-wrapper">
              <input 
                type="text" 
                className="auth-input" 
                placeholder="Email or Username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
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
            <div style={{ textAlign: 'right', marginTop: '6px' }}>
              <button type="button" className="auth-action-link" onClick={() => {
                setToastMsg('Password reset link sent to email!');
                setTimeout(() => setToastMsg(''), 3000);
              }}>
                Forgot Password?
              </button>
            </div>
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Authenticating...' : 'Login'}
          </button>
        </form>

        <div className="auth-switch-text">
          Don't have an account? 
          <button type="button" className="auth-switch-link" onClick={onNavigateSignup}>
            Create Account
          </button>
        </div>
      </GlassCard>
    </div>
  );
};

export default LoginScreen;
