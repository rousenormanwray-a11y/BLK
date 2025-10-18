import React, { useState, useEffect, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Eye, 
  EyeSlash, 
  TextAa, 
  SpeakerHigh, 
  SpeakerX,
  Sun,
  Keyboard,
  Mouse,
  MagnifyingGlass,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus
} from 'phosphor-react';
import { 
  GlassCard, 
  AnimatedButton, 
  PremiumTypography,
  PremiumLoadingSpinner
} from './index';

// Accessibility Context
interface AccessibilityContextType {
  highContrast: boolean;
  setHighContrast: (enabled: boolean) => void;
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  setFontSize: (size: 'small' | 'medium' | 'large' | 'extra-large') => void;
  reducedMotion: boolean;
  setReducedMotion: (enabled: boolean) => void;
  screenReader: boolean;
  setScreenReader: (enabled: boolean) => void;
  keyboardNavigation: boolean;
  setKeyboardNavigation: (enabled: boolean) => void;
  zoom: number;
  setZoom: (level: number) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  announceMessage: (message: string) => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error('useAccessibility must be used within an AccessibilityProvider');
  }
  return context;
};

// Accessibility Provider
export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [highContrast, setHighContrast] = useState(() => 
    localStorage.getItem('oneshot-high-contrast') === 'true'
  );
  const [fontSize, setFontSize] = useState<'small' | 'medium' | 'large' | 'extra-large'>(() => 
    (localStorage.getItem('oneshot-font-size') as any) || 'medium'
  );
  const [reducedMotion, setReducedMotion] = useState(() => 
    localStorage.getItem('oneshot-reduced-motion') === 'true'
  );
  const [screenReader, setScreenReader] = useState(() => 
    localStorage.getItem('oneshot-screen-reader') === 'true'
  );
  const [keyboardNavigation, setKeyboardNavigation] = useState(() => 
    localStorage.getItem('oneshot-keyboard-nav') === 'true'
  );
  const [zoom, setZoom] = useState(() => 
    parseFloat(localStorage.getItem('oneshot-zoom') || '1')
  );
  const [soundEnabled, setSoundEnabled] = useState(() => 
    localStorage.getItem('oneshot-sound') !== 'false'
  );

  // Apply accessibility settings
  useEffect(() => {
    const root = document.documentElement;
    
    // High contrast mode
    if (highContrast) {
      root.classList.add('high-contrast');
      root.style.setProperty('--oneshot-bg', '#000000');
      root.style.setProperty('--oneshot-card', '#1A1A1A');
      root.style.setProperty('--oneshot-text', '#FFFFFF');
      root.style.setProperty('--oneshot-text-muted', '#CCCCCC');
      root.style.setProperty('--oneshot-primary', '#00FF00');
      root.style.setProperty('--oneshot-border', '#FFFFFF');
    } else {
      root.classList.remove('high-contrast');
    }

    // Font size
    const fontSizeMap = {
      small: '14px',
      medium: '16px',
      large: '18px',
      'extra-large': '20px'
    };
    root.style.setProperty('--oneshot-base-font-size', fontSizeMap[fontSize]);

    // Reduced motion
    if (reducedMotion) {
      root.style.setProperty('--animation-duration', '0.01ms');
      root.style.setProperty('--animation-iteration-count', '1');
    } else {
      root.style.setProperty('--animation-duration', '');
      root.style.setProperty('--animation-iteration-count', '');
    }

    // Zoom
    root.style.setProperty('--oneshot-zoom', zoom.toString());

    // Store preferences
    localStorage.setItem('oneshot-high-contrast', highContrast.toString());
    localStorage.setItem('oneshot-font-size', fontSize);
    localStorage.setItem('oneshot-reduced-motion', reducedMotion.toString());
    localStorage.setItem('oneshot-screen-reader', screenReader.toString());
    localStorage.setItem('oneshot-keyboard-nav', keyboardNavigation.toString());
    localStorage.setItem('oneshot-zoom', zoom.toString());
    localStorage.setItem('oneshot-sound', soundEnabled.toString());
  }, [highContrast, fontSize, reducedMotion, screenReader, keyboardNavigation, zoom, soundEnabled]);

  // Screen reader announcements
  const announceMessage = (message: string) => {
    if (screenReader) {
      const announcement = document.createElement('div');
      announcement.setAttribute('aria-live', 'polite');
      announcement.setAttribute('aria-atomic', 'true');
      announcement.className = 'sr-only';
      announcement.textContent = message;
      document.body.appendChild(announcement);
      
      setTimeout(() => {
        document.body.removeChild(announcement);
      }, 1000);
    }
  };

  // Keyboard navigation support
  useEffect(() => {
    if (!keyboardNavigation) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Skip links for keyboard navigation
      if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
      }
    };

    const handleMouseDown = () => {
      document.body.classList.remove('keyboard-navigation');
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [keyboardNavigation]);

  const value: AccessibilityContextType = {
    highContrast,
    setHighContrast,
    fontSize,
    setFontSize,
    reducedMotion,
    setReducedMotion,
    screenReader,
    setScreenReader,
    keyboardNavigation,
    setKeyboardNavigation,
    zoom,
    setZoom,
    soundEnabled,
    setSoundEnabled,
    announceMessage
  };

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
};

// Accessibility Panel Component
export const AccessibilityPanel: React.FC<{
  className?: string;
}> = ({ className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const {
    highContrast,
    setHighContrast,
    fontSize,
    setFontSize,
    reducedMotion,
    setReducedMotion,
    screenReader,
    setScreenReader,
    keyboardNavigation,
    setKeyboardNavigation,
    zoom,
    setZoom,
    soundEnabled,
    setSoundEnabled,
    announceMessage
  } = useAccessibility();

  const handleToggle = (setting: string, value: boolean) => {
    announceMessage(`${setting} ${value ? 'enabled' : 'disabled'}`);
  };

  return (
    <>
      {/* Toggle Button */}
      <motion.button
        className={`fixed bottom-6 left-6 z-50 p-3 bg-oneshot-primary text-white rounded-full shadow-lg hover:bg-oneshot-primary/90 transition-colors ${className}`}
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Open accessibility settings"
      >
        <Sun className="w-6 h-6" />
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-6 left-20 z-40 w-80"
          >
            <GlassCard className="p-6">
              <div className="flex items-center justify-between mb-6">
                <PremiumTypography variant="h4">
                  Accessibility Gear
                </PremiumTypography>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-oneshot-hover rounded transition-colors"
                  aria-label="Close accessibility settings"
                >
                  ×
                </button>
              </div>

              <div className="space-y-6">
                {/* High Contrast */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Sun className="w-5 h-5 text-oneshot-primary" />
                    <div>
                      <PremiumTypography variant="h6">High Contrast</PremiumTypography>
                      <PremiumTypography variant="caption" color="muted">
                        Increase contrast for better visibility
                      </PremiumTypography>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={highContrast}
                      onChange={(e) => {
                        setHighContrast(e.target.checked);
                        handleToggle('High contrast mode', e.target.checked);
                      }}
                      className="sr-only peer"
                      aria-label="Toggle high contrast mode"
                    />
                    <div className="w-11 h-6 bg-oneshot-card-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-oneshot-primary"></div>
                  </label>
                </div>

                {/* Font Size */}
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <TextAa className="w-5 h-5 text-oneshot-primary" />
                    <PremiumTypography variant="h6">Font Size</PremiumTypography>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {(['small', 'medium', 'large', 'extra-large'] as const).map((size) => (
                      <button
                        key={size}
                        onClick={() => {
                          setFontSize(size);
                          announceMessage(`Font size set to ${size}`);
                        }}
                        className={`p-2 text-xs rounded transition-colors ${
                          fontSize === size
                            ? 'bg-oneshot-primary text-white'
                            : 'bg-oneshot-card hover:bg-oneshot-hover'
                        }`}
                        aria-label={`Set font size to ${size}`}
                      >
                        {size === 'small' && 'A'}
                        {size === 'medium' && 'A'}
                        {size === 'large' && 'A'}
                        {size === 'extra-large' && 'A'}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Zoom */}
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <MagnifyingGlass className="w-5 h-5 text-oneshot-primary" />
                    <PremiumTypography variant="h6">Zoom Level</PremiumTypography>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setZoom(Math.max(0.5, zoom - 0.1));
                        announceMessage(`Zoom set to ${Math.round(zoom * 100)}%`);
                      }}
                      className="p-2 bg-oneshot-card hover:bg-oneshot-hover rounded transition-colors"
                      aria-label="Decrease zoom"
                    >
                      <MagnifyingGlassMinus className="w-4 h-4" />
                    </button>
                    <span className="flex-1 text-center font-medium">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      onClick={() => {
                        setZoom(Math.min(2, zoom + 0.1));
                        announceMessage(`Zoom set to ${Math.round(zoom * 100)}%`);
                      }}
                      className="p-2 bg-oneshot-card hover:bg-oneshot-hover rounded transition-colors"
                      aria-label="Increase zoom"
                    >
                      <MagnifyingGlassPlus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Reduced Motion */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Mouse className="w-5 h-5 text-oneshot-primary" />
                    <div>
                      <PremiumTypography variant="h6">Reduce Motion</PremiumTypography>
                      <PremiumTypography variant="caption" color="muted">
                        Minimize animations and transitions
                      </PremiumTypography>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={reducedMotion}
                      onChange={(e) => {
                        setReducedMotion(e.target.checked);
                        handleToggle('Reduced motion', e.target.checked);
                      }}
                      className="sr-only peer"
                      aria-label="Toggle reduced motion"
                    />
                    <div className="w-11 h-6 bg-oneshot-card-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-oneshot-primary"></div>
                  </label>
                </div>

                {/* Screen Reader */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <SpeakerHigh className="w-5 h-5 text-oneshot-primary" />
                    <div>
                      <PremiumTypography variant="h6">Screen Reader</PremiumTypography>
                      <PremiumTypography variant="caption" color="muted">
                        Enable screen reader announcements
                      </PremiumTypography>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={screenReader}
                      onChange={(e) => {
                        setScreenReader(e.target.checked);
                        handleToggle('Screen reader', e.target.checked);
                      }}
                      className="sr-only peer"
                      aria-label="Toggle screen reader support"
                    />
                    <div className="w-11 h-6 bg-oneshot-card-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-oneshot-primary"></div>
                  </label>
                </div>

                {/* Keyboard Navigation */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Keyboard className="w-5 h-5 text-oneshot-primary" />
                    <div>
                      <PremiumTypography variant="h6">Keyboard Navigation</PremiumTypography>
                      <PremiumTypography variant="caption" color="muted">
                        Enhanced keyboard support
                      </PremiumTypography>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={keyboardNavigation}
                      onChange={(e) => {
                        setKeyboardNavigation(e.target.checked);
                        handleToggle('Keyboard navigation', e.target.checked);
                      }}
                      className="sr-only peer"
                      aria-label="Toggle keyboard navigation"
                    />
                    <div className="w-11 h-6 bg-oneshot-card-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-oneshot-primary"></div>
                  </label>
                </div>

                {/* Sound */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {soundEnabled ? (
                      <SpeakerHigh className="w-5 h-5 text-oneshot-primary" />
                    ) : (
                      <SpeakerX className="w-5 h-5 text-oneshot-text-muted" />
                    )}
                    <div>
                      <PremiumTypography variant="h6">Sound Effects</PremiumTypography>
                      <PremiumTypography variant="caption" color="muted">
                        Enable audio feedback
                      </PremiumTypography>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={soundEnabled}
                      onChange={(e) => {
                        setSoundEnabled(e.target.checked);
                        handleToggle('Sound effects', e.target.checked);
                      }}
                      className="sr-only peer"
                      aria-label="Toggle sound effects"
                    />
                    <div className="w-11 h-6 bg-oneshot-card-light peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-oneshot-primary"></div>
                  </label>
                </div>
              </div>

              {/* Reset Button */}
              <div className="mt-6 pt-6 border-t border-oneshot-border">
                <AnimatedButton
                  variant="secondary"
                  onClick={() => {
                    setHighContrast(false);
                    setFontSize('medium');
                    setReducedMotion(false);
                    setScreenReader(false);
                    setKeyboardNavigation(false);
                    setZoom(1);
                    setSoundEnabled(true);
                    announceMessage('Accessibility settings reset to default');
                  }}
                  className="w-full"
                >
                  Reset to Default
                </AnimatedButton>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// Screen Reader Only Text Component
export const ScreenReaderOnly: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <span className={`sr-only ${className}`}>
    {children}
  </span>
);

// Skip Link Component
export const SkipLink: React.FC<{
  href: string;
  children: React.ReactNode;
  className?: string;
}> = ({ href, children, className = '' }) => (
  <a
    href={href}
    className={`sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 px-4 py-2 bg-oneshot-primary text-white rounded-lg font-medium transition-all ${className}`}
  >
    {children}
  </a>
);

// Focus Trap Component
export const FocusTrap: React.FC<{
  children: React.ReactNode;
  active: boolean;
  className?: string;
}> = ({ children, active, className = '' }) => {
  const { keyboardNavigation } = useAccessibility();

  useEffect(() => {
    if (!active || !keyboardNavigation) return;

    const focusableElements = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const firstFocusableElement = document.querySelector(focusableElements) as HTMLElement;
    const focusableContent = document.querySelectorAll(focusableElements);
    const lastFocusableElement = focusableContent[focusableContent.length - 1] as HTMLElement;

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === firstFocusableElement) {
            lastFocusableElement.focus();
            e.preventDefault();
          }
        } else {
          if (document.activeElement === lastFocusableElement) {
            firstFocusableElement.focus();
            e.preventDefault();
          }
        }
      }
    };

    document.addEventListener('keydown', handleTabKey);
    firstFocusableElement?.focus();

    return () => {
      document.removeEventListener('keydown', handleTabKey);
    };
  }, [active, keyboardNavigation]);

  return <div className={className}>{children}</div>;
};

export default {
  AccessibilityProvider,
  useAccessibility,
  AccessibilityPanel,
  ScreenReaderOnly,
  SkipLink,
  FocusTrap
};
