# 🎱 ONESHOT Gaming Platform - Product Specification

## Table of Contents
1. [Product Overview](#product-overview)
2. [Target Market](#target-market)
3. [Core Features](#core-features)
4. [User Flows](#user-flows)
5. [Technical Architecture](#technical-architecture)
6. [Frontend Implementation](#frontend-implementation)
7. [Backend Implementation](#backend-implementation)
8. [Database Design](#database-design)
9. [Branding & Design System](#branding--design-system)
10. [API Endpoints](#api-endpoints)
11. [Security & Compliance](#security--compliance)
12. [Recent Updates & Improvements](#recent-updates--improvements)
13. [Future Roadmap](#future-roadmap)
14. [Conclusion](#conclusion)

---

## Product Overview

**ONESHOT** is a comprehensive gaming platform designed specifically for pool/billiards enthusiasts in Nigeria. The platform connects players with venues, facilitates table bookings, enables PvP challenges, and provides an integrated wallet system for seamless transactions.

### Mission Statement
To revolutionize the pool gaming experience in Nigeria by creating a digital ecosystem that connects players, venues, and tournaments through technology.

### Key Value Propositions
- **Convenience**: Book tables instantly from anywhere
- **Competition**: Challenge other players with stake-based matches
- **Community**: Connect with fellow pool enthusiasts
- **Rewards**: Earn points and cash through gameplay
- **Accessibility**: Mobile-first design for Nigerian users

---

## Target Market

### Primary Users
- **Casual Players**: Individuals who enjoy pool as a recreational activity
- **Competitive Players**: Serious players who participate in tournaments and challenges
- **Venue Owners**: Pool halls and billiards clubs looking to digitize their operations
- **Tournament Organizers**: Event managers running pool competitions

### Geographic Focus
- **Primary**: Lagos, Nigeria
- **Secondary**: Other major Nigerian cities (Abuja, Port Harcourt, Kano)
- **Future**: West African expansion

### User Demographics
- **Age**: 18-45 years
- **Income**: Middle to upper-middle class
- **Tech Savviness**: Moderate to high smartphone usage
- **Gaming Interest**: Pool/billiards enthusiasts

---

## Core Features

### 1. Authentication System
- **OTP-based Login**: Nigerian phone number verification
- **User Profiles**: Customizable avatars, nicknames, and skill levels
- **Test Accounts**: Development-friendly accounts for testing

### 2. Venue & Booking Management
- **Venue Discovery**: Browse available pool halls and billiards clubs
- **Table Booking**: Reserve tables with specific time slots
- **Real-time Availability**: Live table status updates
- **QR Code Check-in**: Digital check-in system for bookings

### 3. PvP Challenge System
- **Challenge Creation**: Create stakes-based challenges
- **Escrow System**: Secure money holding for challenges
- **Match Results**: Record and track game outcomes
- **Challenge History**: Complete history of all challenges

### 4. Wallet System
- **Dual Currency**: Cash (NGN) and points balance
- **Transaction History**: Complete financial activity log
- **Payment Integration**: Ready for Paystack/Flutterwave integration
- **Rewards System**: Earn points through gameplay

### 5. Tournament Management
- **Tournament Creation**: Organize and manage tournaments
- **Bracket System**: Single/double elimination formats
- **Prize Distribution**: Automated prize pool management
- **Registration System**: Player registration and management

### 6. Social Features
- **Crews**: Form teams and groups
- **Feed**: Social activity timeline
- **ShotLab**: Skill development and practice features
- **Leaderboards**: Rankings and achievements

### 7. Admin & Management Tools
- **Admin Panel**: System administration interface
- **Agent Dashboard**: Venue management tools
- **Attendant Console**: On-site staff interface
- **Feature Management System**: Dynamic enable/disable controls for all app features
- **Dynamic Content Management**: Backend-controlled content system for flexible app customization
- **App Settings Management**: Centralized configuration for application-wide settings

### 8. Admin Feature Management System
- **Dynamic Feature Control**: Enable/disable any app feature from admin dashboard
- **Feature Visibility Management**: Control feature visibility for different user roles
- **Feature-Specific Settings**: Configure individual feature parameters and behavior
- **Real-time Updates**: Changes take effect immediately without app restart
- **Role-Based Access**: Different feature access levels for admin, agent, and user roles
- **Feature Categories**: Organized feature management by functional categories

### 9. Dynamic Content System
- **Backend Content Management**: All app content managed from admin interface
- **Content Types**: Support for text, HTML, JSON, and media content
- **Section-Based Organization**: Content organized by app sections (home, booking, etc.)
- **Active/Inactive Toggle**: Enable/disable content without deletion
- **Content Versioning**: Track content changes and updates
- **Frontend Integration**: Seamless content consumption via unified API

### 10. App Settings Management
- **Centralized Configuration**: All app settings managed from single interface
- **Setting Categories**: Organized by functional areas (UI, payments, features, etc.)
- **Type-Safe Settings**: Support for boolean, string, number, and JSON setting types
- **Public/Private Settings**: Control which settings are accessible to frontend
- **Default Values**: Fallback values for all settings
- **Real-time Updates**: Settings changes reflected immediately in app

---

## User Flows

### 1. New User Onboarding
```
Landing Page → Sign Up → Phone Verification → Profile Setup → Dashboard
```

### 2. Table Booking Flow
```
Browse Venues → Select Venue → Choose Table → Select Time → Payment → Confirmation → QR Code
```

### 3. Challenge Flow
```
Create Challenge → Set Stake → Send Invitation → Opponent Accepts → Escrow Payment → Play Match → Record Results → Distribute Winnings
```

### 4. Tournament Participation
```
Browse Tournaments → Register → Pay Entry Fee → Check Bracket → Play Matches → Receive Prizes
```

### 5. Wallet Management
```
View Balance → Add Funds → Make Payments → Track Transactions → Withdraw Earnings
```

---

## Technical Architecture

### System Architecture
- **Frontend**: React 18 with TypeScript
- **Backend**: Laravel 11 with PHP 8.3+
- **Database**: PostgreSQL (production) with SQLite for development
- **Authentication**: Laravel Sanctum with OTP verification
- **Deployment**: Docker containerization with PHP 8.3-FPM

### Technology Stack

#### Frontend
- **Framework**: React 18.2.0
- **Language**: TypeScript 4.9.5
- **Styling**: Tailwind CSS 3.3.0
- **State Management**: React Context API
- **Data Fetching**: TanStack React Query 4.29.0
- **Routing**: React Router DOM 6.11.0
- **HTTP Client**: Axios with interceptors

#### Backend
- **Runtime**: PHP 8.3+
- **Framework**: Laravel 11
- **Language**: PHP
- **Security**: Laravel Sanctum, CORS, Rate Limiting
- **Validation**: Laravel Form Requests
- **Authentication**: Laravel Sanctum (JWT)
- **Database**: PostgreSQL with Eloquent ORM
- **Containerization**: Docker with PHP 8.3-FPM

#### Database
- **Primary**: PostgreSQL
- **Development**: SQLite
- **ORM**: Laravel Eloquent
- **Migrations**: Laravel migration system

---

## Frontend Implementation

### Component Architecture
```
src/
├── components/
│   ├── admin/           # Admin panel components
│   ├── agent/           # Agent dashboard components
│   ├── attendant/       # Attendant console components
│   ├── auth/            # Authentication components
│   ├── bookings/        # Booking management components
│   ├── challenges/      # Challenge system components
│   ├── common/          # Shared UI components
│   ├── crews/           # Team/crew components
│   ├── dashboard/       # Main dashboard components
│   ├── demo/            # Feature showcase components
│   ├── feed/            # Social feed components
│   ├── icons/           # Icon components
│   ├── landing/         # Landing page components
│   ├── navigation/      # Navigation components
│   ├── notifications/   # Toast/notification components
│   ├── profile/         # User profile components
│   ├── shotlab/         # Skill development components
│   ├── tournaments/     # Tournament components
│   └── wallet/          # Wallet management components
├── contexts/            # React Context providers
├── hooks/               # Custom React hooks
├── services/            # API service layer
└── App.tsx              # Main application component
```

### Key Frontend Features
- **Responsive Design**: Mobile-first approach with comprehensive desktop, tablet, and mobile support
- **Advanced Navigation**: Multi-level navigation system with desktop sidebar, tablet navigation, and mobile bottom navigation
- **Theme System**: Dark theme with customizable colors and consistent design tokens
- **Error Handling**: Comprehensive error boundaries and user feedback with retry mechanisms
- **Loading States**: Skeleton loaders and progress indicators with smooth transitions
- **Offline Support**: Service worker for offline functionality (planned)
- **Accessibility**: WCAG 2.1 compliance considerations with keyboard navigation support
- **Cross-Device Compatibility**: Optimized for all screen sizes with responsive breakpoints

---

## Backend Implementation

### API Architecture
```
Laravel Backend
├── Middleware
│   ├── Security (Laravel Sanctum, CORS)
│   ├── Rate Limiting
│   ├── Request Logging
│   └── Authentication (Sanctum)
├── Routes (routes/api.php)
│   ├── /api/auth/*      # Authentication endpoints
│   ├── /api/wallet/*    # Wallet management
│   ├── /api/booking/*   # Booking system
│   ├── /api/challenge/* # Challenge system
│   ├── /api/tournaments/* # Tournament management
│   ├── /api/leaderboard # Leaderboard system
│   └── /api/health      # Health check
└── Controllers
    ├── AuthController.php          # Authentication
    ├── WalletController.php        # Wallet operations
    ├── BookingController.php       # Booking system
    ├── ChallengeController.php     # Challenge system
    ├── TournamentController.php    # Tournament management
    └── LeaderboardController.php   # Leaderboard system
```

### Key Backend Features
- **RESTful API**: Standard HTTP methods and status codes
- **Input Validation**: Laravel Form Request validation
- **Error Handling**: Structured error responses with Laravel exceptions
- **Rate Limiting**: Laravel rate limiting middleware
- **Security**: Laravel Sanctum authentication and CSRF protection
- **Database Transactions**: ACID compliance with Eloquent ORM

---

## Database Design

### Core Entities

#### Users
- **Primary Key**: UUID
- **Fields**: phone, email, nickname, avatar, skill_level, is_verified
- **Relationships**: One-to-many with bookings, challenges, transactions

#### Venues
- **Primary Key**: UUID
- **Fields**: name, address, phone, total_tables, hourly_rate, amenities
- **Relationships**: One-to-many with tables, bookings, tournaments

#### Bookings
- **Primary Key**: UUID
- **Fields**: booking_date, start_time, end_time, total_amount, status
- **Relationships**: Many-to-one with users, venues, tables

#### Challenges
- **Primary Key**: UUID
- **Fields**: stake_amount, status, winner_id, challenger_score, opponent_score
- **Relationships**: Many-to-one with challenger, opponent, venue

#### Wallets
- **Primary Key**: UUID
- **Fields**: cash_balance, points_balance
- **Relationships**: One-to-one with users

#### Transactions
- **Primary Key**: UUID
- **Fields**: type, amount, description, status, metadata
- **Relationships**: Many-to-one with users

### Database Features
- **UUID Primary Keys**: Globally unique identifiers
- **Audit Trails**: Created/updated timestamps
- **Soft Deletes**: Data preservation for compliance
- **Indexes**: Optimized query performance
- **Triggers**: Automated timestamp updates
- **Constraints**: Data integrity enforcement

---

## Branding & Design System

### Color Palette
```css
/* Primary Colors */
--oneshot-bg: #0A0A0B        /* Dark background */
--oneshot-card: #121214      /* Card background */
--oneshot-primary: #00FF66   /* Primary green */
--oneshot-danger: #FF3B3B    /* Error/delete red */
--oneshot-accent: #FFB86B    /* Accent orange */
--oneshot-gold: #FFD700      /* Premium gold */
--oneshot-text: #FFF         /* Primary text */
--oneshot-text-muted: #B3B3B3 /* Secondary text */

/* Extended Color Palette */
--oneshot-success: #00FF66   /* Success green */
--oneshot-warning: #FFB86B   /* Warning orange */
--oneshot-info: #00BFFF      /* Info blue */
--oneshot-purple: #8B5CF6    /* Purple accent */
--oneshot-pink: #EC4899      /* Pink accent */
--oneshot-cyan: #06B6D4      /* Cyan accent */
--oneshot-card-light: #1A1A1C /* Light card background */
--oneshot-border: rgba(255, 255, 255, 0.1) /* Border color */
--oneshot-border-light: rgba(255, 255, 255, 0.05) /* Light border */
--oneshot-overlay: rgba(10, 10, 11, 0.8) /* Overlay background */
--oneshot-glass: rgba(18, 18, 20, 0.8) /* Glass effect */
```

### Typography
```css
/* Font Families */
--font-headline: 'Supercell-Magic', 'Anton', sans-serif
--font-body: 'Inter', sans-serif
--font-mono: 'Roboto Mono', monospace
```

### Design Principles
- **Dark Theme**: Modern gaming aesthetic with high contrast
- **Mobile-First**: Responsive design optimized for Nigerian smartphone users
- **Gaming Aesthetic**: Bold colors, modern typography, and dynamic elements
- **Accessibility**: WCAG 2.1 compliance with keyboard navigation support
- **Nigerian Context**: Localized design elements and language support
- **Glass Morphism**: Subtle glass effects for modern UI depth
- **Consistent Spacing**: Uniform spacing system using Tailwind's spacing scale

### Responsive Breakpoints
```css
/* Custom Breakpoints */
xs: 475px    /* Extra small devices */
sm: 640px    /* Small devices */
md: 768px    /* Medium devices */
lg: 1024px   /* Large devices */
xl: 1280px   /* Extra large devices */
2xl: 1536px  /* 2X large devices */
3xl: 1920px  /* 3X large devices */
```

### Icon System

#### Custom PoolIcons Component
The application uses a comprehensive custom icon system with 25+ pool and gaming-themed icons:

**Gaming & Pool Icons:**
- `CueStick` - Pool cue stick representation
- `PoolBall` - 8-ball pool ball with number
- `PoolTable` - Pool table with pockets and felt
- `Trophy` - Achievement and tournament trophy
- `Target` - Skill targeting and accuracy
- `Crown` - Premium and VIP features
- `Lightning` - Speed and quick actions
- `Diamond` - Premium rewards and gems
- `Fire` - Hot streaks and achievements
- `Star` - Ratings and favorites
- `Medal` - Achievements and rankings

**Functional Icons:**
- `Wallet` - Financial transactions and balance
- `Calendar` - Booking and scheduling
- `Users` - Team and crew management
- `Chart` - Analytics and statistics
- `Settings` - Configuration and preferences
- `Notification` - Alerts and updates
- `Profile` - User account management
- `Home` - Dashboard and main navigation
- `Feed` - Social activity timeline
- `Bell` - Notifications and alerts
- `Plus` - Add and create actions
- `Chat` - Communication and messaging
- `CheckCircle` - Success and completion
- `Clock` - Time and scheduling
- `Exclamation` - Warnings and important info

#### Heroicons Integration
The application also integrates Heroicons for additional UI elements:
- `ShieldCheckIcon` - Security and verification
- `ExclamationTriangleIcon` - Warnings and alerts
- `EyeIcon` - Visibility and viewing
- `CheckCircleIcon` - Success states
- `XCircleIcon` - Error states
- `ClockIcon` - Time-related features
- `ChartBarIcon` - Analytics and data
- `CogIcon` - Settings and configuration

### UI Components

#### Navigation System
- **Desktop Sidebar**: Full-width sidebar with all menu items and proper spacing
- **Tablet Navigation**: Dedicated tablet navigation component with optimized layout
- **Mobile Bottom Navigation**: Enhanced bottom navigation with hamburger menu
- **Breadcrumb Navigation**: Contextual navigation with icon support
- **Responsive Navigation**: Unified experience across all screen sizes

#### Card Components
- **Elevated Cards**: `bg-oneshot-card` with rounded corners and subtle borders
- **Glass Cards**: Semi-transparent cards with `bg-oneshot-glass` effect
- **Interactive Cards**: Hover effects and click states
- **Card Variants**: Different styles for different content types

#### Button System
- **Primary Buttons**: `bg-oneshot-primary` with high contrast text
- **Secondary Buttons**: Outlined style with border
- **Danger Buttons**: `bg-oneshot-danger` for destructive actions
- **Ghost Buttons**: Transparent with hover effects
- **Icon Buttons**: Buttons with integrated icons
- **Loading States**: Spinner and disabled states

#### Form Components
- **Input Fields**: Consistent styling with focus states
- **Validation States**: Error, success, and warning styling
- **Select Dropdowns**: Custom styled dropdowns
- **Checkboxes & Radio**: Custom styled form controls
- **File Upload**: Drag and drop file upload areas

#### Modal System
- **Overlay Modals**: Full-screen overlays with backdrop
- **Dialog Modals**: Centered modal dialogs
- **Responsive Modals**: Optimized for mobile, tablet, and desktop
- **Modal Variants**: Different sizes and styles for different use cases

#### Notification System
- **Toast Notifications**: Non-intrusive feedback system
- **Alert Banners**: Prominent notification banners
- **Badge Notifications**: Small notification badges on icons
- **Notification Bell**: Centralized notification center

#### Loading States
- **Skeleton Loaders**: Placeholder content while loading
- **Spinner Components**: Loading indicators
- **Progress Bars**: Progress indication for long operations
- **Smooth Transitions**: Fade and slide animations

### Layout System

#### Grid System
- **Responsive Grids**: CSS Grid and Flexbox layouts
- **Container Queries**: Responsive containers
- **Auto-fit Grids**: Dynamic grid sizing
- **Gap System**: Consistent spacing between elements

#### Spacing System
- **Consistent Spacing**: Tailwind's spacing scale (4px base unit)
- **Custom Spacing**: Extended spacing values (18, 88, 128)
- **Responsive Spacing**: Different spacing for different breakpoints
- **Component Spacing**: Internal component spacing standards

#### Typography Scale
- **Headline Typography**: Large, bold headlines using headline font
- **Body Typography**: Readable body text using Inter font
- **Monospace Typography**: Code and data using Roboto Mono
- **Responsive Typography**: Fluid typography scaling

### Animation & Transitions

#### Micro-interactions
- **Hover Effects**: Subtle hover animations
- **Click Feedback**: Button press animations
- **Focus States**: Keyboard navigation feedback
- **Loading Animations**: Smooth loading transitions

#### Page Transitions
- **Route Transitions**: Smooth page transitions
- **Modal Animations**: Slide and fade modal animations
- **List Animations**: Staggered list item animations
- **Card Animations**: Card hover and interaction effects

### Accessibility Features

#### Keyboard Navigation
- **Tab Order**: Logical tab sequence
- **Focus Indicators**: Clear focus states
- **Keyboard Shortcuts**: Power user shortcuts
- **Skip Links**: Navigation skip options

#### Screen Reader Support
- **ARIA Labels**: Proper labeling for screen readers
- **Semantic HTML**: Proper HTML structure
- **Alt Text**: Image descriptions
- **Live Regions**: Dynamic content announcements

#### Visual Accessibility
- **High Contrast**: Sufficient color contrast ratios
- **Text Scaling**: Responsive text sizing
- **Color Independence**: Information not conveyed by color alone
- **Motion Preferences**: Respect for reduced motion preferences

---

## UI/UX Design Specifications

### Design System Architecture

#### Component Library Structure
```
src/components/
├── common/              # Shared UI components
│   ├── Button.tsx      # Button variants and states
│   ├── Card.tsx        # Card components
│   ├── Modal.tsx       # Modal system
│   ├── Input.tsx       # Form inputs
│   ├── Toast.tsx       # Notification system
│   └── Loading.tsx     # Loading states
├── icons/              # Icon system
│   └── PoolIcons.tsx   # Custom icon library
├── navigation/         # Navigation components
│   ├── DesktopSidebar.tsx
│   ├── MobileNavigation.tsx
│   ├── TabletNavigation.tsx
│   └── Breadcrumb.tsx
└── layout/            # Layout components
    ├── Container.tsx
    ├── Grid.tsx
    └── Spacer.tsx
```

#### Design Token System
The application uses a comprehensive design token system for consistent styling:

**Color Tokens:**
- Primary colors for branding and key actions
- Semantic colors for states (success, warning, error, info)
- Neutral colors for text and backgrounds
- Extended palette for specialized use cases

**Spacing Tokens:**
- Base unit: 4px (Tailwind's default)
- Extended spacing: 18px, 88px, 128px for special layouts
- Responsive spacing that adapts to screen size

**Typography Tokens:**
- Font families: Headline, Body, Monospace
- Responsive font sizing
- Line height and letter spacing standards

**Border Radius Tokens:**
- Small: 4px (buttons, inputs)
- Medium: 8px (cards, modals)
- Large: 12px (containers, major components)

**Shadow Tokens:**
- Subtle shadows for depth
- Glass morphism effects
- Interactive state shadows

### User Experience Patterns

#### Navigation Patterns
- **Progressive Disclosure**: Information revealed as needed
- **Contextual Navigation**: Navigation adapts to current page
- **Breadcrumb Trails**: Clear navigation hierarchy
- **Quick Actions**: Frequently used actions easily accessible

#### Content Patterns
- **Card-Based Layout**: Information organized in digestible cards
- **Progressive Loading**: Content loads incrementally
- **Skeleton Screens**: Placeholder content during loading
- **Empty States**: Helpful guidance when no content exists

#### Interaction Patterns
- **Touch-Friendly**: 44px minimum touch targets
- **Hover States**: Clear feedback for interactive elements
- **Loading States**: Visual feedback for async operations
- **Error Handling**: Clear error messages and recovery options

#### Mobile-First Patterns
- **Thumb-Friendly Navigation**: Bottom navigation for easy thumb access
- **Swipe Gestures**: Natural mobile interactions
- **Pull-to-Refresh**: Standard mobile refresh pattern
- **Infinite Scroll**: Seamless content loading

### Responsive Design Strategy

#### Breakpoint Strategy
- **Mobile First**: Design starts with mobile and scales up
- **Fluid Typography**: Text scales smoothly across breakpoints
- **Flexible Grids**: Layouts adapt to available space
- **Touch Optimization**: Larger touch targets on mobile

#### Device-Specific Optimizations
- **Mobile (320px-767px)**: Bottom navigation, stacked layouts
- **Tablet (768px-1023px)**: Hybrid navigation, side-by-side content
- **Desktop (1024px+)**: Full sidebar, multi-column layouts
- **Large Desktop (1920px+)**: Expanded layouts with more content

#### Performance Considerations
- **Lazy Loading**: Images and components load as needed
- **Code Splitting**: JavaScript bundles split by route
- **Image Optimization**: Responsive images with proper sizing
- **Caching Strategy**: Efficient caching for better performance

### Accessibility Standards

#### WCAG 2.1 Compliance
- **Level AA Compliance**: Meets WCAG 2.1 AA standards
- **Color Contrast**: Minimum 4.5:1 contrast ratio
- **Keyboard Navigation**: Full keyboard accessibility
- **Screen Reader Support**: Proper ARIA labels and semantic HTML

#### Inclusive Design Principles
- **Universal Design**: Works for users with diverse abilities
- **Progressive Enhancement**: Core functionality works without JavaScript
- **Graceful Degradation**: Features degrade gracefully on older devices
- **Cultural Sensitivity**: Design considers Nigerian cultural context

### Animation & Motion Design

#### Animation Principles
- **Purposeful Motion**: Animations serve a functional purpose
- **Performance Optimized**: 60fps animations using CSS transforms
- **Reduced Motion**: Respects user's motion preferences
- **Consistent Timing**: Standardized animation durations

#### Animation Types
- **Micro-interactions**: Button presses, hover effects
- **Page Transitions**: Smooth route changes
- **Loading Animations**: Engaging loading states
- **Feedback Animations**: Success, error, and warning states

### Content Strategy

#### Information Architecture
- **Hierarchical Organization**: Clear content hierarchy
- **Progressive Disclosure**: Information revealed progressively
- **Contextual Help**: Help available when needed
- **Search and Discovery**: Easy content discovery

#### Content Guidelines
- **Clear Language**: Simple, direct communication
- **Consistent Terminology**: Standardized terms throughout
- **Localized Content**: Nigerian English and cultural context
- **Visual Hierarchy**: Clear content prioritization

### Quality Assurance

#### Design Review Process
- **Component Review**: Each component reviewed for consistency
- **Cross-Device Testing**: Testing across all target devices
- **Accessibility Testing**: Regular accessibility audits
- **Performance Testing**: Performance benchmarks and monitoring

#### User Testing
- **Usability Testing**: Regular user testing sessions
- **A/B Testing**: Testing different design approaches
- **Analytics Monitoring**: User behavior tracking
- **Feedback Integration**: User feedback incorporated into design

---

## API Endpoints

### Authentication
```
POST /api/auth/send-otp          # Send OTP to phone number
POST /api/auth/verify-otp        # Verify OTP and login
POST /api/auth/admin-login       # Admin login with key
GET  /api/auth/profile           # Get user profile
PUT  /api/auth/profile           # Update user profile
```

### Wallet Management
```
GET  /api/wallet                 # Get wallet balance
GET  /api/wallet/history         # Get transaction history
POST /api/wallet/fund            # Add funds to wallet
POST /api/wallet/withdraw        # Withdraw funds
```

### Booking System
```
GET  /api/booking/venues         # Get available venues
GET  /api/booking/venues/:id     # Get venue details
GET  /api/booking                # Get user bookings
POST /api/booking                # Create new booking
PUT  /api/booking/:id            # Update booking
DELETE /api/booking/:id          # Cancel booking
```

### Challenge System
```
GET  /api/challenge              # Get user challenges
POST /api/challenge              # Create new challenge
PUT  /api/challenge/:id/accept   # Accept challenge
PUT  /api/challenge/:id/decline  # Decline challenge
PUT  /api/challenge/:id/complete # Complete challenge
```

### Tournament Management
```
GET  /api/tournament             # Get tournaments
POST /api/tournament             # Create tournament
GET  /api/tournament/:id         # Get tournament details
POST /api/tournament/:id/register # Register for tournament
```

### Admin Feature Management
```
GET  /api/admin/features         # Get all features
POST /api/admin/features         # Create new feature
GET  /api/admin/features/:key    # Get feature details
PUT  /api/admin/features/:key    # Update feature
DELETE /api/admin/features/:key  # Delete feature
POST /api/admin/features/:key/toggle-enabled    # Toggle feature enabled status
POST /api/admin/features/:key/toggle-visibility # Toggle feature visibility
```

### Dynamic Content Management
```
GET  /api/admin/content          # Get all content
POST /api/admin/content          # Create new content
GET  /api/admin/content/:key     # Get content details
PUT  /api/admin/content/:key     # Update content
DELETE /api/admin/content/:key   # Delete content
POST /api/admin/content/:key/toggle-active # Toggle content active status
```

### App Settings Management
```
GET  /api/admin/settings         # Get all settings
POST /api/admin/settings         # Create new setting
GET  /api/admin/settings/:key    # Get setting details
PUT  /api/admin/settings/:key    # Update setting
DELETE /api/admin/settings/:key  # Delete setting
POST /api/admin/settings/:key/value # Update setting value
```

### Unified App Configuration (Frontend)
```
GET  /api/config/app             # Get complete app configuration
GET  /api/config/features        # Get enabled features for role
GET  /api/config/features/:key/check # Check if feature is enabled
GET  /api/config/content         # Get all active content
GET  /api/config/content/section/:section # Get content by section
GET  /api/config/content/key/:key # Get content by key
GET  /api/config/settings        # Get public settings
GET  /api/config/settings/:key   # Get specific setting value
```

### System
```
GET  /api/health                 # Health check endpoint
```

---

## Security & Compliance

### Authentication & Authorization
- **JWT Tokens**: Secure session management
- **OTP Verification**: Phone number-based authentication
- **Role-Based Access**: Admin, agent, attendant, user roles
- **Rate Limiting**: API abuse prevention

### Data Protection
- **Input Validation**: Comprehensive request validation
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Content sanitization
- **CSRF Protection**: Token-based protection

### Privacy & Compliance
- **Data Minimization**: Collect only necessary data
- **User Consent**: Explicit consent for data processing
- **Audit Logging**: Complete activity tracking
- **Data Retention**: Automated data cleanup policies

### Financial Security
- **Escrow System**: Secure money holding for challenges
- **Transaction Logging**: Complete financial audit trail
- **Payment Integration**: Secure payment gateway integration
- **Fraud Prevention**: Transaction monitoring and validation

---

## Recent Updates & Improvements

### Admin Feature Management System (December 2024)
The application now includes a comprehensive admin feature management system that provides complete control over app functionality and content:

#### Admin Feature Management
- **Dynamic Feature Control**: Enable/disable any app feature from admin dashboard without code changes
- **Feature Visibility Management**: Control feature visibility for different user roles (admin, agent, user)
- **Feature-Specific Settings**: Configure individual feature parameters and behavior
- **Real-time Updates**: Changes take effect immediately without app restart
- **Role-Based Access Control**: Different feature access levels based on user roles
- **Feature Categories**: Organized feature management by functional categories

#### Dynamic Content System
- **Backend Content Management**: All app content (text, images, configurations) managed from admin interface
- **Content Types**: Support for text, HTML, JSON, and media content
- **Section-Based Organization**: Content organized by app sections (home, booking, challenges, etc.)
- **Active/Inactive Toggle**: Enable/disable content without deletion
- **Content Versioning**: Track content changes and updates with audit trail
- **Frontend Integration**: Seamless content consumption via unified `/api/config` endpoints

#### App Settings Management
- **Centralized Configuration**: All app settings managed from single admin interface
- **Setting Categories**: Organized by functional areas (UI, payments, features, notifications, etc.)
- **Type-Safe Settings**: Support for boolean, string, number, and JSON setting types
- **Public/Private Settings**: Control which settings are accessible to frontend
- **Default Values**: Fallback values for all settings with validation
- **Real-time Updates**: Settings changes reflected immediately in app

#### Technical Implementation
- **Database Models**: `AdminFeatureControl`, `DynamicContent`, `AppSetting` models with full CRUD operations
- **Admin Controllers**: Dedicated controllers for feature, content, and settings management
- **Unified API**: `/api/config` endpoints for frontend to consume all configuration data
- **Admin Dashboard**: Comprehensive React-based admin interface with real-time updates
- **Frontend Hooks**: `useAdminConfig`, `useFeatureEnabled`, `useContentValue` for easy integration
- **Caching System**: Redis-based caching for optimal performance
- **Database Seeding**: Comprehensive initial data for features, content, and settings

### Responsive Design Overhaul (December 2024)
The application has undergone a comprehensive responsiveness improvement across all pages and components:

#### Navigation System Enhancements
- **Desktop Navigation**: Full sidebar with all menu items and proper spacing
- **Tablet Navigation**: Dedicated tablet navigation component with optimized layout
- **Mobile Navigation**: Enhanced bottom navigation with hamburger menu for additional items
- **Cross-Device Consistency**: Unified navigation experience across all screen sizes

#### Page-Specific Improvements
- **Challenges Page**: Responsive tab navigation, improved modal sizing, mobile-optimized layouts
- **Tournaments Page**: Enhanced grid layouts, responsive tournament cards, improved modal design
- **Crews Page**: Mobile dropdown navigation for complex tab system, responsive crew cards
- **Leaderboard Page**: Expanded container width, responsive text sizing, improved mobile experience
- **Profile Page**: Responsive stats grids, optimized mobile layouts
- **Wallet Page**: Enhanced transaction cards, responsive balance displays
- **ShotLab Page**: Responsive practice session cards, optimized mobile layouts
- **Feed Page**: Responsive post layouts, mobile-optimized social features
- **Support Page**: Responsive FAQ layouts, mobile-friendly ticket management

#### Technical Improvements
- **Responsive Breakpoints**: Consistent use of Tailwind CSS breakpoints (sm, md, lg, xl)
- **Mobile-First Design**: All components optimized for mobile with progressive enhancement
- **Tab Navigation**: Horizontal scrolling tabs with proper mobile handling
- **Modal Responsiveness**: All modals optimized for mobile, tablet, and desktop
- **Grid Layouts**: Responsive grid systems with proper spacing and sizing
- **Text Scaling**: Responsive typography across all components

#### User Experience Enhancements
- **Touch-Friendly**: All interactive elements optimized for touch devices
- **Readable Text**: Proper text sizing across all screen sizes
- **Accessible Navigation**: Easy navigation on all device types
- **Consistent Spacing**: Uniform spacing and padding across breakpoints
- **Loading States**: Responsive loading indicators and skeleton screens

---

## Future Roadmap

### Phase 1: Core Platform (Current)
- ✅ User authentication and profiles
- ✅ Venue discovery and booking
- ✅ Basic challenge system
- ✅ Wallet integration
- ✅ Mobile-responsive UI
- ✅ Comprehensive responsive design across all pages
- ✅ Advanced navigation system (desktop, tablet, mobile)
- ✅ Crew management and tournaments
- ✅ Social features (Feed, Leaderboard, ShotLab)
- ✅ Admin and management tools
- ✅ **Admin Feature Management System** - Dynamic feature control and content management
- ✅ **Dynamic Content System** - Backend-controlled content management
- ✅ **App Settings Management** - Centralized configuration system

### Phase 2: Enhanced Features
- [ ] Real-time notifications (WebSockets)
- [ ] Advanced tournament brackets (in progress)
- [ ] Social features (friends, messaging)
- [ ] Achievement system
- [ ] Enhanced leaderboards and rankings
- [ ] Payment gateway integration (Paystack, Flutterwave)
- [ ] Advanced analytics dashboard

### Phase 3: Business Expansion
- [ ] Venue owner dashboard
- [ ] Revenue sharing model
- [ ] Multi-city expansion
- [ ] Corporate partnerships
- [ ] Mobile app (React Native)

### Phase 4: Advanced Features
- [ ] AI-powered matchmaking
- [ ] Live streaming integration
- [ ] Virtual reality support
- [ ] International expansion
- [ ] Blockchain integration

### Technical Improvements
- [ ] Microservices architecture
- [ ] Real-time database (Redis)
- [ ] CDN integration
- [ ] Advanced analytics
- [ ] Machine learning features

---

## Conclusion

ONESHOT represents a comprehensive solution for the Nigerian pool gaming market, combining modern web technologies with local market needs. The platform's modular architecture, robust security measures, and user-centric design position it for successful deployment and future growth.

### Current State (December 2024)
The application has reached a mature state with:
- **Complete Responsive Design**: All pages optimized for mobile, tablet, and desktop
- **Advanced Navigation System**: Multi-level navigation with device-specific optimizations
- **Comprehensive Feature Set**: Full suite of gaming, social, and management features
- **Production-Ready Architecture**: Scalable backend with robust API design
- **Modern Frontend**: React-based UI with TypeScript and responsive design

### Key Achievements
- **Cross-Device Compatibility**: Seamless experience across all screen sizes
- **User-Centric Design**: Mobile-first approach optimized for Nigerian users
- **Scalable Architecture**: Laravel backend with PostgreSQL database
- **Modern Tech Stack**: React 18, TypeScript, Tailwind CSS, TanStack Query
- **Comprehensive Features**: Authentication, bookings, challenges, tournaments, crews, social features
- **Admin Feature Management**: Complete control over app functionality without code changes
- **Dynamic Content System**: Backend-managed content for maximum flexibility
- **Centralized Configuration**: Unified settings management across all app components

### Technical Excellence
The platform demonstrates technical excellence through:
- **Responsive Design**: Comprehensive mobile, tablet, and desktop optimization
- **Performance**: Optimized loading states and efficient data fetching with caching
- **Security**: Robust authentication and data protection measures
- **Maintainability**: Clean code architecture with TypeScript and modern patterns
- **Scalability**: Database design and API architecture ready for growth
- **Admin System**: Dynamic feature management with real-time updates
- **Content Management**: Flexible content system with versioning and audit trails
- **Configuration Management**: Type-safe settings with role-based access control

### Design System Excellence
The application features a comprehensive design system including:
- **Custom Icon Library**: 25+ pool and gaming-themed icons with consistent styling
- **Design Token System**: Comprehensive color, spacing, typography, and component tokens
- **Component Library**: Reusable UI components with consistent behavior and styling
- **Responsive Architecture**: Mobile-first design with device-specific optimizations
- **Accessibility Standards**: WCAG 2.1 AA compliance with inclusive design principles
- **Animation System**: Purposeful motion design with performance optimization
- **Quality Assurance**: Comprehensive design review and testing processes

With its focus on community building, competitive gaming, seamless transactions, and exceptional user experience across all devices, ONESHOT is positioned to become the leading digital platform for pool enthusiasts in Nigeria and beyond.

---

*Last Updated: December 2024*
*Version: 2.2.0*
*Document Status: Production Ready - Admin Feature Management System Complete*
