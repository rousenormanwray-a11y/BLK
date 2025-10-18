import '@testing-library/jest-dom';

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

// Mock sessionStorage
const sessionStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.sessionStorage = sessionStorageMock;

// Mock window.getComputedStyle
Object.defineProperty(window, 'getComputedStyle', {
  value: () => ({
    getPropertyValue: () => '',
  }),
});

// Mock CSS custom properties
Object.defineProperty(document.documentElement.style, 'setProperty', {
  value: jest.fn(),
});

Object.defineProperty(document.documentElement.style, 'getPropertyValue', {
  value: jest.fn(),
});

// Mock performance API
Object.defineProperty(window, 'performance', {
  value: {
    now: jest.fn(() => Date.now()),
    mark: jest.fn(),
    measure: jest.fn(),
    getEntriesByType: jest.fn(() => []),
  },
});

// Mock requestAnimationFrame
global.requestAnimationFrame = jest.fn(cb => setTimeout(cb, 0));
global.cancelAnimationFrame = jest.fn(id => clearTimeout(id));

// Mock console methods to reduce noise in tests
const originalError = console.error;
const originalWarn = console.warn;

beforeAll(() => {
  console.error = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render is no longer supported')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };

  console.warn = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('componentWillReceiveProps') ||
       args[0].includes('componentWillMount'))
    ) {
      return;
    }
    originalWarn.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
  console.warn = originalWarn;
});

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();
  localStorageMock.clear();
  sessionStorageMock.clear();
});

// Mock framer-motion to avoid animation issues in tests
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
    span: ({ children, ...props }: any) => <span {...props}>{children}</span>,
    h1: ({ children, ...props }: any) => <h1 {...props}>{children}</h1>,
    h2: ({ children, ...props }: any) => <h2 {...props}>{children}</h2>,
    h3: ({ children, ...props }: any) => <h3 {...props}>{children}</h3>,
    p: ({ children, ...props }: any) => <p {...props}>{children}</p>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
  useAnimation: () => ({
    start: jest.fn(),
    stop: jest.fn(),
    set: jest.fn(),
  }),
  useMotionValue: () => ({
    get: jest.fn(),
    set: jest.fn(),
    onChange: jest.fn(),
  }),
  useTransform: () => jest.fn(),
}));

// Mock phosphor-react icons
jest.mock('phosphor-react', () => ({
  Trophy: ({ className, ...props }: any) => <div className={className} data-testid="trophy-icon" {...props} />,
  Users: ({ className, ...props }: any) => <div className={className} data-testid="users-icon" {...props} />,
  MapPin: ({ className, ...props }: any) => <div className={className} data-testid="map-pin-icon" {...props} />,
  Star: ({ className, ...props }: any) => <div className={className} data-testid="star-icon" {...props} />,
  Heart: ({ className, ...props }: any) => <div className={className} data-testid="heart-icon" {...props} />,
  ShoppingCart: ({ className, ...props }: any) => <div className={className} data-testid="shopping-cart-icon" {...props} />,
  Eye: ({ className, ...props }: any) => <div className={className} data-testid="eye-icon" {...props} />,
  Sun: ({ className, ...props }: any) => <div className={className} data-testid="sun-icon" {...props} />,
  Sparkle: ({ className, ...props }: any) => <div className={className} data-testid="sparkle-icon" {...props} />,
  Plus: ({ className, ...props }: any) => <div className={className} data-testid="plus-icon" {...props} />,
  Minus: ({ className, ...props }: any) => <div className={className} data-testid="minus-icon" {...props} />,
  Check: ({ className, ...props }: any) => <div className={className} data-testid="check-icon" {...props} />,
  ArrowRight: ({ className, ...props }: any) => <div className={className} data-testid="arrow-right-icon" {...props} />,
  ArrowLeft: ({ className, ...props }: any) => <div className={className} data-testid="arrow-left-icon" {...props} />,
  Play: ({ className, ...props }: any) => <div className={className} data-testid="play-icon" {...props} />,
  Target: ({ className, ...props }: any) => <div className={className} data-testid="target-icon" {...props} />,
  Crown: ({ className, ...props }: any) => <div className={className} data-testid="crown-icon" {...props} />,
  Flag: ({ className, ...props }: any) => <div className={className} data-testid="flag-icon" {...props} />,
  Palette: ({ className, ...props }: any) => <div className={className} data-testid="palette-icon" {...props} />,
  TextAa: ({ className, ...props }: any) => <div className={className} data-testid="text-aa-icon" {...props} />,
  SpeakerHigh: ({ className, ...props }: any) => <div className={className} data-testid="speaker-high-icon" {...props} />,
  SpeakerX: ({ className, ...props }: any) => <div className={className} data-testid="speaker-x-icon" {...props} />,
  Keyboard: ({ className, ...props }: any) => <div className={className} data-testid="keyboard-icon" {...props} />,
  Mouse: ({ className, ...props }: any) => <div className={className} data-testid="mouse-icon" {...props} />,
  MagnifyingGlass: ({ className, ...props }: any) => <div className={className} data-testid="magnifying-glass-icon" {...props} />,
  MagnifyingGlassMinus: ({ className, ...props }: any) => <div className={className} data-testid="magnifying-glass-minus-icon" {...props} />,
  MagnifyingGlassPlus: ({ className, ...props }: any) => <div className={className} data-testid="magnifying-glass-plus-icon" {...props} />,
  Truck: ({ className, ...props }: any) => <div className={className} data-testid="truck-icon" {...props} />,
  Shield: ({ className, ...props }: any) => <div className={className} data-testid="shield-icon" {...props} />,
  ArrowCounterClockwise: ({ className, ...props }: any) => <div className={className} data-testid="arrow-counter-clockwise-icon" {...props} />,
  Camera: ({ className, ...props }: any) => <div className={className} data-testid="camera-icon" {...props} />,
  Cube: ({ className, ...props }: any) => <div className={className} data-testid="cube-icon" {...props} />,
  ArrowsClockwise: ({ className, ...props }: any) => <div className={className} data-testid="arrows-clockwise-icon" {...props} />,
}));

// Mock canvas-confetti
jest.mock('canvas-confetti', () => ({
  create: jest.fn(() => ({
    confetti: jest.fn(),
  })),
}));

// Mock react-content-loader
jest.mock('react-content-loader', () => ({
  __esModule: true,
  default: ({ children, ...props }: any) => <div data-testid="content-loader" {...props}>{children}</div>,
}));

// Setup global test utilities
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeInTheDocument(): R;
      toHaveClass(className: string): R;
      toHaveStyle(style: Record<string, any>): R;
    }
  }
}

