# 🔐 Login Test Guide

## Current Status
✅ **Server Running**: http://localhost:3000  
✅ **Test Accounts Created**: 3 test users available  
✅ **Development Mode**: Enabled with debugging  
✅ **No Linting Errors**: Code compiles successfully  

## 🧪 How to Test Login

### **Step 1: Open the Application**
1. Go to: `http://localhost:3000`
2. You should see the ONESHOT landing page
3. Look for the **yellow development banner** at the top

### **Step 2: Access Login Page**
1. Click **"Enter the Game"** button
2. You should see the login page with phone number input
3. **Look for test account buttons** at the bottom (in development mode)

### **Step 3: Test Account Login**
1. **Scroll down** to see the test account section
2. Click any test account button:
   - 🎯 **Test Champion** (08012345678)
   - 👑 **Demo Shooter** (08087654321)  
   - 🎱 **Rookie** (08011111111)
3. Phone and OTP should auto-fill
4. Click **"Verify Code"**
5. Should redirect to dashboard

### **Step 4: Manual Login Test**
1. Enter any test phone: `08012345678`
2. Click **"Send Code"**
3. Enter test OTP: `123456`
4. Click **"Verify Code"**
5. Should redirect to dashboard

## 🔍 Debug Information

### **Check Browser Console**
Open Developer Tools (F12) → Console tab and look for:
```
🔍 Login component mounted
🧪 Development mode check: {NODE_ENV: "development", hostname: "localhost", isDev: true}
🧪 Development mode: true
🧪 Test users available: 3
```

### **Expected Console Logs**
When using test accounts:
```
🧪 Test account selected: Test Champion
🔑 Login: Verifying OTP: 123456 for phone: 08012345678
🧪 Login: Test OTP verified for test user: Test Champion
✅ Login: Test login successful
🚀 Login: Redirecting to dashboard
```

## 🚨 Troubleshooting

### **If Test Accounts Don't Appear**
- Check if yellow development banner is visible
- Verify console shows `🧪 Development mode: true`
- Ensure you're on `localhost:3000`

### **If Login Fails**
- Check browser console for error messages
- Verify test OTP is `123456`
- Try different test phone numbers

### **If Server Not Running**
```bash
cd /home/richtuffs/Desktop/oneshot/Bluntx/oneshot-frontend
npm start
```

## 📱 Test Account Details

| Account | Phone | OTP | Email | Nickname |
|---------|-------|-----|-------|----------|
| Test Champion | 08012345678 | 123456 | test@oneshot.com | Test Champion |
| Demo Shooter | 08087654321 | 123456 | demo@oneshot.com | Demo Shooter |
| Rookie | 08011111111 | 123456 | newbie@oneshot.com | Rookie |

## 🎯 Expected Flow
1. **Landing Page** → Click "Enter the Game"
2. **Login Page** → Click test account button OR enter phone manually
3. **OTP Page** → Use `123456` as OTP
4. **Dashboard** → Successfully logged in

---

**Ready to test! The login should work with the test accounts.** 🚀
