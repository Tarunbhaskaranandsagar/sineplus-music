import React from 'react';
import { Home, Search, Flame, Library } from 'lucide-react';

export const Navigation = ({ activeTab, setActiveTab, offlineCount = 0, highlyHeardCount = 0 }) => {
  const tabs = [
    { id: 'soundtracks', label: 'Home', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'highly-heard', label: 'Top Hits', icon: Flame, badge: highlyHeardCount },
    { id: 'offline', label: 'Your Library', icon: Library, badge: offlineCount },
  ];

  return (
    <nav className="fixed-bottom-nav">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`nav-tab-btn ${isActive ? 'active' : ''}`}
          >
            <div style={{ position: 'relative' }}>
              <Icon style={{ width: 20, height: 20 }} />
              {tab.badge > 0 && (
                <span style={{
                  position: 'absolute',
                  top: -6,
                  right: -8,
                  backgroundColor: '#1db954',
                  color: '#000',
                  fontSize: 9,
                  fontWeight: 900,
                  padding: '1px 4px',
                  borderRadius: 10,
                  textAlign: 'center'
                }}>
                  {tab.badge}
                </span>
              )}
            </div>
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
