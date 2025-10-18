import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Calendar, Crown, Flask, Gear, House, Question, Target, User, Users, Wallet } from 'phosphor-react';
import { PremiumTrophyIcon } from '../ui';

const TabletNavigation: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);

  const navigationItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      path: '/dashboard',
      icon: (isActive: boolean) => (
        <House className="w-6 h-6" size={24} weight={isActive ? "fill" : "regular" as any} />
      )
    },
    {
      id: 'challenges',
      label: 'Challenges',
      path: '/challenges',
      icon: (isActive: boolean) => (
        <Target className="w-6 h-6" size={24} weight={isActive ? "fill" : "regular" as any} />
      ),
      badge: 3
    },
    {
      id: 'bookings',
      label: 'Bookings',
      path: '/bookings',
      icon: (isActive: boolean) => (
        <Calendar className="w-6 h-6" size={24} weight={isActive ? "fill" : "regular" as any} />
      )
    },
    {
      id: 'tournaments',
      label: 'Tournaments',
      path: '/tournaments',
      icon: (isActive: boolean) => (
        <PremiumTrophyIcon size={24} className="w-6 h-6" variant="premium" />
      )
    },
    {
      id: 'crews',
      label: 'Crews',
      path: '/crews',
      icon: (isActive: boolean) => (
        <Users className="w-6 h-6" size={24} weight={isActive ? "fill" : "regular" as any} />
      )
    },
    {
      id: 'shotlab',
      label: 'ShotLab',
      path: '/shotlab',
      icon: (isActive: boolean) => (
        <Flask className="w-6 h-6" size={24} weight={isActive ? "fill" : "regular" as any} />
      )
    },
    {
      id: 'wallet',
      label: 'Wallet',
      path: '/wallet',
      icon: (isActive: boolean) => (
        <Wallet className="w-6 h-6" size={24} weight={isActive ? "fill" : "regular" as any} />
      )
    },
    {
      id: 'leaderboard',
      label: 'Leaderboard',
      path: '/leaderboard',
      icon: (isActive: boolean) => (
        <PremiumTrophyIcon size={24} className="w-6 h-6" variant="nigerian" />
      )
    },
    {
      id: 'profile',
      label: 'Profile',
      path: '/profile',
      icon: (isActive: boolean) => (
        <User className="w-6 h-6" size={24} weight={isActive ? "fill" : "regular" as any} />
      )
    },
    {
      id: 'support',
      label: 'Support',
      path: '/support',
      icon: (isActive: boolean) => (
        <Question className="w-6 h-6" size={24} weight={isActive ? "fill" : "regular" as any} />
      )
    }
  ];

  // Console navigation items based on user role
  const getConsoleItems = () => {
    const consoleItems = [];
    
    if (user?.role === 'admin') {
      consoleItems.push(
        {
          id: 'admin',
          label: 'Admin Console',
          path: '/admin',
          icon: (isActive: boolean) => (
            <Crown className="w-6 h-6" size={24} weight={isActive ? "fill" : "regular" as any} />
          ),
          badge: '👑'
        },
        {
          id: 'agent',
          label: 'Agent Dashboard',
          path: '/agent',
          icon: (isActive: boolean) => (
            <Target className="w-6 h-6" size={24} weight={isActive ? "fill" : "regular" as any} />
          ),
          badge: '🎯'
        },
        {
          id: 'attendant',
          label: 'Attendant Console',
          path: '/attendant',
          icon: (isActive: boolean) => (
            <Gear className="w-6 h-6" size={24} weight={isActive ? "fill" : "regular" as any} />
          ),
          badge: '🎱'
        }
      );
    } else if (user?.role === 'agent') {
      consoleItems.push({
        id: 'agent',
        label: 'Agent Dashboard',
        path: '/agent',
        icon: (isActive: boolean) => (
          <Target className="w-6 h-6" size={24} weight={isActive ? "fill" : "regular" as any} />
        ),
        badge: '🎯'
      });
    } else if (user?.role === 'attendant') {
      consoleItems.push({
        id: 'attendant',
        label: 'Attendant Console',
        path: '/attendant',
        icon: (isActive: boolean) => (
          <Gear className="w-6 h-6" size={24} weight={isActive ? "fill" : "regular" as any} />
        ),
        badge: '🎱'
      });
    }
    
    return consoleItems;
  };

  // Combine regular navigation with console items
  const allNavigationItems = [...navigationItems, ...getConsoleItems()];

  const handleNavigation = (path: string) => {
    navigate(path);
  };

  return (
    <div className={`fixed left-0 top-0 h-full bg-oneshot-card border-r border-oneshot-primary/20 z-40 transition-all duration-300 ${
      isExpanded ? 'w-64' : 'w-20'
    }`}>
      {/* Logo Section */}
      <div className="p-4 border-b border-oneshot-primary/20">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-oneshot-primary to-green-400 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="w-6 h-6 text-oneshot-bg" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
          {isExpanded && (
            <span className="text-lg font-headline font-bold bg-gradient-to-r from-oneshot-primary to-green-400 bg-clip-text text-transparent">
              ONESHOT
            </span>
          )}
        </div>
        {/* Toggle Button for Touch Devices */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="absolute top-4 right-4 p-1 rounded-lg bg-oneshot-primary/10 text-oneshot-primary hover:bg-oneshot-primary/20 transition-colors"
          aria-label="Toggle navigation"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>
          </svg>
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 p-4 space-y-2">
        {/* Regular Navigation Items */}
        {navigationItems.map((item) => {
          const isActive = location.pathname === item.path;
          
          return (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.path)}
              className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg transition-all duration-300 group relative ${
                isActive 
                  ? 'text-oneshot-primary bg-oneshot-primary/10 shadow-glow' 
                  : 'text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-primary/5'
              }`}
              onMouseEnter={() => setIsExpanded(true)}
              onMouseLeave={() => setIsExpanded(false)}
              onTouchStart={() => setIsExpanded(true)}
            >
              <div className="relative flex-shrink-0">
                {item.icon(isActive)}
                {item.badge && item.badge > 0 && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-oneshot-danger text-white text-xs rounded-full flex items-center justify-center">
                    {item.badge > 99 ? '99+' : item.badge}
                  </div>
                )}
              </div>
              {isExpanded && (
                <span className="font-body font-medium text-sm whitespace-nowrap">{item.label}</span>
              )}
            </button>
          );
        })}

        {/* Console Navigation Items */}
        {getConsoleItems().length > 0 && (
          <>
            {isExpanded && (
              <div className="pt-4 border-t border-oneshot-primary/20">
                <div className="text-xs font-bold text-oneshot-text-muted uppercase tracking-wider mb-2">
                  Management
                </div>
              </div>
            )}
            {getConsoleItems().map((item) => {
              const isActive = location.pathname === item.path;
              const isConsoleItem = true;
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.path)}
                  className={`w-full flex items-center space-x-3 px-3 py-3 rounded-lg transition-all duration-300 group relative ${
                    isActive 
                      ? 'text-oneshot-primary bg-oneshot-primary/10 shadow-glow border border-oneshot-primary/30' 
                      : 'text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-primary/5 border border-transparent'
                  }`}
                  onMouseEnter={() => setIsExpanded(true)}
                  onMouseLeave={() => setIsExpanded(false)}
                >
                  <div className="relative flex-shrink-0">
                    {item.icon(isActive)}
                    {item.badge && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-oneshot-accent text-oneshot-bg text-xs rounded-full flex items-center justify-center text-xs">
                        {item.badge}
                      </div>
                    )}
                  </div>
                  {isExpanded && (
                    <span className="font-body font-medium text-sm whitespace-nowrap">{item.label}</span>
                  )}
                </button>
              );
            })}
          </>
        )}
      </nav>

      {/* User Profile Section */}
      <div className="p-4 border-t border-oneshot-primary/20">
        <div 
          className="flex items-center space-x-3 p-3 rounded-lg hover:bg-oneshot-primary/5 transition-all duration-300 cursor-pointer group"
          onMouseEnter={() => setIsExpanded(true)}
          onMouseLeave={() => setIsExpanded(false)}
        >
          <div className="w-8 h-8 bg-gradient-to-br from-oneshot-primary to-green-400 rounded-full flex items-center justify-center text-oneshot-bg font-bold text-sm flex-shrink-0">
            {user?.nickname?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          {isExpanded && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-body font-medium text-oneshot-text truncate">
                {user?.nickname || 'User'}
              </p>
              <p className="text-xs text-oneshot-text-muted truncate">
                {user?.role?.toUpperCase() || 'USER'} • Level 15 • 2,450 XP
              </p>
            </div>
          )}
        </div>
        
        {/* Quick Console Access */}
        {getConsoleItems().length > 0 && isExpanded && (
          <div className="mt-2 space-y-1">
            {getConsoleItems().map((item) => (
              <button
                key={`quick-${item.id}`}
                onClick={() => handleNavigation(item.path)}
                className="w-full flex items-center space-x-2 px-2 py-1 rounded text-xs font-medium text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-primary/5 transition-colors"
              >
                <span>{item.badge}</span>
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TabletNavigation;
