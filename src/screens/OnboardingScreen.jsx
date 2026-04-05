import React, { useContext } from 'react';
import SurvivalRing from '../components/SurvivalRing';
import { AppContext } from '../AppContext';
import './OnboardingScreen.css';

const OnboardingScreen = ({ onNext }) => {
  const { survivalScore, balance, initialSafeDailySpend, userName, userGender } = useContext(AppContext);

  const avatarSrc = userGender === 'female' ? '/avatar_female.png' : '/avatar_male.png';
  const daysLeft = Math.max(0, Math.round(balance / Math.max(1, initialSafeDailySpend)));

  const statusColor = survivalScore >= 60
    ? 'var(--neon-green)'
    : survivalScore >= 40
    ? '#f59e0b'
    : 'var(--neon-red)';

  const statusText = survivalScore >= 60
    ? 'Great shape! 🎉'
    : survivalScore >= 40
    ? 'Watch your spending ⚠️'
    : 'Danger zone! 🚨';

  return (
    <div className="onboarding-fullscreen">

      {/* Welcome header */}
      <div className="onboarding-top">
        <p className="onboarding-hi">Welcome back</p>
        <h1 className="onboarding-name">{userName || 'Traveler'}</h1>
        <p className="onboarding-status" style={{ color: statusColor }}>
          {statusText}
        </p>
      </div>

      {/* Avatar inside Survival Ring */}
      <div className="onboarding-ring-wrapper">
        <SurvivalRing
          score={survivalScore}
          statusColor={statusColor}
          daysLeft={daysLeft}
        >
          <img
            src={avatarSrc}
            alt={`${userGender} avatar`}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: '50%',
              backgroundColor: '#000'
            }}
          />
        </SurvivalRing>
      </div>

      {/* Start button */}
      <div className="onboarding-bottom">
        <button onClick={onNext} className="onboarding-start-btn">
          Start Journey 🚀
        </button>
      </div>
    </div>
  );
};

export default OnboardingScreen;
