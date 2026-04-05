import React, { useState, useEffect } from 'react';
import './MobileFrame.css';

const MobileFrame = ({ children }) => {
  const [time, setTime] = useState(new Date());
  
  // Real device status states
  const [batteryLevel, setBatteryLevel] = useState(null);
  const [isCharging, setIsCharging] = useState(false);
  const [networkType, setNetworkType] = useState('online');

  // Clock
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Hardware APIs (Battery & Network)
  useEffect(() => {
    // 1. Battery Status
    if ('getBattery' in navigator) {
      navigator.getBattery().then(battery => {
        const updateBattery = () => {
          setBatteryLevel(Math.round(battery.level * 100));
          setIsCharging(battery.charging);
        };
        updateBattery(); // init
        battery.addEventListener('levelchange', updateBattery);
        battery.addEventListener('chargingchange', updateBattery);
      }).catch(() => {
        // Ignore failures (e.g., if unsupported context)
      });
    }

    // 2. Network Status
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    
    const updateNetwork = () => {
      if (!navigator.onLine) {
        setNetworkType('offline');
      } else {
        setNetworkType(connection ? connection.effectiveType : 'online');
      }
    };

    updateNetwork(); // init

    // Network Event Listeners
    window.addEventListener('online', updateNetwork);
    window.addEventListener('offline', updateNetwork);
    if (connection) {
      connection.addEventListener('change', updateNetwork);
    }

    return () => {
      window.removeEventListener('online', updateNetwork);
      window.removeEventListener('offline', updateNetwork);
      if (connection) connection.removeEventListener('change', updateNetwork);
    };
  }, []);

  const formatTime = (date) => {
    let hours = date.getHours();
    let minutes = date.getMinutes();
    hours = hours % 12 || 12; // 12-hour format
    minutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${hours}:${minutes}`;
  };

  const renderNetworkIcon = () => {
    if (networkType === 'offline') return <span title="Offline">📵</span>;
    if (networkType === '4g') return <span title="4G/LTE">📶</span>;
    if (networkType === '3g') return <span title="3G" style={{fontSize:'12px'}}>📶 3G</span>;
    if (networkType === '2g') return <span title="2G/Slow" style={{fontSize:'12px'}}>📶 E</span>;
    return <span title="Online">📶</span>; // Default Online/WiFi fallback
  };

  const renderBatteryIcon = () => {
    if (batteryLevel === null) return <span>🔋</span>; // Unsupported fallback
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', fontWeight: 'bold' }}>
        <span>{batteryLevel}%</span>
        <span style={{ fontSize: '14px' }}>
          {isCharging ? '⚡' : '🔋'}
        </span>
      </div>
    );
  };

  return (
    <div className="mobile-frame">
      <div className="status-bar">
        <span style={{ fontWeight: 'bold' }}>{formatTime(time)}</span>
        <div className="status-icons" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {renderNetworkIcon()}
          {renderBatteryIcon()}
        </div>
      </div>
      <div className="mobile-content">
        {children}
      </div>
      <div className="home-indicator"></div>
    </div>
  );
};

export default MobileFrame;
