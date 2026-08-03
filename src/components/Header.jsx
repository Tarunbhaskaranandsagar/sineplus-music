import React from 'react';
import { Wifi, WifiOff, Smartphone, Zap } from 'lucide-react';

export const Header = ({
  isOfflineSimulated,
  onToggleOfflineMode,
  onOpenInstallModal,
  isStandalone,
  currentServerInfo
}) => {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <header className="spotify-header">
      {/* Top Greeting Row */}
      <div className="header-top-row">
        <div className="header-left">
          <div className="user-avatar-badge">S</div>
          <h1 className="greeting-text">{getGreeting()}</h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {/* Offline Toggle */}
          <button
            onClick={onToggleOfflineMode}
            className={`badge-btn ${isOfflineSimulated ? '' : 'green'}`}
          >
            {isOfflineSimulated ? (
              <>
                <WifiOff style={{ width: 12, height: 12 }} />
                <span>Offline</span>
              </>
            ) : (
              <>
                <Wifi style={{ width: 12, height: 12 }} />
                <span>Online</span>
              </>
            )}
          </button>

          {/* Mobile Install App Button */}
          {!isStandalone && (
            <button onClick={onOpenInstallModal} className="badge-btn primary">
              <Smartphone style={{ width: 12, height: 12 }} />
              <span>Install</span>
            </button>
          )}
        </div>
      </div>

      {/* Fastest Server Speed Indicator */}
      {currentServerInfo && (
        <div className="server-speed-badge">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#1db954', fontWeight: 600 }}>
            <Zap style={{ width: 12, height: 12 }} /> Stream Server:
          </span>
          <span className="server-speed-pill">{currentServerInfo}</span>
        </div>
      )}
    </header>
  );
};
