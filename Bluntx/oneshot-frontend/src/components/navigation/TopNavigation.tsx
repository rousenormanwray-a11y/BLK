import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Bell, User, Gear, SignOut, MagnifyingGlass, List, X, 
  House, Target, Calendar, Users, Flask, Wallet, 
  Question, List as ListIcon, Crown, Star, MapPin, Shield
} from 'phosphor-react';
import { PremiumTrophyIcon, ThemeSwitcher, LanguageSwitcher } from '../ui';
import { useResponsive } from '../../contexts/ResponsiveContext';
import SearchBar from '../search/SearchBar';
import GlobalSearch from '../search/GlobalSearch';
import { SearchResult } from '../../services/globalSearchService';

interface TopNavigationProps {
  className?: string;
  showMagnifyingGlass?: boolean;
  showNotifications?: boolean;
  showProfile?: boolean;
}

const TopNavigation: React.FC<TopNavigationProps> = ({ 
  className = '',
  showMagnifyingGlass = true,
  showNotifications = true,
  showProfile = true
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isMobile, isTablet, isDesktop } = useResponsive();
  
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showMagnifyingGlassDropdown, setShowMagnifyingGlassDropdown] = useState(false);
  const [showMobileList, setShowMobileList] = useState(false);
  const [searchQuery, setMagnifyingGlassQuery] = useState('');
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Quick navigation items for search
  const quickNavItems = [
    { label: 'Dashboard', path: '/dashboard', icon: House },
    { label: 'Hype Feed', path: '/hype-feed', icon: () => <PremiumTrophyIcon size={16} variant="nigerian" /> },
    { label: 'Challenges', path: '/challenges', icon: Target },
    { label: 'Bookings', path: '/bookings', icon: Calendar },
    { label: 'Tournaments', path: '/tournaments', icon: () => <PremiumTrophyIcon size={16} variant="premium" /> },
    { label: 'Crews', path: '/crews', icon: Users },
    { label: 'Crew Battles', path: '/crew-battles', icon: () => <PremiumTrophyIcon size={16} variant="royal" /> },
    { label: 'ShotLab', path: '/shotlab', icon: Flask },
    { label: 'Wallet', path: '/wallet', icon: Wallet },
    { label: 'Leaderboard', path: '/leaderboard', icon: () => <PremiumTrophyIcon size={16} variant="nigerian" /> },
    { label: 'Profile', path: '/profile', icon: User },
    { label: 'Support', path: '/support', icon: Question },
    { label: 'Feed', path: '/feed', icon: List },
    { label: 'Invite Friends', path: '/invite-friends', icon: Users },
    { label: 'Share Win', path: '/share-win', icon: () => <PremiumTrophyIcon size={16} variant="ankara" /> },
    { label: 'Comments', path: '/comments', icon: List },
    { label: 'Social Interactions', path: '/social-interactions', icon: Users },
    { label: 'Global Search', path: '/search', icon: MagnifyingGlass },
    { label: 'Nearby Players', path: '/nearby', icon: MapPin },
    { label: 'Location Privacy', path: '/location-privacy', icon: Shield },
  ];

  // Console items based on user role
  const getConsoleItems = () => {
    const consoleItems = [];
    
    if (user?.role === 'admin') {
      consoleItems.push(
        { label: 'Admin Console', path: '/admin', icon: Crown, badge: '👑' },
        { label: 'Agent Dashboard', path: '/agent', icon: Target, badge: '🎯' },
        { label: 'Attendant Console', path: '/attendant', icon: Gear, badge: '🎱' }
      );
    } else if (user?.role === 'agent') {
      consoleItems.push({ label: 'Agent Dashboard', path: '/agent', icon: Target, badge: '🎯' });
    } else if (user?.role === 'attendant') {
      consoleItems.push({ label: 'Attendant Console', path: '/attendant', icon: Gear, badge: '🎱' });
    }
    
    return consoleItems;
  };

  // Filter search results
  const filteredItems = quickNavItems.filter(item => 
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowProfileDropdown(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowMagnifyingGlassDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleNavigation = (path: string) => {
    navigate(path);
    setShowMagnifyingGlassDropdown(false);
    setShowMobileList(false);
  };

  const handleLogout = () => {
    logout();
    setShowProfileDropdown(false);
  };

  // Handle search result click
  const handleSearchResultClick = (result: SearchResult) => {
    switch (result.type) {
      case 'user':
        navigate(`/profile/${result.id}`);
        break;
      case 'venue':
        navigate(`/venues/${result.id}`);
        break;
      case 'tournament':
        navigate(`/tournaments/${result.id}`);
        break;
      case 'challenge':
        navigate(`/challenges/${result.id}`);
        break;
      case 'crew':
        navigate(`/crews/${result.id}`);
        break;
      default:
        console.log('Unknown result type:', result.type);
    }
    setShowGlobalSearch(false);
  };

  // Mobile/Tablet Top Navigation
  if (isMobile || isTablet) {
    return (
      <>
      <header className={`bg-oneshot-card/95 backdrop-blur-sm border-b border-oneshot-primary/20 sticky top-0 z-40 ${className}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-3">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-oneshot-primary to-green-400 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-oneshot-bg" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </div>
              <span className="text-lg font-headline font-bold bg-gradient-to-r from-oneshot-primary to-green-400 bg-clip-text text-transparent">
                ONESHOT
              </span>
            </div>

            {/* Right side actions */}
            <div className="flex items-center gap-2">
              {/* Search */}
              {showMagnifyingGlass && (
                <button
                  onClick={() => setShowGlobalSearch(true)}
                  className="p-2 rounded-lg hover:bg-oneshot-primary/10 transition-all duration-300"
                  aria-label="Search"
                >
                  <MagnifyingGlass className="w-5 h-5 text-oneshot-text-muted" weight="regular" />
                </button>
              )}

              {/* Notifications */}
              {showNotifications && (
                <button className="relative p-2 rounded-lg hover:bg-oneshot-primary/10 transition-all duration-300">
                  <Bell className="w-5 h-5 text-oneshot-text-muted" weight="regular" />
                  <span className="absolute -top-1 -right-1 bg-gradient-to-r from-oneshot-danger to-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    3
                  </span>
                </button>
              )}

              {/* Profile */}
              {showProfile && (
                <div className="relative" ref={dropdownRef}>
                  <button 
                    onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                    className="w-10 h-10 bg-gradient-to-br from-oneshot-primary to-green-400 rounded-full flex items-center justify-center text-oneshot-bg font-bold shadow-lg hover:shadow-oneshot-primary/30 transition-all duration-300"
                    aria-label="Profile menu"
                  >
                    {user?.nickname?.charAt(0)?.toUpperCase() || 'U'}
                  </button>
                  
                  {showProfileDropdown && (
                    <div className="absolute right-0 mt-2 w-48 bg-oneshot-card border border-oneshot-primary/20 rounded-lg shadow-lg z-50">
                      <div className="p-3 border-b border-oneshot-primary/20">
                        <div className="text-sm font-medium text-oneshot-text">{user?.nickname || 'User'}</div>
                        <div className="text-xs text-oneshot-text-muted">{user?.role?.toUpperCase() || 'USER'}</div>
                      </div>
                      <div className="py-1">
                        <button 
                          onClick={() => handleNavigation('/profile')}
                          className="w-full text-left px-3 py-2 text-sm text-oneshot-text hover:bg-oneshot-primary/10 transition-colors flex items-center gap-2"
                        >
                          <User size={16} weight="regular" />
                          View Profile
                        </button>
                        <button 
                          onClick={() => handleNavigation('/settings')}
                          className="w-full text-left px-3 py-2 text-sm text-oneshot-text hover:bg-oneshot-primary/10 transition-colors flex items-center gap-2"
                        >
                          <Gear size={16} weight="regular" />
                          Gear
                        </button>
                        <hr className="my-1 border-oneshot-primary/20" />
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
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Global Search Modal */}
      <GlobalSearch
        isOpen={showGlobalSearch}
        onClose={() => setShowGlobalSearch(false)}
        onResultClick={handleSearchResultClick}
        placeholder="Search players, venues, tournaments, challenges, crews..."
      />
      </>
    );
  }

  // Desktop Top Navigation
  return (
    <>
    <header className={`bg-oneshot-card/95 backdrop-blur-sm border-b border-oneshot-primary/20 sticky top-0 z-40 ${className}`}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between py-4">
          {/* Left side - Logo and Quick Nav */}
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-oneshot-primary to-green-400 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-oneshot-bg" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </div>
              <span className="text-2xl font-headline font-bold bg-gradient-to-r from-oneshot-primary to-green-400 bg-clip-text text-transparent">
                ONESHOT
              </span>
            </div>

            {/* Quick Navigation */}
            <nav className="hidden lg:flex items-center space-x-1">
              {quickNavItems.slice(0, 6).map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <button
                    key={item.path}
                    onClick={() => handleNavigation(item.path)}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-300 ${
                      isActive 
                        ? 'text-oneshot-primary bg-oneshot-primary/10' 
                        : 'text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-primary/5'
                    }`}
                    aria-label={item.label}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right side - MagnifyingGlass, Notifications, Profile */}
          <div className="flex items-center space-x-4">
            {/* Search */}
            {showMagnifyingGlass && (
              <SearchBar
                placeholder="Search players, venues, tournaments..."
                onResultClick={handleSearchResultClick}
                className="w-64"
                showKeyboardShortcut={true}
              />
            )}

            {/* Language Switcher */}
            <LanguageSwitcher variant="minimal" showName={false} />

            {/* Theme Switcher */}
            <ThemeSwitcher />

            {/* Notifications */}
            {showNotifications && (
              <button className="relative p-2 rounded-lg hover:bg-oneshot-primary/10 transition-all duration-300">
                <Bell className="w-5 h-5 text-oneshot-text-muted" weight="regular" />
                <span className="absolute -top-1 -right-1 bg-gradient-to-r from-oneshot-danger to-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  3
                </span>
              </button>
            )}

            {/* Console Quick Access */}
            {getConsoleItems().length > 0 && (
              <div className="flex items-center space-x-2">
                {getConsoleItems().map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <button
                      key={item.path}
                      onClick={() => handleNavigation(item.path)}
                      className={`relative p-2 rounded-lg transition-all duration-300 ${
                        isActive 
                          ? 'text-oneshot-primary bg-oneshot-primary/10' 
                          : 'text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-primary/5'
                      }`}
                      title={item.label}
                    >
                      <Icon className="w-5 h-5" />
                      {item.badge && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-oneshot-accent text-oneshot-bg text-xs rounded-full flex items-center justify-center">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Profile */}
            {showProfile && (
              <div className="relative" ref={dropdownRef}>
                <button 
                  onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                  className="w-12 h-12 bg-gradient-to-br from-oneshot-primary to-green-400 rounded-full flex items-center justify-center text-oneshot-bg font-bold shadow-lg hover:shadow-oneshot-primary/30 transition-all duration-300 transform hover:scale-105"
                  aria-label="Profile menu"
                >
                  {user?.nickname?.charAt(0)?.toUpperCase() || 'U'}
                </button>
                
                {showProfileDropdown && (
                  <div className="absolute right-0 mt-2 w-56 bg-oneshot-card border border-oneshot-primary/20 rounded-lg shadow-lg z-50">
                    <div className="p-4 border-b border-oneshot-primary/20">
                      <div className="text-sm font-medium text-oneshot-text">{user?.nickname || 'User'}</div>
                      <div className="text-xs text-oneshot-text-muted">{user?.role?.toUpperCase() || 'USER'} • Level 15 • 2,450 XP</div>
                    </div>
                    <div className="py-2">
                      <button 
                        onClick={() => handleNavigation('/profile')}
                        className="w-full text-left px-4 py-2 text-sm text-oneshot-text hover:bg-oneshot-primary/10 transition-colors flex items-center gap-3"
                      >
                        <User size={16} weight="regular" />
                        View Profile
                      </button>
                      <button 
                        onClick={() => handleNavigation('/settings')}
                        className="w-full text-left px-4 py-2 text-sm text-oneshot-text hover:bg-oneshot-primary/10 transition-colors flex items-center gap-3"
                      >
                        <Gear size={16} weight="regular" />
                        Gear
                      </button>
                      <hr className="my-2 border-oneshot-primary/20" />
                      <button 
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-3"
                      >
                        <SignOut size={16} weight="regular" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>

    {/* Global Search Modal */}
    <GlobalSearch
      isOpen={showGlobalSearch}
      onClose={() => setShowGlobalSearch(false)}
      onResultClick={handleSearchResultClick}
      placeholder="Search players, venues, tournaments, challenges, crews..."
    />
  </>
  );
};

export default TopNavigation;
