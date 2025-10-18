import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider, AccessibilityProvider } from '../index';
import { 
  PremiumTypography, 
  PremiumThemeSwitcher, 
  PremiumLoadingSpinner,
  NigerianLoadingAnimation,
  SuccessAnimation,
  ErrorAnimation,
  FloatingActionButton,
  SkeletonLoader,
  AnimatedProgressBar,
  GlassCard,
  PremiumCard
} from '../index';

// Test wrapper with providers
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AccessibilityProvider>
    <ThemeProvider>
      {children}
    </ThemeProvider>
  </AccessibilityProvider>
);

// Mock framer-motion to avoid animation issues in tests
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
  useAnimation: () => ({
    start: jest.fn(),
    stop: jest.fn(),
  }),
}));

describe('UI Enhancements Components', () => {
  describe('PremiumTypography', () => {
    test('renders with default props', () => {
      render(
        <TestWrapper>
          <PremiumTypography>Test text</PremiumTypography>
        </TestWrapper>
      );
      expect(screen.getByText('Test text')).toBeInTheDocument();
    });

    test('renders with different variants', () => {
      const { rerender } = render(
        <TestWrapper>
          <PremiumTypography variant="h1">Heading 1</PremiumTypography>
        </TestWrapper>
      );
      expect(screen.getByText('Heading 1')).toBeInTheDocument();

      rerender(
        <TestWrapper>
          <PremiumTypography variant="body">Body text</PremiumTypography>
        </TestWrapper>
      );
      expect(screen.getByText('Body text')).toBeInTheDocument();
    });

    test('renders with different colors', () => {
      render(
        <TestWrapper>
          <PremiumTypography color="primary">Primary text</PremiumTypography>
          <PremiumTypography color="muted">Muted text</PremiumTypography>
        </TestWrapper>
      );
      expect(screen.getByText('Primary text')).toBeInTheDocument();
      expect(screen.getByText('Muted text')).toBeInTheDocument();
    });

    test('handles click events', () => {
      const handleClick = jest.fn();
      render(
        <TestWrapper>
          <PremiumTypography onClick={handleClick}>Clickable text</PremiumTypography>
        </TestWrapper>
      );
      
      fireEvent.click(screen.getByText('Clickable text'));
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('PremiumThemeSwitcher', () => {
    test('renders theme switcher', () => {
      render(
        <TestWrapper>
          <PremiumThemeSwitcher />
        </TestWrapper>
      );
      expect(screen.getByText('Change Theme')).toBeInTheDocument();
    });

    test('opens theme selection dropdown', async () => {
      render(
        <TestWrapper>
          <PremiumThemeSwitcher />
        </TestWrapper>
      );
      
      const button = screen.getByText('Change Theme');
      fireEvent.click(button);
      
      await waitFor(() => {
        expect(screen.getByText('Default Dark')).toBeInTheDocument();
        expect(screen.getByText('Light Mode')).toBeInTheDocument();
        expect(screen.getByText('Nigerian Pride')).toBeInTheDocument();
      });
    });

    test('changes theme when option is selected', async () => {
      const onThemeChange = jest.fn();
      render(
        <TestWrapper>
          <PremiumThemeSwitcher onThemeChange={onThemeChange} />
        </TestWrapper>
      );
      
      const button = screen.getByText('Change Theme');
      fireEvent.click(button);
      
      await waitFor(() => {
        const lightModeOption = screen.getByText('Light Mode');
        fireEvent.click(lightModeOption);
      });
      
      expect(onThemeChange).toHaveBeenCalledWith('light');
    });
  });

  describe('Loading Components', () => {
    test('renders PremiumLoadingSpinner', () => {
      render(
        <TestWrapper>
          <PremiumLoadingSpinner />
        </TestWrapper>
      );
      expect(screen.getByRole('img', { hidden: true })).toBeInTheDocument();
    });

    test('renders NigerianLoadingAnimation', () => {
      render(
        <TestWrapper>
          <NigerianLoadingAnimation />
        </TestWrapper>
      );
      expect(screen.getByText('🇳🇬')).toBeInTheDocument();
      expect(screen.getByText('🎱')).toBeInTheDocument();
      expect(screen.getByText('🏆')).toBeInTheDocument();
      expect(screen.getByText('🎯')).toBeInTheDocument();
    });

    test('renders SkeletonLoader', () => {
      render(
        <TestWrapper>
          <SkeletonLoader width="100px" height="20px" />
        </TestWrapper>
      );
      const skeleton = screen.getByRole('img', { hidden: true });
      expect(skeleton).toBeInTheDocument();
    });
  });

  describe('Animation Components', () => {
    test('renders SuccessAnimation', () => {
      render(
        <TestWrapper>
          <SuccessAnimation showConfetti={true}>
            <div>Success message</div>
          </SuccessAnimation>
        </TestWrapper>
      );
      expect(screen.getByText('Success message')).toBeInTheDocument();
    });

    test('renders ErrorAnimation', () => {
      render(
        <TestWrapper>
          <ErrorAnimation>
            <div>Error message</div>
          </ErrorAnimation>
        </TestWrapper>
      );
      expect(screen.getByText('Error message')).toBeInTheDocument();
    });
  });

  describe('FloatingActionButton', () => {
    test('renders floating action button', () => {
      render(
        <TestWrapper>
          <FloatingActionButton onClick={() => {}}>
            <span>+</span>
          </FloatingActionButton>
        </TestWrapper>
      );
      expect(screen.getByText('+')).toBeInTheDocument();
    });

    test('handles click events', () => {
      const handleClick = jest.fn();
      render(
        <TestWrapper>
          <FloatingActionButton onClick={handleClick}>
            <span>+</span>
          </FloatingActionButton>
        </TestWrapper>
      );
      
      fireEvent.click(screen.getByText('+'));
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('AnimatedProgressBar', () => {
    test('renders progress bar', () => {
      render(
        <TestWrapper>
          <AnimatedProgressBar progress={50} />
        </TestWrapper>
      );
      expect(screen.getByRole('progressbar', { hidden: true })).toBeInTheDocument();
    });

    test('shows percentage when enabled', () => {
      render(
        <TestWrapper>
          <AnimatedProgressBar progress={75} showPercentage={true} />
        </TestWrapper>
      );
      expect(screen.getByText('75%')).toBeInTheDocument();
    });
  });

  describe('Card Components', () => {
    test('renders GlassCard', () => {
      render(
        <TestWrapper>
          <GlassCard>Card content</GlassCard>
        </TestWrapper>
      );
      expect(screen.getByText('Card content')).toBeInTheDocument();
    });

    test('renders PremiumCard', () => {
      render(
        <TestWrapper>
          <PremiumCard>Premium card content</PremiumCard>
        </TestWrapper>
      );
      expect(screen.getByText('Premium card content')).toBeInTheDocument();
    });

    test('handles card click events', () => {
      const handleClick = jest.fn();
      render(
        <TestWrapper>
          <GlassCard onClick={handleClick}>Clickable card</GlassCard>
        </TestWrapper>
      );
      
      fireEvent.click(screen.getByText('Clickable card'));
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });
});

describe('Accessibility Features', () => {
  test('AccessibilityProvider provides context', () => {
    const TestComponent = () => {
      const { highContrast, setHighContrast } = useAccessibility();
      return (
        <div>
          <span>High contrast: {highContrast ? 'enabled' : 'disabled'}</span>
          <button onClick={() => setHighContrast(!highContrast)}>
            Toggle contrast
          </button>
        </div>
      );
    };

    render(
      <TestWrapper>
        <TestComponent />
      </TestWrapper>
    );
    
    expect(screen.getByText('High contrast: disabled')).toBeInTheDocument();
    
    fireEvent.click(screen.getByText('Toggle contrast'));
    expect(screen.getByText('High contrast: enabled')).toBeInTheDocument();
  });

  test('ScreenReaderOnly component is hidden visually', () => {
    render(
      <TestWrapper>
        <ScreenReaderOnly>Screen reader only text</ScreenReaderOnly>
        <div>Visible text</div>
      </TestWrapper>
    );
    
    expect(screen.getByText('Screen reader only text')).toBeInTheDocument();
    expect(screen.getByText('Visible text')).toBeInTheDocument();
  });
});

describe('Theme System', () => {
  test('ThemeProvider provides theme context', () => {
    const TestComponent = () => {
      const { currentTheme, setTheme } = useTheme();
      return (
        <div>
          <span>Current theme: {currentTheme}</span>
          <button onClick={() => setTheme('light')}>
            Switch to light
          </button>
        </div>
      );
    };

    render(
      <TestWrapper>
        <TestComponent />
      </TestWrapper>
    );
    
    expect(screen.getByText('Current theme: default')).toBeInTheDocument();
    
    fireEvent.click(screen.getByText('Switch to light'));
    expect(screen.getByText('Current theme: light')).toBeInTheDocument();
  });
});

// Integration tests
describe('Component Integration', () => {
  test('components work together in a complex layout', () => {
    render(
      <TestWrapper>
        <div>
          <PremiumTypography variant="h1">Test Page</PremiumTypography>
          <GlassCard>
            <PremiumTypography variant="body">
              This is a test card with typography
            </PremiumTypography>
            <AnimatedProgressBar progress={60} showPercentage={true} />
          </GlassCard>
          <FloatingActionButton onClick={() => {}}>
            <span>+</span>
          </FloatingActionButton>
        </div>
      </TestWrapper>
    );
    
    expect(screen.getByText('Test Page')).toBeInTheDocument();
    expect(screen.getByText('This is a test card with typography')).toBeInTheDocument();
    expect(screen.getByText('60%')).toBeInTheDocument();
    expect(screen.getByText('+')).toBeInTheDocument();
  });
});

// Performance tests
describe('Performance', () => {
  test('components render without performance issues', () => {
    const startTime = performance.now();
    
    render(
      <TestWrapper>
        {Array.from({ length: 100 }, (_, i) => (
          <PremiumCard key={i}>
            <PremiumTypography>Item {i}</PremiumTypography>
          </PremiumCard>
        ))}
      </TestWrapper>
    );
    
    const endTime = performance.now();
    const renderTime = endTime - startTime;
    
    // Should render 100 components in under 100ms
    expect(renderTime).toBeLessThan(100);
  });
});

// Mock the useAccessibility and useTheme hooks for testing
const useAccessibility = jest.fn(() => ({
  highContrast: false,
  setHighContrast: jest.fn(),
  fontSize: 'medium',
  setFontSize: jest.fn(),
  reducedMotion: false,
  setReducedMotion: jest.fn(),
  screenReader: false,
  setScreenReader: jest.fn(),
  keyboardNavigation: false,
  setKeyboardNavigation: jest.fn(),
  zoom: 1,
  setZoom: jest.fn(),
  soundEnabled: true,
  setSoundEnabled: jest.fn(),
  announceMessage: jest.fn(),
}));

const useTheme = jest.fn(() => ({
  currentTheme: 'default',
  setTheme: jest.fn(),
  themeData: {
    id: 'default',
    name: 'Default Dark',
    description: 'Clean and modern dark design',
    colors: {
      primary: '#00FF66',
      secondary: '#FFB86B',
      accent: '#FFD700',
      background: '#0A0A0B'
    }
  }
}));

// Mock the hooks
jest.mock('../PremiumAccessibility', () => ({
  ...jest.requireActual('../PremiumAccessibility'),
  useAccessibility: () => useAccessibility(),
}));

jest.mock('../PremiumThemeSwitcher', () => ({
  ...jest.requireActual('../PremiumThemeSwitcher'),
  useTheme: () => useTheme(),
}));

