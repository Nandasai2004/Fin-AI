import React, { useState, useContext, useEffect } from 'react';
import MobileFrame from './components/MobileFrame';
import BottomNav from './components/BottomNav';
import { AppProvider, AppContext } from './AppContext';

// Auth Screens
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';

// Main Screens
import OnboardingScreen from './screens/OnboardingScreen';
import SettingsScreen from './screens/SettingsScreen';
import HomeDashboard from './screens/HomeDashboard';
import JourneyScreen from './screens/JourneyScreen';
import AnalyticsScreen from './screens/AnalyticsScreen';
import GoalScreen from './screens/GoalScreen';
import AddExpenseScreen from './screens/AddExpenseScreen';

import './App.css';

const AppNavigator = () => {
  const { isAuthenticated, mode } = useContext(AppContext);
  const [activeScreen, setActiveScreen] = useState('Login');
  const [previousScreen, setPreviousScreen] = useState('Safe Mode');
  const [wasAuthenticated, setWasAuthenticated] = useState(isAuthenticated);

  useEffect(() => {
    if (isAuthenticated && !wasAuthenticated) {
      // Just logged in! Force the flow to Onboarding (Welcome Page)
      setActiveScreen('Onboarding');
    } else if (!isAuthenticated && wasAuthenticated) {
      // Just logged out! Reset to Login
      setActiveScreen('Login');
    }
    setWasAuthenticated(isAuthenticated);
  }, [isAuthenticated, wasAuthenticated]);

  // Settings are global and reachable
  useEffect(() => {
    if (isAuthenticated) {
      if (activeScreen !== 'Onboarding' && activeScreen !== 'AddExpense' && activeScreen !== 'Analytics' && activeScreen !== 'Transactions' && activeScreen !== 'Goal' && activeScreen !== 'Settings' && activeScreen !== 'Home' && activeScreen !== 'Login' && activeScreen !== 'Signup') {
        setActiveScreen('Home'); // Everything else collapses back to Home
      }
    }
  }, [isAuthenticated, mode, activeScreen]);

  const renderScreen = () => {
    if (!isAuthenticated) {
      if (activeScreen === 'Signup') return <SignupScreen onNavigateLogin={() => setActiveScreen('Login')} />;
      return <LoginScreen onNavigateSignup={() => setActiveScreen('Signup')} />;
    }

    if (activeScreen === 'Login' || activeScreen === 'Signup' || activeScreen === 'OTP') {
       return <OnboardingScreen onNext={() => setActiveScreen('Home')} />;
    }

    if (activeScreen === 'AddExpense') {
      return <AddExpenseScreen onBack={() => setActiveScreen(previousScreen)} />;
    }

    switch (activeScreen) {
      case 'Onboarding':
        return <OnboardingScreen onNext={() => setActiveScreen('Home')} />;
      case 'Home':
        return <HomeDashboard setActiveScreen={setActiveScreen} />;
      case 'Settings':
        return <SettingsScreen onBack={() => setActiveScreen('Home')} />;
      case 'Transactions':
        return <JourneyScreen />;
      case 'Analytics':
        return <AnalyticsScreen />;
      case 'Goal':
        return <GoalScreen />;
      default:
        return <HomeDashboard setActiveScreen={setActiveScreen} />;
    }
  };

  const handleNavClick = (screen) => {
    if (screen === 'AddExpense') {
      if (activeScreen !== 'AddExpense') {
        setPreviousScreen(activeScreen);
      }
      setActiveScreen('AddExpense');
    } else if (screen === 'Home') {
      setActiveScreen('Home');
    } else {
      setActiveScreen(screen);
    }
  };

  return (
    <MobileFrame>
      {renderScreen()}
      {isAuthenticated && 
       !['Onboarding', 'AddExpense', 'Settings', 'Login', 'Signup', 'OTP'].includes(activeScreen) && (
        <BottomNav activeScreen={activeScreen} setActiveScreen={handleNavClick} />
      )}
    </MobileFrame>
  );
};

function App() {
  return (
    <AppProvider>
      <div className="app-container">
        <AppNavigator />
      </div>
    </AppProvider>
  );
}

export default App;
