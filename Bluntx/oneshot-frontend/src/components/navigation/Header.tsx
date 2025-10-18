import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import BackendStatus from '../common/BackendStatus';
import { Bell, User, Gear, SignOut } from 'phosphor-react';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
    setShowProfileDropdown(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowProfileDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="bg-oneshot-card/95 backdrop-blur-sm border-b border-oneshot-text-muted/20 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-oneshot-primary to-green-400 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 sm:w-6 sm:h-6 text-oneshot-bg" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            <span className="text-xl sm:text-2xl lg:text-3xl font-headline font-bold bg-gradient-to-r from-oneshot-primary to-green-400 bg-clip-text text-transparent">
              ONESHOT
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <BackendStatus showDetails={false} />
            <button className="relative p-2 rounded-lg hover:bg-oneshot-primary/10 transition-all duration-300 group">
              <Bell className="w-5 h-5 sm:w-6 sm:h-6 text-oneshot-text-muted group-hover:text-oneshot-primary transition-colors" weight="regular" />
              <span className="absolute -top-1 -right-1 bg-gradient-to-r from-oneshot-danger to-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold shadow-lg">3</span>
            </button>
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-oneshot-primary to-green-400 rounded-full flex items-center justify-center text-oneshot-bg font-bold shadow-lg hover:shadow-oneshot-primary/30 transition-all duration-300 transform hover:scale-105"
              >
                {user?.nickname?.charAt(0)?.toUpperCase() || 'U'}
              </button>
              
              {/* Profile Dropdown */}
              {showProfileDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-oneshot-card border border-oneshot-text-muted/20 rounded-lg shadow-lg z-50">
                  <div className="p-3 border-b border-oneshot-text-muted/20">
                    <div className="text-sm font-medium text-oneshot-text">{user?.nickname || 'User'}</div>
                    <div className="text-xs text-oneshot-text-muted">{user?.role?.toUpperCase() || 'USER'}</div>
                  </div>
                  <div className="py-1">
                    <button 
                      onClick={() => {
                        setShowProfileDropdown(false);
                        window.location.href = '/profile';
                      }}
                      className="w-full text-left px-3 py-2 text-sm text-oneshot-text hover:bg-oneshot-primary/10 transition-colors flex items-center gap-2"
                    >
                      <User size={16} weight="regular" />
                      View Profile
                    </button>
                    <button 
                      onClick={() => {
                        setShowProfileDropdown(false);
                        window.location.href = '/settings';
                      }}
                      className="w-full text-left px-3 py-2 text-sm text-oneshot-text hover:bg-oneshot-primary/10 transition-colors flex items-center gap-2"
                    >
                      <Gear size={16} weight="regular" />
                      Gear
                    </button>
                    <hr className="my-1 border-oneshot-text-muted/20" />
                    <button 
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-2"
                    >
                      <SignOut size={16} weight="regular" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
