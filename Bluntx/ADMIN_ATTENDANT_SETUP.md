# 👑 Admin & Attendant User Setup

## Overview
This document outlines the admin and attendant user accounts that have been created for testing and development purposes.

## Test Accounts Created

### 👑 Admin Users
- **Phone**: `08099999999`
- **Email**: `admin@oneshot.com`
- **Nickname**: `System Admin`
- **Role**: `admin`
- **Avatar**: `👑`
- **Access**: Full system access, user management, venue management, analytics

### 🏢 Attendant Users
- **Phone**: `08088888888`
- **Email**: `attendant@oneshot.com`
- **Nickname**: `Venue Attendant`
- **Role**: `attendant`
- **Avatar**: `🏢`
- **Access**: Table management, check-ins, tournament management, venue operations

### 🏪 Agent Users
- **Phone**: `08077777777`
- **Email**: `agent@oneshot.com`
- **Nickname**: `Venue Agent`
- **Role**: `agent`
- **Avatar**: `🏪`
- **Access**: Venue dashboard, booking management, revenue tracking, venue analytics

## How to Login

### Method 1: Quick Login via Test Accounts Page
1. Navigate to `/test-accounts` (only available in development mode)
2. Click the "Login" button for any test account
3. Use OTP: `123456`
4. You'll be automatically redirected to the appropriate dashboard

### Method 2: Manual Login
1. Go to `/login` or `/auth/login`
2. Enter the phone number for the desired account:
   - Admin: `08099999999`
   - Attendant: `08088888888`
   - Agent: `08077777777`
3. Use OTP: `123456`
4. You'll be redirected based on your role:
   - Admin → `/admin`
   - Attendant → `/attendant`
   - Agent → `/agent`

## Role-Based Redirects

The system automatically redirects users to the appropriate dashboard based on their role:

- **Regular Users** (`user`) → `/dashboard`
- **Admin Users** (`admin`) → `/admin`
- **Attendant Users** (`attendant`) → `/attendant`
- **Agent Users** (`agent`) → `/agent`

## Quick Access Features

### Dashboard Integration
- Admin, attendant, and agent users see a "Quick Access" card on their dashboard
- One-click access to their respective management panels
- Only visible in development mode

### Navigation Integration
- Admin and attendant links are available in the mobile "More" menu
- Desktop sidebar includes admin and attendant navigation
- Tablet navigation includes all management tools

## Development Mode Features

### Test Accounts Page
- Comprehensive test accounts overview
- Quick login buttons for all account types
- Role-based access information
- Development mode instructions

### Enhanced Login Page
- Test accounts link (development mode only)
- Quick login functionality
- Role-based redirect handling

## Security Notes

- **Development Only**: Test accounts are only available in development mode
- **Universal OTP**: All test accounts use the same OTP (`123456`)
- **No Real Authentication**: These are mock accounts for testing purposes
- **Role-Based Access**: Each account type has appropriate permissions

## File Changes Made

### 1. Test Account Service (`testAccount.ts`)
- Added `role` field to `TestUser` interface
- Created admin, attendant, and agent test users
- Added helper functions for role-based user retrieval

### 2. Authentication Context (`AuthContext.tsx`)
- Updated to handle user roles properly
- Role-based session management

### 3. Login Component (`Login.tsx`)
- Added role-based redirect logic
- Quick login functionality from test accounts page
- Development mode test accounts link

### 4. Test Accounts Component (`TestAccounts.tsx`)
- New component for displaying all test accounts
- Quick login functionality
- Role-based access information

### 5. App Routes (`App.tsx`)
- Added `/test-accounts` route
- Imported TestAccounts component

### 6. Dashboard Component (`Dashboard.tsx`)
- Added quick access card for admin/staff users
- Role-based navigation buttons

## Usage Instructions

### For Developers
1. Use the test accounts page for quick access to different user types
2. Test role-based functionality with appropriate accounts
3. Verify navigation and access controls work correctly

### For Testing
1. Test admin panel functionality with admin account
2. Test attendant console with attendant account
3. Test agent dashboard with agent account
4. Verify regular user experience with user accounts

## Future Enhancements

- Real authentication system integration
- Role-based permissions and access control
- Admin user management interface
- Venue-specific attendant accounts
- Multi-venue agent support

---

*Created: December 2024*
*Status: Development Ready*
*Environment: Development Mode Only*
