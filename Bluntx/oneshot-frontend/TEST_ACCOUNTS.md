# 🧪 Test Accounts Guide

## Quick Testing Setup

The ONESHOT app now includes test accounts for easy development and testing. These are only available in development mode.

## 🚀 How to Use Test Accounts

### 1. **Development Mode Indicator**
- A yellow banner at the top shows "🧪 DEVELOPMENT MODE - Test accounts available"
- This only appears when running locally (localhost:3000)

### 2. **Test Account Buttons**
- Available on both Login and Signup pages
- Click any test account button to auto-fill phone and OTP
- No need to wait for SMS or enter codes manually

### 3. **Available Test Accounts**

| Account | Phone | Email | Nickname | Avatar | Cue | Skill Level |
|---------|-------|-------|----------|--------|-----|-------------|
| **Test Champion** | 08012345678 | test@oneshot.com | Test Champion | 🎯 | Pro | Advanced |
| **Demo Shooter** | 08087654321 | demo@oneshot.com | Demo Shooter | 👑 | Elite | Expert |
| **Rookie** | 08011111111 | newbie@oneshot.com | Rookie | 🎱 | Beginner | Beginner |

### 4. **Universal Test OTP**
- **Test OTP Code**: `123456`
- Works for all test accounts
- No need to check SMS

## 🔄 Testing Flow

### **Login Flow**:
1. Go to Login page
2. Click any test account button (e.g., "🎯 Test Champion (08012345678)")
3. Phone and OTP are auto-filled
4. Click "Verify Code"
5. Redirected to Dashboard

### **Signup Flow**:
1. Go to Signup page
2. Click any test account button
3. Phone and OTP are auto-filled
4. Click "Verify Code"
5. Redirected to Onboarding (pre-filled with test data)

### **Onboarding Flow**:
1. Test account data is pre-filled:
   - Email and phone from test account
   - Nickname, avatar, and cue preferences
2. Complete remaining steps (calibration)
3. Redirected to Dashboard

## 🎯 Console Logs

All test account actions are logged to the browser console:

```
🧪 Test account selected: Test Champion
🔑 Login: Verifying OTP: 123456 for phone: 08012345678
🧪 Login: Test OTP verified for test user: Test Champion
✅ Login: Test login successful
🚀 Login: Redirecting to dashboard
```

## 🛠️ Development Features

- **Test Session Storage**: Test accounts create sessions in localStorage
- **Pre-filled Data**: Onboarding automatically fills with test user data
- **Console Logging**: Detailed logs for debugging
- **Development Only**: Test features only work in development mode

## 🔧 Manual Testing

You can also manually test by:
1. Entering any test phone number (08012345678, 08087654321, 08011111111)
2. Using the test OTP: `123456`
3. The system will recognize it as a test account

## 🚨 Production Safety

- Test accounts are **automatically disabled** in production
- Development mode detection prevents test features from appearing
- No test data is sent to production servers

---

**Happy Testing! 🎱**
