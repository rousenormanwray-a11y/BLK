import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigation } from '../../contexts/NavigationContext';
import { Calendar, Crown, Flask, Gear, House, List, Question, Target, User, Users, Wallet } from 'phosphor-react';
import { PremiumTrophyIcon } from '../ui';

interface DesktopSidebarProps {
  className?: string;
}

const DesktopSidebar: React.FC<DesktopSidebarProps> = ({ className = '' }) => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { getMainItems, getConsoleItems, navigateToItem } = useNavigation();

  const navigationItems = getMainItems();
  const consoleItems = getConsoleItems();

  const handleNavigation = (item: any) => {
    navigateToItem(item);
  };

  return (
    <div className={`w-64 bg-oneshot-card border-r border-oneshot-primary/20 flex flex-col h-full ${className}`}>
      {/* Logo Section */}
      <div className="p-8 border-b border-oneshot-primary/20">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gradient-to-br from-oneshot-primary to-green-400 rounded-lg flex items-center justify-center">
            <svg className="w-7 h-7 text-oneshot-bg" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
          <span className="text-xl font-headline font-bold bg-gradient-to-r from-oneshot-primary to-green-400 bg-clip-text text-transparent">
            ONESHOT
          </span>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 p-6 space-y-3">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <button
              key={item.id}
              onClick={() => handleNavigation(item)}
              className={`w-full flex items-center space-x-4 px-5 py-4 rounded-lg transition-all duration-300 group ${
                isActive 
                  ? 'text-oneshot-primary bg-oneshot-primary/10 shadow-glow' 
                  : 'text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-primary/5'
              }`}
              aria-label={item.label}
            >
              <div className="relative">
                <Icon className="w-5 h-5" size={20} weight={isActive ? "fill" : "regular"} />
                {item.badge && (typeof item.badge === 'number' ? item.badge > 0 : true) && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-oneshot-danger text-white text-xs rounded-full flex items-center justify-center">
                    {typeof item.badge === 'number' && item.badge > 99 ? '99+' : item.badge}
                  </div>
                )}
              </div>
              <span className="font-body font-medium text-sm">{item.label}</span>
            </button>
          );
        })}
        
        {/* Console Section */}
        {consoleItems.length > 0 && (
          <div className="pt-4 border-t border-oneshot-primary/20">
            <h3 className="text-xs font-semibold text-oneshot-text-muted uppercase tracking-wider mb-3 px-5">
              Management
            </h3>
            <div className="space-y-2">
              {consoleItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigation(item)}
                    className={`w-full flex items-center space-x-4 px-5 py-3 rounded-lg transition-all duration-300 group border ${
                      isActive
                        ? 'text-oneshot-primary bg-oneshot-primary/10 shadow-glow border-oneshot-primary/30' 
                        : 'text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-primary/5 border-transparent'
                    }`}
                    aria-label={item.label}
                  >
                    <div className="relative">
                      <Icon className="w-5 h-5" size={20} weight={isActive ? "fill" : "regular"} />
                      {item.badge && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-oneshot-accent text-oneshot-bg text-xs rounded-full flex items-center justify-center">
                          {item.badge}
                        </div>
                      )}
                    </div>
                    <span className="font-body font-medium text-sm">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* User Profile Section */}
      <div className="p-4 border-t border-oneshot-primary/20">
        <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-oneshot-primary/5 transition-all duration-300 cursor-pointer group">
          <div className="w-10 h-10 bg-gradient-to-br from-oneshot-primary to-green-400 rounded-full flex items-center justify-center text-oneshot-bg font-bold shadow-lg">
            {user?.nickname?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-body font-medium text-oneshot-text truncate">
              {user?.nickname || 'User'}
            </p>
            <p className="text-xs text-oneshot-text-muted truncate">
              {user?.role?.toUpperCase() || 'USER'} • Level 15 • 2,450 XP
            </p>
          </div>
          <button 
            onClick={() => handleNavigation({ id: 'profile', path: '/profile', label: 'Profile' })}
            className="p-1 rounded-lg hover:bg-oneshot-primary/10 transition-all duration-300 group-hover:text-oneshot-primary"
            title="View Profile"
            aria-label="View Profile"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
            </svg>
          </button>
        </div>
        
        {/* Logout Button */}
        <button 
          onClick={logout}
          className="w-full mt-2 p-3 text-left text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-all duration-300 flex items-center space-x-2"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
          </svg>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default DesktopSidebar;
