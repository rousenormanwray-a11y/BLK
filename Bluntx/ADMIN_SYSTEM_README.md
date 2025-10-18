# ONESHOT Admin System - Complete Feature Management

## Overview

The ONESHOT Admin System provides comprehensive control over all app features, dynamic content, and settings. Admins can enable/disable features, manage content, and configure app settings without code changes.

## 🚀 Features

### ✅ Admin Feature Management
- **19 Features** with enable/disable controls
- **Role-based permissions** (user, admin, attendant, agent)
- **Feature categories** (core, gaming, social, admin, advanced, payment, support)
- **Real-time toggles** for features and visibility
- **Feature-specific settings** and configuration

### ✅ Dynamic Content System
- **33 Content items** across multiple sections
- **Content types**: text, HTML, JSON, image URLs, links
- **Sections**: landing, branding, navigation, dashboard, booking, challenge, tournament, crew, wallet, error, support, promo
- **Active/inactive toggles** for content management
- **Metadata support** for styling and configuration

### ✅ App Settings Management
- **24 Settings** across multiple categories
- **Setting types**: boolean, string, number, JSON, color, file
- **Public/private settings** for frontend access
- **Editable/readonly settings** for admin control
- **Category organization** (app, features, ui, security, payment, notifications, analytics)

## 🏗️ Architecture

### Backend Components

#### Models
- `AdminFeatureControl` - Feature management with enable/disable controls
- `DynamicContent` - Dynamic content with sections and types
- `AppSetting` - Application settings with type validation

#### Services
- `AdminSystemService` - Central service for admin operations
- Caching support for performance
- Role-based feature access
- Content processing by type

#### Controllers
- `AdminDashboardController` - Main admin dashboard
- `FeatureManagementController` - Feature CRUD operations
- `ContentManagementController` - Content CRUD operations
- `AppSettingsController` - Settings CRUD operations
- `AppConfigController` - Frontend configuration API

#### API Endpoints

**Admin Endpoints** (Admin only):
```
GET    /api/admin/dashboard              # Admin dashboard data
GET    /api/admin/features               # All features
POST   /api/admin/features               # Create feature
PUT    /api/admin/features/{key}         # Update feature
POST   /api/admin/features/{key}/toggle-enabled    # Toggle feature
POST   /api/admin/features/{key}/toggle-visibility # Toggle visibility
GET    /api/admin/content                # All content
POST   /api/admin/content                # Create content
PUT    /api/admin/content/{key}          # Update content
POST   /api/admin/content/{key}/toggle-active      # Toggle content
GET    /api/admin/settings               # All settings
POST   /api/admin/settings/{key}/value   # Update setting value
```

**Frontend Endpoints** (Public):
```
GET    /api/config/app                   # Complete app configuration
GET    /api/config/features              # Enabled features for role
GET    /api/config/features/{key}/check  # Check specific feature
GET    /api/config/content               # All active content
GET    /api/config/content/section/{section}  # Content by section
GET    /api/config/content/key/{key}     # Content by key
GET    /api/config/settings              # Public settings
GET    /api/config/settings/{key}        # Specific setting
```

### Frontend Components

#### React Hooks
- `useAdminConfig()` - Main hook for admin configuration
- `useContentSection()` - Hook for content sections
- `useContentValue()` - Hook for specific content
- `useFeatureEnabled()` - Hook for feature checking
- `useAppSetting()` - Hook for app settings

#### React Components
- `DynamicContent` - Render dynamic content with fallbacks
- `DynamicText` - Text content component
- `DynamicHTML` - HTML content component
- `DynamicJSON` - JSON content component
- `DynamicComponent` - Component content renderer
- `DynamicContentSection` - Section-based content renderer
- `FeatureGate` - Conditional rendering based on features
- `MultiFeatureGate` - Multiple feature checking
- `FeatureNavItem` - Navigation with feature checking

#### Services
- `adminService` - Frontend service for admin operations
- Caching support for performance
- Error handling with fallbacks
- Type-safe interfaces

## 📊 Database Schema

### admin_feature_controls
```sql
- id (primary key)
- feature_key (unique)
- feature_name
- description
- is_enabled (boolean)
- is_visible (boolean)
- permissions (JSON array)
- settings (JSON object)
- category (string)
- sort_order (integer)
- icon (string)
- color (string)
- updated_by (foreign key to users)
- timestamps
```

### dynamic_content
```sql
- id (primary key)
- content_key (unique)
- content_type (text, html, json, image_url, link)
- section (string)
- title (string)
- content (text)
- description (text)
- is_active (boolean)
- metadata (JSON object)
- sort_order (integer)
- updated_by (foreign key to users)
- timestamps
```

### app_settings
```sql
- id (primary key)
- setting_key (unique)
- setting_name
- description
- setting_type (boolean, string, number, json, color, file)
- setting_value (text)
- default_value (text)
- options (JSON object)
- category (string)
- is_public (boolean)
- is_editable (boolean)
- sort_order (integer)
- updated_by (foreign key to users)
- timestamps
```

## 🎯 Usage Examples

### Backend Usage

#### Check if feature is enabled
```php
$adminService = new AdminSystemService();
$isEnabled = $adminService->isFeatureEnabled('wallet_system', 'user');
```

#### Get dynamic content
```php
$heroTitle = $adminService->getContentValue('landing_hero_title', 'Default Title');
$landingContent = $adminService->getContentBySection('landing');
```

#### Get app settings
```php
$appName = $adminService->getSettingValue('app_name', 'ONESHOT');
$primaryColor = $adminService->getSettingValue('theme_color_primary', '#00FF66');
```

### Frontend Usage

#### Using React Hooks
```tsx
import { useAdminConfig, useContentValue, useFeatureEnabled } from '../hooks/useAdminConfig';

function MyComponent() {
  const { config, isFeatureEnabled } = useAdminConfig();
  const { value: heroTitle } = useContentValue('landing_hero_title', 'Default Title');
  const { enabled: walletEnabled } = useFeatureEnabled('wallet_system');

  return (
    <div>
      <h1>{heroTitle}</h1>
      {walletEnabled && <WalletComponent />}
    </div>
  );
}
```

#### Using Components
```tsx
import DynamicContent, { DynamicContentSection } from '../components/common/DynamicContent';
import FeatureGate from '../components/common/FeatureGate';

function MyPage() {
  return (
    <div>
      <DynamicContent 
        contentKey="landing_hero_title" 
        defaultValue="Default Title"
        className="text-2xl font-bold"
      />
      
      <FeatureGate featureKey="wallet_system">
        <WalletComponent />
      </FeatureGate>
      
      <DynamicContentSection section="dashboard">
        {(content) => (
          <div>
            {content.map(item => (
              <div key={item.key}>{item.content}</div>
            ))}
          </div>
        )}
      </DynamicContentSection>
    </div>
  );
}
```

## 🔧 Admin Dashboard

### Access
Navigate to `/admin-dashboard` (admin users only)

### Features
- **Overview Tab**: System statistics and status
- **Features Tab**: Enable/disable features with real-time toggles
- **Content Tab**: Manage dynamic content with active/inactive toggles
- **Settings Tab**: Configure app settings with type-specific inputs
- **Analytics Tab**: System analytics (coming soon)

### Key Capabilities
- ✅ Toggle feature enabled/disabled status
- ✅ Toggle feature visibility
- ✅ Toggle content active/inactive status
- ✅ Update setting values with type validation
- ✅ Search and filter by category
- ✅ Real-time updates without page refresh
- ✅ Audit trail with admin tracking

## 📈 Seeded Data

### Features (19 total)
- **Core**: user_authentication, wallet_system, booking_system
- **Gaming**: challenge_system, tournament_system, leaderboard_system
- **Social**: crew_system, feed_system, shotlab_system
- **Admin**: admin_dashboard, attendant_console, agent_dashboard
- **Advanced**: qr_bonus_system, gamification_system, notification_system
- **Payment**: payment_integration, escrow_system
- **Support**: support_system, analytics_system

### Content (33 total)
- **Landing**: hero_title, hero_subtitle, cta_button
- **Branding**: app_name, app_slogan
- **Navigation**: nav_home, nav_booking, nav_challenges, etc.
- **Dashboard**: welcome, wallet_balance, quick_actions
- **Booking**: calendar_title, success_message
- **Challenge**: title, pick_opponent
- **Tournament**: list_title, register_button
- **Crew**: home_title, create_button
- **Wallet**: fund_text, choose_amount
- **Error**: network_down, retry_button
- **Support**: help_headline, contact_button
- **Promo**: banner, testimonials

### Settings (24 total)
- **App**: app_name, app_slogan, app_version, maintenance_mode
- **Features**: registration_enabled, booking_enabled, challenges_enabled, etc.
- **UI**: theme_color_primary, theme_color_secondary, theme_color_danger, default_language
- **Security**: otp_expiry_minutes, max_login_attempts, session_timeout_hours
- **Payment**: min_stake_amount, max_stake_amount, transaction_fee_percentage
- **Notifications**: push_notifications_enabled, sms_notifications_enabled, email_notifications_enabled
- **Analytics**: analytics_enabled, data_retention_days

## 🚀 Getting Started

### 1. Run Migrations
```bash
php artisan migrate
```

### 2. Seed Data
```bash
php artisan db:seed --class=ComprehensiveAdminSeeder
```

### 3. Test System
```bash
php simple-test.php
```

### 4. Access Admin Dashboard
Navigate to `/admin-dashboard` and start managing features and content!

## 🔒 Security

- **Admin-only access** to management endpoints
- **Role-based permissions** for features
- **Input validation** on all admin operations
- **Audit logging** for all changes
- **CSRF protection** on all forms
- **Rate limiting** on API endpoints

## 📱 Frontend Integration

### Dynamic Content
Replace hardcoded text with `<DynamicContent>` components:
```tsx
// Before
<h1>Welcome to ONESHOT</h1>

// After
<DynamicContent contentKey="landing_hero_title" defaultValue="Welcome to ONESHOT" />
```

### Feature Gates
Wrap features with `<FeatureGate>` components:
```tsx
// Before
<WalletComponent />

// After
<FeatureGate featureKey="wallet_system">
  <WalletComponent />
</FeatureGate>
```

### App Configuration
Use the `useAdminConfig` hook for app-wide configuration:
```tsx
const { config } = useAdminConfig();
const primaryColor = config?.ui?.primary_color || '#00FF66';
```

## 🎉 Benefits

1. **No Code Changes**: Update content and features without deployments
2. **Real-time Control**: Enable/disable features instantly
3. **A/B Testing**: Easy feature toggling for experiments
4. **Content Management**: Update text, colors, and settings from admin panel
5. **Role-based Access**: Different features for different user types
6. **Performance**: Caching and optimized queries
7. **Scalability**: Easy to add new features and content
8. **Maintenance**: Centralized configuration management

## 🔮 Future Enhancements

- [ ] Content versioning and rollback
- [ ] Scheduled content publishing
- [ ] Multi-language content support
- [ ] Advanced analytics dashboard
- [ ] Content templates and presets
- [ ] Bulk operations for content and features
- [ ] API rate limiting and usage analytics
- [ ] Content approval workflows

---

**🎯 The ONESHOT Admin System is now fully operational and ready for production use!**

All features, content, and settings can be managed through the admin dashboard without any code changes. The system provides complete flexibility and control over the application's behavior and appearance.
