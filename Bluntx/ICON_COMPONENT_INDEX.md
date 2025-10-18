# 📋 OneShot Icon Component Index

## Complete List of Available Icons

### 🎱 Custom Pool Icons

| Component | File Location | Variants | Props | Usage |
|-----------|---------------|----------|-------|-------|
| `PremiumPoolBallIcon` | `src/components/ui/PremiumPoolBallIcon.tsx` | `8-ball`, `cue-ball`, `striped`, `solid`, `nigerian` | `size`, `className`, `variant`, `number` | Pool game elements, ball selection |
| `PremiumCueStickIcon` | `src/components/ui/PremiumCueStickIcon.tsx` | `classic`, `premium`, `nigerian`, `gold` | `size`, `className`, `variant` | Game tools, equipment display |
| `PremiumTrophyIcon` | `src/components/ui/PremiumTrophyIcon.tsx` | `classic`, `nigerian`, `obelisk`, `premium` | `size`, `className`, `weight`, `variant` | Achievements, competitions |
| `PremiumAvatarIcon` | `src/components/ui/PremiumAvatarIcon.tsx` | `ankara`, `gradient`, `crown` | `size`, `className`, `variant` | User profiles, VIP status |

### 🔗 Phosphor React Icons

#### Navigation Icons
| Icon | Import | Usage | Size | Color |
|------|--------|-------|------|-------|
| `House` | `import { House } from 'phosphor-react'` | Dashboard, Home | 24px | `text-oneshot-primary` |
| `Target` | `import { Target } from 'phosphor-react'` | Challenges | 24px | `text-oneshot-primary` |
| `Calendar` | `import { Calendar } from 'phosphor-react'` | Bookings, Schedule | 24px | `text-oneshot-primary` |
| `Users` | `import { Users } from 'phosphor-react'` | Crews, Teams | 24px | `text-oneshot-primary` |
| `Flask` | `import { Flask } from 'phosphor-react'` | ShotLab, Practice | 24px | `text-oneshot-primary` |
| `Wallet` | `import { Wallet } from 'phosphor-react'` | Wallet, Payments | 24px | `text-oneshot-primary` |
| `User` | `import { User } from 'phosphor-react'` | Profile, Account | 24px | `text-oneshot-primary` |
| `Question` | `import { Question } from 'phosphor-react'` | Support, Help | 24px | `text-oneshot-primary` |
| `List` | `import { List } from 'phosphor-react'` | Feed, Activity | 24px | `text-oneshot-primary` |
| `MapPin` | `import { MapPin } from 'phosphor-react'` | Location, Venues | 24px | `text-oneshot-primary` |
| `Shield` | `import { Shield } from 'phosphor-react'` | Privacy, Security | 24px | `text-oneshot-primary` |

#### Action Icons
| Icon | Import | Usage | Size | Color |
|------|--------|-------|------|-------|
| `Play` | `import { Play } from 'phosphor-react'` | Start, Play | 24px | `text-oneshot-success` |
| `Star` | `import { Star } from 'phosphor-react'` | Favorites, Rating | 24px | `text-yellow-400` |
| `Trophy` | `import { Trophy } from 'phosphor-react'` | Achievements | 24px | `text-gold-400` |
| `Sparkle` | `import { Sparkle } from 'phosphor-react'` | Premium, Special | 24px | `text-oneshot-accent` |
| `ShoppingCart` | `import { ShoppingCart } from 'phosphor-react'` | Shop, Purchase | 24px | `text-oneshot-accent` |
| `ArrowUpRight` | `import { ArrowUpRight } from 'phosphor-react'` | External links | 24px | `text-oneshot-text-muted` |

#### UI Icons
| Icon | Import | Usage | Size | Color |
|------|--------|-------|------|-------|
| `Palette` | `import { Palette } from 'phosphor-react'` | Theme, Color | 24px | `text-oneshot-text-muted` |
| `TextAa` | `import { TextAa } from 'phosphor-react'` | Typography | 24px | `text-oneshot-text-muted` |
| `Eye` | `import { Eye } from 'phosphor-react'` | View, Visibility | 24px | `text-oneshot-text-muted` |
| `Gear` | `import { Gear } from 'phosphor-react'` | Settings | 24px | `text-oneshot-text-muted` |
| `ChartLine` | `import { ChartLine } from 'phosphor-react'` | Analytics | 24px | `text-oneshot-text-muted` |

### 🎨 Specialized Icons

#### Cultural Icons
| Component | Variant | Usage | Styling |
|-----------|---------|-------|---------|
| `PremiumPoolBallIcon` | `nigerian` | Nigerian-themed pool balls | Green-white-green colors |
| `PremiumTrophyIcon` | `nigerian` | Nigerian-themed trophies | Green-white-green colors |
| `PremiumCueStickIcon` | `nigerian` | Nigerian-themed cue sticks | Green-white-green colors |
| `PremiumAvatarIcon` | `ankara` | Ankara pattern avatars | Traditional fabric patterns |

#### Premium Icons
| Component | Variant | Usage | Styling |
|-----------|---------|-------|---------|
| `PremiumPoolBallIcon` | `8-ball`, `cue-ball` | Premium pool balls | High-quality gradients |
| `PremiumTrophyIcon` | `premium` | Premium trophies | Gold gradients, luxury styling |
| `PremiumCueStickIcon` | `premium`, `gold` | Premium cue sticks | Gold accents, luxury materials |
| `PremiumAvatarIcon` | `crown` | VIP avatars | Crown elements, premium styling |

## 📏 Size Guidelines

### Standard Sizes
- **16px**: Small UI elements, inline text
- **20px**: Default button icons
- **24px**: Standard navigation icons
- **32px**: Card headers, prominent actions
- **40px**: Avatar sizes
- **48px**: Large feature icons

### Responsive Sizing
```tsx
// Mobile-first approach
className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 lg:w-8 lg:h-8"

// Or using size prop
size={isMobile ? 20 : 24}
```

## 🎨 Color Schemes

### Primary Colors
- `text-oneshot-primary`: Main brand green (#00FF66)
- `text-oneshot-accent`: Orange accent (#FFB86B)
- `text-oneshot-success`: Success green (#00FF66)
- `text-oneshot-warning`: Warning orange (#FFB86B)
- `text-oneshot-danger`: Error red (#FF3B3B)

### Nigerian Theme Colors
- `text-green-400`: Nigerian green
- `text-gold-400`: Gold accents
- `text-white`: White elements

### Neutral Colors
- `text-oneshot-text`: Primary text (white)
- `text-oneshot-text-muted`: Secondary text (gray)

## 🔄 Animation Classes

### Hover Effects
- `hover:scale-110 transition-transform duration-200`
- `hover:rotate-12 transition-transform duration-300`
- `hover:shadow-lg transition-shadow duration-200`

### Loading States
- `animate-spin`: Rotation animation
- `animate-pulse`: Fade in/out animation
- `animate-bounce`: Bounce animation

### State Animations
- `animate-pulse text-green-400`: Success state
- `animate-bounce text-red-400`: Error state
- `animate-pulse text-yellow-400`: Warning state

## ♿ Accessibility Features

### Screen Reader Support
```tsx
// Descriptive labels
aria-label="Go to dashboard"
aria-label="Achievement unlocked"

// Contextual information
aria-label="Add to favorites"
aria-label="View profile"

// Hidden decorative icons
aria-hidden="true"
```

### Focus States
```tsx
// Button focus
className="focus:ring-2 focus:ring-oneshot-primary focus:outline-none"

// Interactive icon focus
tabIndex={0}
className="focus:ring-2 focus:ring-oneshot-primary focus:outline-none"
```

## 🚀 Performance Tips

### Import Optimization
```tsx
// ✅ Good: Specific imports
import { House, Trophy, Star } from 'phosphor-react';

// ❌ Avoid: Wildcard imports
import * as PhosphorIcons from 'phosphor-react';
```

### Lazy Loading
```tsx
// For heavy custom icons
const PremiumPoolBallIcon = lazy(() => import('./PremiumPoolBallIcon'));

// Usage with Suspense
<Suspense fallback={<div>Loading...</div>}>
  <PremiumPoolBallIcon size={32} />
</Suspense>
```

### Caching
```tsx
// Memoize frequently used icons
const MemoizedIcon = memo(IconComponent);
```

## 📱 Mobile Considerations

### Touch Targets
- Minimum 44px touch target for interactive icons
- Adequate spacing between icons
- Clear visual feedback on touch

### Responsive Design
```tsx
// Mobile-first sizing
className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6"

// Context-aware sizing
size={isMobile ? 20 : 24}
```

## 🔧 Development Workflow

### Adding New Icons
1. Create component in `src/components/ui/`
2. Follow naming convention: `Premium[Name]Icon`
3. Add TypeScript interface with props
4. Implement responsive sizing
5. Add accessibility attributes
6. Update this index
7. Add tests

### Testing Icons
```tsx
// Component testing
import { render } from '@testing-library/react';
import { PremiumPoolBallIcon } from './PremiumPoolBallIcon';

test('renders pool ball icon with correct variant', () => {
  render(<PremiumPoolBallIcon variant="8-ball" size={24} />);
  // Add assertions
});
```

### Icon Optimization
- Use SVG format for custom icons
- Minimize path complexity
- Use CSS classes for styling
- Implement proper caching

---

*This index is automatically updated when new icons are added to the project.*
*Last Updated: December 2024*
*Version: 1.0.0*
