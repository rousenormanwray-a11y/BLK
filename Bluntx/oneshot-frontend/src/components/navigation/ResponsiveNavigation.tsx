import React, { useState } from 'react';
import { useResponsive } from '../../contexts/ResponsiveContext';
import { PoolIcons } from '../icons/PoolIcons';

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  href: string;
  badge?: number;
}

interface ResponsiveNavigationProps {
  items: NavigationItem[];
  activeItem?: string;
  onItemClick?: (item: NavigationItem) => void;
  className?: string;
}

export const ResponsiveNavigation: React.FC<ResponsiveNavigationProps> = ({
  items,
  activeItem,
  onItemClick,
  className = ''
}) => {
  const { isMobile, isTablet, isDesktop, isTouch } = useResponsive();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Mobile Navigation (Bottom Tab Bar)
  const MobileNavigation = () => (
    <div className={`fixed bottom-0 left-0 right-0 bg-oneshot-card border-t border-oneshot-primary/20 z-50 ${className}`}>
      <div className="flex justify-around items-center py-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeItem === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => {
                onItemClick?.(item);
                setIsMenuOpen(false);
              }}
              className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all duration-300 ${
                isActive 
                  ? 'text-oneshot-primary bg-oneshot-primary/10' 
                  : 'text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-primary/5'
              }`}
            >
              <div className="relative">
                <Icon className="w-6 h-6" />
                {item.badge && item.badge > 0 && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-oneshot-danger text-white text-xs rounded-full flex items-center justify-center">
                    {item.badge > 99 ? '99+' : item.badge}
                  </div>
                )}
              </div>
              <span className="text-xs mt-1 font-body">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  // Tablet Navigation (Sidebar)
  const TabletNavigation = () => (
    <div className={`w-20 bg-oneshot-card border-r border-oneshot-primary/20 flex flex-col items-center py-4 space-y-4 ${className}`}>
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeItem === item.id;
        
        return (
          <button
            key={item.id}
            onClick={() => onItemClick?.(item)}
            className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-300 relative ${
              isActive 
                ? 'text-oneshot-primary bg-oneshot-primary/10 shadow-glow' 
                : 'text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-primary/5'
            }`}
          >
            <div className="relative">
              <Icon className="w-6 h-6" />
              {item.badge && item.badge > 0 && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-oneshot-danger text-white text-xs rounded-full flex items-center justify-center">
                  {item.badge > 99 ? '99+' : item.badge}
                </div>
              )}
            </div>
            <span className="text-xs mt-2 font-body text-center leading-tight">{item.label}</span>
          </button>
        );
      })}
    </div>
  );

  // Desktop Navigation (Top Bar)
  const DesktopNavigation = () => (
    <div className={`bg-oneshot-card border-b border-oneshot-primary/20 px-6 py-4 ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-8">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onItemClick?.(item)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300 relative ${
                  isActive 
                    ? 'text-oneshot-primary bg-oneshot-primary/10 shadow-glow' 
                    : 'text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-primary/5'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {item.badge && item.badge > 0 && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-oneshot-danger text-white text-xs rounded-full flex items-center justify-center">
                      {item.badge > 99 ? '99+' : item.badge}
                    </div>
                  )}
                </div>
                <span className="font-body">{item.label}</span>
              </button>
            );
          })}
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="p-2 text-oneshot-text-muted hover:text-oneshot-primary transition-colors">
            <PoolIcons.Notification className="w-5 h-5" />
          </button>
          <button className="p-2 text-oneshot-text-muted hover:text-oneshot-primary transition-colors">
            <PoolIcons.Profile className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );

  // Mobile Hamburger Menu (for complex navigation)
  const MobileHamburgerMenu = () => (
    <>
      <button
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className="fixed top-4 left-4 z-50 p-2 bg-oneshot-card rounded-lg shadow-glow"
      >
        <div className="w-6 h-6 flex flex-col justify-center space-y-1">
          <div className={`w-full h-0.5 bg-oneshot-primary transition-all duration-300 ${isMenuOpen ? 'rotate-45 translate-y-1.5' : ''}`}></div>
          <div className={`w-full h-0.5 bg-oneshot-primary transition-all duration-300 ${isMenuOpen ? 'opacity-0' : ''}`}></div>
          <div className={`w-full h-0.5 bg-oneshot-primary transition-all duration-300 ${isMenuOpen ? '-rotate-45 -translate-y-1.5' : ''}`}></div>
        </div>
      </button>

      {isMenuOpen && (
        <div className="fixed inset-0 z-40 bg-black/50" onClick={() => setIsMenuOpen(false)}>
          <div className="absolute top-0 left-0 w-64 h-full bg-oneshot-card border-r border-oneshot-primary/20 p-6">
            <div className="space-y-4">
              {items.map((item) => {
                const Icon = item.icon;
                const isActive = activeItem === item.id;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onItemClick?.(item);
                      setIsMenuOpen(false);
                    }}
                    className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-300 ${
                      isActive 
                        ? 'text-oneshot-primary bg-oneshot-primary/10' 
                        : 'text-oneshot-text-muted hover:text-oneshot-primary hover:bg-oneshot-primary/5'
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                    <span className="font-body">{item.label}</span>
                    {item.badge && item.badge > 0 && (
                      <div className="ml-auto w-6 h-6 bg-oneshot-danger text-white text-xs rounded-full flex items-center justify-center">
                        {item.badge > 99 ? '99+' : item.badge}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );

  // Render appropriate navigation based on device
  if (isMobile) {
    return (
      <>
        <MobileNavigation />
        {items.length > 5 && <MobileHamburgerMenu />}
      </>
    );
  } else if (isTablet) {
    return <TabletNavigation />;
  } else {
    return <DesktopNavigation />;
  }
};
