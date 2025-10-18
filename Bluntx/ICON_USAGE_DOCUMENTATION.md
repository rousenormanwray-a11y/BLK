# 🎨 OneShot Icon Usage Documentation

## Overview

This document provides comprehensive guidance on all icon usage within the OneShot pool app project. It covers custom SVG icons, Phosphor React icons, and best practices for icon implementation.

## 📋 Table of Contents

1. [Custom Icon Components](#custom-icon-components)
2. [Phosphor React Icons](#phosphor-react-icons)
3. [Icon Usage Patterns](#icon-usage-patterns)
4. [Best Practices](#best-practices)
5. [Accessibility Guidelines](#accessibility-guidelines)
6. [Performance Considerations](#performance-considerations)
7. [Future Development](#future-development)

---

## 🎯 Custom Icon Components

### 1. PremiumPoolBallIcon

**Location**: `src/components/ui/PremiumPoolBallIcon.tsx`

**Purpose**: Custom SVG pool ball icons with multiple variants

**Props**:
```typescript
interface PremiumPoolBallIconProps {
  size?: number;           // Default: 24
  className?: string;      // Additional CSS classes
  variant?: '8-ball' | 'cue-ball' | 'striped' | 'solid' | 'nigerian';
  number?: number;         // Ball number (1-15)
}
```

**Usage Examples**:
```tsx
// Basic 8-ball
<PremiumPoolBallIcon size={32} variant="8-ball" />

// Nigerian themed ball
<PremiumPoolBallIcon size={24} variant="nigerian" className="text-green-400" />

// Numbered solid ball
<PremiumPoolBallIcon size={20} variant="solid" number={3} />
```

**Variants**:
- `8-ball`: Classic black 8-ball with white number
- `cue-ball`: White cue ball with blue stripe
- `striped`: Striped balls (9-15)
- `solid`: Solid colored balls (1-7)
- `nigerian`: Green-white-green themed ball

---

### 2. PremiumTrophyIcon

**Location**: `src/components/ui/PremiumTrophyIcon.tsx`

**Purpose**: Trophy icons for achievements and competitions

**Props**:
```typescript
interface PremiumTrophyIconProps {
  size?: number;
  className?: string;
  weight?: 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';
  variant?: 'classic' | 'nigerian' | 'obelisk' | 'premium';
}
```

**Usage Examples**:
```tsx
// Classic Phosphor trophy
<PremiumTrophyIcon variant="classic" size={24} weight="fill" />

// Nigerian themed trophy
<PremiumTrophyIcon variant="nigerian" size={32} className="text-gold-400" />

// Premium trophy with custom styling
<PremiumTrophyIcon variant="premium" size={20} />
```

**Variants**:
- `classic`: Uses Phosphor React Trophy icon
- `nigerian`: Green-white-green themed trophy
- `obelisk`: Egyptian-inspired trophy design
- `premium`: Luxury gold trophy with gradients

---

### 3. PremiumCueStickIcon

**Location**: `src/components/ui/PremiumCueStickIcon.tsx`

**Purpose**: Cue stick icons for game-related UI elements

**Props**:
```typescript
interface PremiumCueStickIconProps {
  size?: number;
  className?: string;
  variant?: 'classic' | 'premium' | 'nigerian' | 'gold';
}
```

**Usage Examples**:
```tsx
// Classic cue stick
<PremiumCueStickIcon variant="classic" size={24} />

// Nigerian themed cue stick
<PremiumCueStickIcon variant="nigerian" size={32} />

// Premium gold cue stick
<PremiumCueStickIcon variant="gold" size={20} className="drop-shadow-lg" />
```

**Variants**:
- `classic`: Standard wooden cue stick
- `premium`: High-end cue with premium materials
- `nigerian`: Green-white-green themed cue
- `gold`: Luxury gold-plated cue

---

### 4. PremiumAvatarIcon

**Location**: `src/components/ui/PremiumAvatarIcon.tsx`

**Purpose**: Avatar icons with Nigerian cultural patterns

**Props**:
```typescript
interface PremiumAvatarIconProps {
  size?: number;
  className?: string;
  variant?: 'ankara' | 'gradient' | 'crown';
}
```

**Usage Examples**:
```tsx
// Ankara pattern avatar
<PremiumAvatarIcon variant="ankara" size={40} />

// Gradient avatar
<PremiumAvatarIcon variant="gradient" size={32} />

// Crown avatar for VIP users
<PremiumAvatarIcon variant="crown" size={48} className="animate-pulse" />
```

**Variants**:
- `ankara`: Traditional Nigerian fabric pattern
- `gradient`: Modern gradient design
- `crown`: VIP/royal themed avatar

---

## 🔗 Phosphor React Icons

### Common Icons Used

**Navigation Icons**:
```tsx
import { 
  House,           // Dashboard/Home
  Target,          // Challenges
  Calendar,        // Bookings
  Users,           // Crews/Teams
  Flask,           // ShotLab
  Wallet,          // Wallet
  User,            // Profile
  Question,        // Support
  List,            // Feed
  MapPin,          // Location
  Shield           // Privacy
} from 'phosphor-react';
```

**UI Icons**:
```tsx
import {
  Palette,         // Theme/Color
  TextAa,          // Typography
  Sparkle,         // Premium features
  ShoppingCart,    // Shop
  Eye,             // View/Accessibility
  Play,            // Actions/Media
  Trophy,          // Achievements
  Star,            // Ratings/Favorites
  ChartLine,       // Analytics
  Gear             // Settings
} from 'phosphor-react';
```

**Usage Examples**:
```tsx
// Basic icon with size and color
<House size={24} className="text-oneshot-primary" />

// Icon with weight variation
<Trophy size={32} weight="fill" className="text-gold-400" />

// Icon with custom styling
<Star size={20} weight="duotone" className="text-yellow-400 animate-pulse" />
```

---

## 🎨 Icon Usage Patterns

### 1. Size Guidelines

**Standard Sizes**:
- `16px`: Small UI elements, inline text
- `20px`: Default button icons
- `24px`: Standard navigation icons
- `32px`: Card headers, prominent actions
- `40px`: Avatar sizes
- `48px`: Large feature icons

**Responsive Sizing**:
```tsx
// Mobile-first responsive sizing
<Icon className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />

// Or using size prop with responsive classes
<PremiumPoolBallIcon size={20} className="sm:w-6 sm:h-6 md:w-8 md:h-8" />
```

### 2. Color Patterns

**Theme Colors**:
```tsx
// Primary theme color
className="text-oneshot-primary"

// Accent colors
className="text-oneshot-accent"
className="text-oneshot-success"
className="text-oneshot-warning"
className="text-oneshot-danger"

// Nigerian theme colors
className="text-green-400"  // Nigerian green
className="text-gold-400"   // Gold accents
```

### 3. Animation Patterns

**Hover Effects**:
```tsx
<Icon className="hover:scale-110 transition-transform duration-200" />
```

**Loading States**:
```tsx
<Icon className="animate-spin" />
<Icon className="animate-pulse" />
```

**Success/Error States**:
```tsx
<Icon className="text-green-400 animate-bounce" />
<Icon className="text-red-400 animate-shake" />
```

---

## ✅ Best Practices

### 1. Icon Selection

- **Use custom icons** for pool-specific elements (balls, cues, trophies)
- **Use Phosphor icons** for standard UI elements (navigation, actions)
- **Maintain consistency** in icon style within the same context
- **Consider cultural relevance** for Nigerian-themed elements

### 2. Performance

- **Import only needed icons** from Phosphor React
- **Use SVG icons** for custom designs (better scalability)
- **Implement lazy loading** for icon-heavy components
- **Cache frequently used icons**

### 3. Accessibility

```tsx
// Always include accessibility attributes
<Icon 
  size={24} 
  className="text-oneshot-primary"
  aria-label="Dashboard"
  role="img"
/>

// For decorative icons
<Icon 
  size={20} 
  className="text-oneshot-text-muted"
  aria-hidden="true"
/>
```

### 4. Responsive Design

```tsx
// Mobile-first approach
<Icon 
  size={20} 
  className="sm:w-6 sm:h-6 md:w-8 md:h-8 lg:w-10 lg:h-10" 
/>

// Context-aware sizing
<Icon 
  size={isMobile ? 20 : 24} 
  className={isMobile ? "text-sm" : "text-base"} 
/>
```

---

## ♿ Accessibility Guidelines

### 1. Screen Reader Support

```tsx
// Descriptive labels
<House size={24} aria-label="Go to dashboard" />

// Contextual information
<Trophy size={32} aria-label="Achievement unlocked: First win" />

// Hidden decorative icons
<Sparkle size={16} aria-hidden="true" />
```

### 2. Color Contrast

- Ensure icons meet WCAG AA contrast ratios
- Use `text-oneshot-primary` for primary actions
- Use `text-oneshot-text-muted` for secondary elements
- Provide alternative indicators for color-only information

### 3. Focus States

```tsx
<button className="focus:ring-2 focus:ring-oneshot-primary focus:outline-none">
  <Icon size={24} />
</button>
```

---

## ⚡ Performance Considerations

### 1. Bundle Size

```tsx
// ✅ Good: Import specific icons
import { House, Trophy, Star } from 'phosphor-react';

// ❌ Avoid: Import entire library
import * as PhosphorIcons from 'phosphor-react';
```

### 2. SVG Optimization

- Use `viewBox` for responsive scaling
- Minimize path complexity
- Use CSS classes for styling instead of inline styles
- Implement proper caching strategies

### 3. Lazy Loading

```tsx
// For heavy icon components
const PremiumPoolBallIcon = lazy(() => import('./PremiumPoolBallIcon'));

// Usage with Suspense
<Suspense fallback={<div>Loading...</div>}>
  <PremiumPoolBallIcon size={32} />
</Suspense>
```

---

## 🚀 Future Development

### 1. Icon System Expansion

**Planned Additions**:
- Venue-specific icons
- Tournament bracket icons
- Payment method icons
- Social media integration icons
- Accessibility enhancement icons

### 2. Animation Enhancements

**Micro-interactions**:
- Icon state transitions
- Loading animations
- Success/error feedback
- Hover effects

### 3. Theme Integration

**Dynamic Theming**:
- Icon color adaptation
- Cultural pattern variations
- Seasonal themes
- User preference customization

### 4. Performance Optimizations

**Future Improvements**:
- Icon sprite sheets
- WebP/AVIF format support
- Critical icon preloading
- Bundle splitting strategies

---

## 📚 Resources

### Documentation Links
- [Phosphor React Icons](https://phosphoricons.com/)
- [SVG Optimization Guide](https://jakearchibald.github.io/svgomg/)
- [Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)

### Internal Components
- `src/components/ui/PremiumPoolBallIcon.tsx`
- `src/components/ui/PremiumTrophyIcon.tsx`
- `src/components/ui/PremiumCueStickIcon.tsx`
- `src/components/ui/PremiumAvatarIcon.tsx`

### Style Guidelines
- `src/index.css` - Global icon styles
- `tailwind.config.js` - Icon-related utilities
- `src/styles/mobile-navigation.css` - Mobile icon styles

---

## 🔧 Development Tools

### Icon Testing
```bash
# Run icon component tests
npm test -- --testPathPattern=Icon

# Visual regression testing
npm run test:visual
```

### Icon Generation
```bash
# Generate icon sprite sheets
npm run build:icons

# Optimize SVG icons
npm run optimize:icons
```

---

*Last Updated: December 2024*
*Version: 1.0.0*
*Maintainer: OneShot Development Team*
