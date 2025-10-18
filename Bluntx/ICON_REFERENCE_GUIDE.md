# 🎯 OneShot Icon Reference Guide

## Quick Reference for Developers

### 🎱 Pool Ball Icons

```tsx
// 8-Ball (Default)
<PremiumPoolBallIcon size={24} variant="8-ball" />

// Cue Ball
<PremiumPoolBallIcon size={24} variant="cue-ball" />

// Solid Balls (1-7)
<PremiumPoolBallIcon size={24} variant="solid" number={3} />

// Striped Balls (9-15)
<PremiumPoolBallIcon size={24} variant="striped" number={12} />

// Nigerian Themed
<PremiumPoolBallIcon size={24} variant="nigerian" />
```

### 🏆 Trophy Icons

```tsx
// Classic Phosphor Trophy
<PremiumTrophyIcon variant="classic" size={24} weight="fill" />

// Nigerian Trophy
<PremiumTrophyIcon variant="nigerian" size={24} />

// Premium Trophy
<PremiumTrophyIcon variant="premium" size={24} />

// Obelisk Trophy
<PremiumTrophyIcon variant="obelisk" size={24} />
```

### 🎯 Cue Stick Icons

```tsx
// Classic Cue Stick
<PremiumCueStickIcon variant="classic" size={24} />

// Premium Cue Stick
<PremiumCueStickIcon variant="premium" size={24} />

// Nigerian Cue Stick
<PremiumCueStickIcon variant="nigerian" size={24} />

// Gold Cue Stick
<PremiumCueStickIcon variant="gold" size={24} />
```

### 👤 Avatar Icons

```tsx
// Ankara Pattern Avatar
<PremiumAvatarIcon variant="ankara" size={32} />

// Gradient Avatar
<PremiumAvatarIcon variant="gradient" size={32} />

// Crown Avatar (VIP)
<PremiumAvatarIcon variant="crown" size={32} />
```

### 🔗 Common Phosphor Icons

```tsx
// Navigation
<House size={24} className="text-oneshot-primary" />
<Target size={24} className="text-oneshot-primary" />
<Calendar size={24} className="text-oneshot-primary" />
<Users size={24} className="text-oneshot-primary" />
<Flask size={24} className="text-oneshot-primary" />
<Wallet size={24} className="text-oneshot-primary" />

// Actions
<Play size={24} className="text-oneshot-success" />
<Star size={24} className="text-yellow-400" />
<Trophy size={24} className="text-gold-400" />
<Sparkle size={24} className="text-oneshot-accent" />

// UI Elements
<Palette size={24} className="text-oneshot-text-muted" />
<Eye size={24} className="text-oneshot-text-muted" />
<Gear size={24} className="text-oneshot-text-muted" />
<ChartLine size={24} className="text-oneshot-text-muted" />
```

## 🎨 Styling Patterns

### Size Classes
```tsx
// Small (16px)
className="w-4 h-4"

// Default (20px)
className="w-5 h-5"

// Medium (24px)
className="w-6 h-6"

// Large (32px)
className="w-8 h-8"

// Extra Large (40px)
className="w-10 h-10"
```

### Color Classes
```tsx
// Primary Colors
className="text-oneshot-primary"    // Green
className="text-oneshot-accent"     // Orange
className="text-oneshot-success"    // Green
className="text-oneshot-warning"    // Orange
className="text-oneshot-danger"     // Red

// Nigerian Theme
className="text-green-400"          // Nigerian Green
className="text-gold-400"           // Gold
className="text-white"              // White

// Neutral
className="text-oneshot-text"       // White
className="text-oneshot-text-muted" // Gray
```

### Animation Classes
```tsx
// Hover Effects
className="hover:scale-110 transition-transform duration-200"
className="hover:rotate-12 transition-transform duration-300"

// Loading States
className="animate-spin"
className="animate-pulse"
className="animate-bounce"

// Success/Error
className="animate-pulse text-green-400"
className="animate-bounce text-red-400"
```

## 📱 Responsive Patterns

### Mobile-First Sizing
```tsx
// Responsive icon sizing
<Icon className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 lg:w-8 lg:h-8" />

// Or using size prop with responsive classes
<PremiumPoolBallIcon 
  size={20} 
  className="sm:w-6 sm:h-6 md:w-8 md:h-8" 
/>
```

### Context-Aware Sizing
```tsx
// Conditional sizing based on screen size
const iconSize = isMobile ? 20 : 24;
<Icon size={iconSize} />

// Or using responsive utilities
<Icon className="w-5 h-5 md:w-6 md:h-6 lg:w-8 lg:h-8" />
```

## ♿ Accessibility Patterns

### Screen Reader Support
```tsx
// Descriptive labels
<House size={24} aria-label="Go to dashboard" />
<Trophy size={32} aria-label="Achievement: First win" />

// Contextual information
<Star size={20} aria-label="Add to favorites" />

// Hidden decorative icons
<Sparkle size={16} aria-hidden="true" />
```

### Focus States
```tsx
// Button with icon
<button className="focus:ring-2 focus:ring-oneshot-primary focus:outline-none">
  <Icon size={24} />
</button>

// Interactive icon
<Icon 
  size={24} 
  className="focus:ring-2 focus:ring-oneshot-primary focus:outline-none"
  tabIndex={0}
/>
```

## 🎯 Usage Examples by Context

### Navigation
```tsx
// Bottom navigation
<button className="flex flex-col items-center p-2">
  <House size={24} className="text-oneshot-primary" />
  <span className="text-xs mt-1">Home</span>
</button>

// Sidebar navigation
<div className="flex items-center space-x-3 p-3">
  <Target size={20} className="text-oneshot-text-muted" />
  <span>Challenges</span>
</div>
```

### Cards
```tsx
// Feature card
<div className="text-center">
  <PremiumPoolBallIcon size={48} variant="8-ball" className="mx-auto mb-4" />
  <h3>Pool Games</h3>
  <p>Play classic pool games</p>
</div>

// Stats card
<div className="flex items-center justify-between">
  <div className="flex items-center space-x-2">
    <Trophy size={20} className="text-gold-400" />
    <span>Wins</span>
  </div>
  <span className="font-bold">25</span>
</div>
```

### Buttons
```tsx
// Primary button with icon
<button className="flex items-center space-x-2 bg-oneshot-primary text-white px-4 py-2 rounded">
  <Play size={20} />
  <span>Start Game</span>
</button>

// Icon-only button
<button className="p-2 hover:bg-oneshot-primary/20 rounded">
  <Star size={20} className="text-oneshot-primary" />
</button>
```

### Loading States
```tsx
// Loading spinner
<div className="flex items-center justify-center">
  <div className="animate-spin">
    <PremiumPoolBallIcon size={32} variant="8-ball" />
  </div>
</div>

// Skeleton with icon placeholder
<div className="animate-pulse">
  <div className="w-8 h-8 bg-oneshot-card rounded-full"></div>
</div>
```

## 🔧 Development Tips

### Import Optimization
```tsx
// ✅ Good: Import specific icons
import { House, Trophy, Star } from 'phosphor-react';

// ❌ Avoid: Import entire library
import * as PhosphorIcons from 'phosphor-react';
```

### Custom Icon Creation
```tsx
// Template for new custom icons
interface CustomIconProps {
  size?: number;
  className?: string;
  variant?: 'default' | 'premium' | 'nigerian';
}

export const CustomIcon: React.FC<CustomIconProps> = ({ 
  size = 24, 
  className = '',
  variant = 'default'
}) => {
  const baseSize = size;
  
  return (
    <svg width={baseSize} height={baseSize} viewBox={`0 0 ${baseSize} ${baseSize}`} className={className}>
      {/* SVG content */}
    </svg>
  );
};
```

### Testing Icons
```tsx
// Test icon rendering
import { render } from '@testing-library/react';
import { PremiumPoolBallIcon } from './PremiumPoolBallIcon';

test('renders pool ball icon', () => {
  render(<PremiumPoolBallIcon size={24} variant="8-ball" />);
  // Add assertions
});
```

---

*This reference guide should be used alongside the main Icon Usage Documentation for comprehensive icon implementation.*
