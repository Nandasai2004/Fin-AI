import React from 'react';
import './BottomNav.css';

const BottomNav = ({ activeScreen, setActiveScreen }) => {
  const leftScreens = ['Home', 'Analytics'];
  const rightScreens = ['Transactions', 'Goal'];
  
  return (
    <div className="bottom-nav">
      
      <div className="nav-side">
        {leftScreens.map(screen => (
          <button 
            key={screen}
            className={`nav-btn ${activeScreen === screen || (screen === 'Home' && ['Safe Mode', 'Danger', 'Recovery'].includes(activeScreen)) ? 'active' : ''}`}
            onClick={() => setActiveScreen(screen)}
          >
            {screen}
          </button>
        ))}
      </div>

      <div className="fab-container">
        <button className="fab-btn" onClick={() => setActiveScreen('AddExpense')}>
          <span className="fab-icon">+</span>
        </button>
      </div>

      <div className="nav-side">
        {rightScreens.map(screen => (
          <button 
            key={screen}
            className={`nav-btn ${activeScreen === screen ? 'active' : ''}`}
            onClick={() => setActiveScreen(screen)}
          >
            {screen}
          </button>
        ))}
      </div>
      
    </div>
  );
};

export default BottomNav;
