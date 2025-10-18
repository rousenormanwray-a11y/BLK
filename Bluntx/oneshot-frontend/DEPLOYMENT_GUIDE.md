# ONESHOT Premium UI System - Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying the ONESHOT Premium UI System to production. The system includes advanced theme switching, celebration animations, versioning, performance monitoring, analytics, and feedback systems with Nigerian cultural integration.

## Prerequisites

### System Requirements
- **Node.js**: 18.x or higher
- **npm**: 9.x or higher
- **React**: 18.x
- **TypeScript**: 5.x
- **Tailwind CSS**: 3.x
- **Framer Motion**: 10.x

### Dependencies
```bash
npm install \
  phosphor-react \
  framer-motion \
  canvas-confetti \
  react-content-loader \
  @types/node \
  @types/react \
  @types/react-dom
```

## Installation Steps

### 1. Clone and Setup
```bash
# Clone the repository
git clone <repository-url>
cd oneshot-frontend

# Install dependencies
npm install

# Install premium UI dependencies
npm install phosphor-react framer-motion canvas-confetti react-content-loader
```

### 2. Environment Configuration
Create `.env.local` file:
```env
# Premium UI Configuration
REACT_APP_PREMIUM_UI_ENABLED=true
REACT_APP_THEME_DEFAULT=dark
REACT_APP_CONFETTI_ENABLED=true
REACT_APP_ANALYTICS_ENABLED=true
REACT_APP_PERFORMANCE_MONITORING=true

# API Configuration
REACT_APP_API_BASE_URL=https://api.oneshot.ng
REACT_APP_WEBSOCKET_URL=wss://ws.oneshot.ng

# Analytics
REACT_APP_POSTHOG_KEY=your-posthog-key
REACT_APP_POSTHOG_HOST=https://app.posthog.com
```

### 3. Tailwind Configuration
Update `tailwind.config.js`:
```javascript
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'oneshot-bg': '#0A0A0B',
        'oneshot-card': '#121214',
        'oneshot-glass': 'rgba(18, 18, 20, 0.8)',
        'oneshot-primary': '#00FF66',
        'oneshot-accent': '#FFB86B',
        'oneshot-danger': '#FF3B3B',
        'oneshot-success': '#28a745',
        'oneshot-warning': '#ffc107',
        'oneshot-info': '#17a2b8',
        'oneshot-text': '#FFFFFF',
        'oneshot-text-muted': '#B3B3B3',
        'oneshot-border': 'rgba(255, 255, 255, 0.1)',
        'oneshot-border-light': 'rgba(255, 255, 255, 0.05)',
        'oneshot-gold': '#FFD700'
      },
      fontFamily: {
        'display': ['Supercell-Magic', 'Anton', 'sans-serif'],
        'body': ['Inter', 'sans-serif'],
        'mono': ['Roboto Mono', 'monospace']
      },
      backdropBlur: {
        sm: '8px',
        DEFAULT: '12px'
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'pulse-slow': 'pulse 3s infinite',
        'glow': 'glow 2s ease-in-out infinite alternate'
      }
    }
  },
  plugins: []
}
```

### 4. CSS Configuration
Update `src/index.css`:
```css
@import 'tailwindcss/base';
@import 'tailwindcss/components';
@import 'tailwindcss/utilities';

/* Premium UI Base Styles */
body {
  font-family: 'Inter', sans-serif;
  background-color: var(--oneshot-bg);
  color: var(--oneshot-text);
}

/* Glassmorphism Effects */
.backdrop-blur-sm {
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}

.backdrop-blur-md {
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
}

/* Custom Animations */
@keyframes glow {
  from { box-shadow: 0 0 10px rgba(0, 255, 102, 0.3); }
  to { box-shadow: 0 0 20px rgba(0, 255, 102, 0.6); }
}

/* Nigerian Cultural Patterns */
.nigerian-pattern {
  background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23008753' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
}

/* Accessibility */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

## Integration Steps

### 1. App Provider Setup
Update `src/App.tsx`:
```tsx
import React from 'react';
import { PremiumUIProvider } from './components/ui/PremiumUIIntegration';
import { BrowserRouter } from 'react-router-dom';
import './index.css';

function App() {
  return (
    <PremiumUIProvider>
      <BrowserRouter>
        {/* Your app components */}
      </BrowserRouter>
    </PremiumUIProvider>
  );
}

export default App;
```

### 2. Component Integration
Example integration in a component:
```tsx
import React from 'react';
import { useTheme, useConfetti, useAnalytics } from '../ui';

const MyComponent = () => {
  const { currentTheme, setTheme } = useTheme();
  const { triggerCelebration } = useConfetti();
  const { trackEvent } = useAnalytics();

  const handleWin = () => {
    triggerCelebration('win');
    trackEvent('game_won', { theme: currentTheme.name });
  };

  return (
    <div className="bg-oneshot-card border border-oneshot-border rounded-lg p-4">
      <button 
        onClick={handleWin}
        className="bg-oneshot-primary text-black px-4 py-2 rounded hover:bg-oneshot-accent transition-colors"
      >
        Win Game
      </button>
    </div>
  );
};
```

### 3. Theme Integration
```tsx
import { ThemeProvider, PremiumThemeSwitcher } from '../ui';

const App = () => (
  <ThemeProvider>
    <div className="min-h-screen bg-oneshot-bg text-oneshot-text">
      <PremiumThemeSwitcher />
      {/* Your app content */}
    </div>
  </ThemeProvider>
);
```

## Build and Deployment

### 1. Development Build
```bash
# Start development server
npm start

# Build for development
npm run build:dev
```

### 2. Production Build
```bash
# Build for production
npm run build

# Analyze bundle size
npm run analyze

# Run tests
npm test

# Run accessibility tests
npm run test:a11y
```

### 3. Docker Deployment
Create `Dockerfile`:
```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Create `nginx.conf`:
```nginx
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    server {
        listen 80;
        server_name localhost;
        root /usr/share/nginx/html;
        index index.html;

        # Gzip compression
        gzip on;
        gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;

        location / {
            try_files $uri $uri/ /index.html;
        }

        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
}
```

### 4. Deployment Commands
```bash
# Build Docker image
docker build -t oneshot-premium-ui .

# Run container
docker run -p 80:80 oneshot-premium-ui

# Deploy to production
docker tag oneshot-premium-ui your-registry/oneshot-premium-ui:latest
docker push your-registry/oneshot-premium-ui:latest
```

## Performance Optimization

### 1. Bundle Optimization
```bash
# Analyze bundle
npm run analyze

# Tree shaking verification
npm run tree-shake-check

# Performance audit
npm run audit:performance
```

### 2. Code Splitting
```tsx
import { lazy, Suspense } from 'react';

const PremiumUIDashboard = lazy(() => import('./components/ui/PremiumUIDashboard'));

const App = () => (
  <Suspense fallback={<div>Loading...</div>}>
    <PremiumUIDashboard />
  </Suspense>
);
```

### 3. Service Worker
Create `public/sw.js`:
```javascript
const CACHE_NAME = 'oneshot-premium-ui-v1';
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      })
  );
});
```

## Monitoring and Analytics

### 1. Performance Monitoring
```tsx
import { PerformanceProvider } from './components/ui/PremiumIconMonitoring';

const App = () => (
  <PerformanceProvider>
    {/* Your app */}
  </PerformanceProvider>
);
```

### 2. Analytics Setup
```tsx
import { AnalyticsProvider } from './components/ui/PremiumIconAnalytics';

const App = () => (
  <AnalyticsProvider>
    {/* Your app */}
  </AnalyticsProvider>
);
```

### 3. Error Tracking
```tsx
import { ErrorBoundary } from 'react-error-boundary';

const ErrorFallback = ({ error, resetErrorBoundary }) => (
  <div className="error-boundary">
    <h2>Something went wrong:</h2>
    <pre>{error.message}</pre>
    <button onClick={resetErrorBoundary}>Try again</button>
  </div>
);

const App = () => (
  <ErrorBoundary FallbackComponent={ErrorFallback}>
    {/* Your app */}
  </ErrorBoundary>
);
```

## Security Considerations

### 1. Content Security Policy
Add to `public/index.html`:
```html
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  font-src 'self' https:;
  connect-src 'self' https: wss:;
">
```

### 2. Environment Variables
```bash
# Never commit these to version control
REACT_APP_API_SECRET=your-secret-key
REACT_APP_ANALYTICS_SECRET=your-analytics-secret
```

### 3. HTTPS Configuration
```nginx
server {
    listen 443 ssl http2;
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header Content-Security-Policy "default-src 'self'" always;
}
```

## Testing

### 1. Unit Tests
```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- --testPathPattern=PremiumIcon
```

### 2. Integration Tests
```bash
# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e
```

### 3. Accessibility Tests
```bash
# Run accessibility tests
npm run test:a11y

# Run with axe-core
npm run test:axe
```

## Troubleshooting

### Common Issues

1. **Theme not applying**
   - Check CSS variables are set correctly
   - Verify ThemeProvider is wrapping your app
   - Ensure Tailwind config includes custom colors

2. **Confetti not working**
   - Check canvas-confetti is installed
   - Verify ConfettiProvider is in component tree
   - Check for reduced motion preferences

3. **Performance issues**
   - Enable performance monitoring
   - Check bundle size with analyzer
   - Verify lazy loading is working

4. **Analytics not tracking**
   - Check API keys are set correctly
   - Verify AnalyticsProvider is initialized
   - Check network requests in dev tools

### Debug Mode
```tsx
// Enable debug mode
const DEBUG_MODE = process.env.NODE_ENV === 'development';

if (DEBUG_MODE) {
  console.log('Premium UI Debug Mode Enabled');
  window.premiumUI = {
    theme: useTheme(),
    confetti: useConfetti(),
    analytics: useAnalytics()
  };
}
```

## Support

For additional support:
- Check the documentation in `/docs`
- Review the component examples in `/examples`
- Contact the development team
- Submit issues on the project repository

---

**Version**: 2.4.0  
**Last Updated**: February 2025  
**Status**: Production Ready
