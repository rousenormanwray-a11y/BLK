# 🎯 ONESHOT Feature Testing Guide

## 🚀 **Complete Feature Testing Checklist**

Your ONESHOT application is running at **http://localhost:3000**. Follow this guide to test all features systematically.

---

## 🔐 **1. AUTHENTICATION SYSTEM**

### **Test Login Flow:**
1. **Open**: http://localhost:3000
2. **Expected**: Landing page or redirect to login
3. **Test Phone Login**:
   - Enter phone number: `08012345678`
   - Enter OTP: `123456` (test OTP)
   - Should redirect to dashboard

### **Test User Roles:**
- **Admin**: Access to admin panel
- **Agent**: Agent dashboard
- **Attendant**: Attendant dashboard  
- **User**: Regular user dashboard

### **Test Protected Routes:**
- Try accessing `/admin` without login
- Should redirect to login page

---

## 📍 **2. LOCATION SERVICES**

### **Test Nearby Players:**
1. **Navigate to**: Location tab or `/location`
2. **Expected**: List of nearby players
3. **Sample Data**: Should show 3 players (PoolMaster, CueKing, Shark)
4. **Test Features**:
   - Send friend request
   - Block user
   - View player profile

### **Test Nearby Venues:**
1. **Navigate to**: Venues section
2. **Expected**: List of nearby venues
3. **Sample Data**: Should show 3 venues (Lagos Pool Hall, Ikeja Sports Center, Victoria Island Club)
4. **Test Features**:
   - View venue details
   - Check availability
   - Get directions

### **Test Location Privacy:**
1. **Navigate to**: Location Privacy settings
2. **Test**: Toggle location sharing
3. **Test**: Set visibility radius

---

## 🎯 **3. SHOTLAB TRAINING SYSTEM**

### **Test Drill Categories:**
1. **Navigate to**: ShotLab tab
2. **Expected**: 6 categories displayed
   - Potting (12 drills)
   - Safety (8 drills)
   - Position (10 drills)
   - Break (6 drills)
   - Advanced (15 drills)
   - Competition (9 drills)

### **Test Drill Execution:**
1. **Select a category**: Click on any category
2. **Browse drills**: View available drills
3. **Test Purchase**: Try purchasing a premium drill
4. **Test Execution**: Start a drill
5. **Test Scoring**: Complete drill and submit score

### **Test Progress Tracking:**
1. **Check Progress**: View user progress
2. **Test Achievements**: Check unlocked achievements
3. **Test Leaderboards**: View category rankings

---

## 🏆 **4. TOURNAMENT SYSTEM**

### **Test Tournament Management:**
1. **Navigate to**: Tournaments section
2. **Test Create Tournament**:
   - Set tournament name
   - Choose format (8-ball, 9-ball, etc.)
   - Set entry fee
   - Configure prizes
3. **Test Registration**: Register for tournaments
4. **Test Bracket View**: View tournament brackets

### **Test Live Scoring:**
1. **Start a match**: Begin tournament match
2. **Test Scoring**: Record match scores
3. **Test Results**: View match results
4. **Test Bracket Update**: See bracket progression

### **Test Tournament Analytics:**
1. **View Statistics**: Check tournament stats
2. **Test Performance**: View player performance
3. **Test Prize Distribution**: Check prize calculations

---

## 🎮 **5. CHALLENGE SYSTEM**

### **Test PvP Challenges:**
1. **Navigate to**: Challenges section
2. **Test Create Challenge**:
   - Select opponent
   - Set stake amount
   - Choose challenge type
   - Add insurance (MatchGuard)
3. **Test Accept Challenge**: Accept incoming challenges
4. **Test Counter Offers**: Make counter offers

### **Test Challenge Verification:**
1. **Test Attendant Verification**: Verify match results
2. **Test Dispute System**: Create disputes if needed
3. **Test Escrow System**: Check fund management

### **Test Trust Ranking:**
1. **View Trust Scores**: Check player trust ratings
2. **Test Trust Factors**: See what affects trust score

---

## 👥 **6. SOCIAL FEATURES**

### **Test Friends System:**
1. **Navigate to**: Friends section
2. **Test Add Friends**: Send friend requests
3. **Test Accept Requests**: Accept incoming requests
4. **Test Friend List**: View friends list
5. **Test Block Users**: Block unwanted users

### **Test Chat System:**
1. **Navigate to**: Chat section
2. **Test Send Messages**: Send messages to friends
3. **Test Real-time**: Check real-time message delivery
4. **Test Group Chats**: Create group conversations

### **Test User Profiles:**
1. **View Profile**: Check user profile page
2. **Test Edit Profile**: Update profile information
3. **Test Privacy Settings**: Adjust privacy controls

---

## 💰 **7. WALLET & PAYMENT SYSTEM**

### **Test Wallet Interface:**
1. **Navigate to**: Wallet section
2. **View Balance**: Check current balance
3. **Test Transaction History**: View past transactions
4. **Test Top-up**: Add funds to wallet

### **Test Payment Processing:**
1. **Test Paystack**: Try Paystack payment
2. **Test Flutterwave**: Try Flutterwave payment
3. **Test Monnify**: Try Monnify payment
4. **Test Withdrawal**: Request withdrawal

### **Test Escrow System:**
1. **Test Challenge Escrow**: Check challenge fund holding
2. **Test Tournament Escrow**: Check tournament fund management

---

## 🏢 **8. ADMIN SYSTEM**

### **Test Admin Dashboard:**
1. **Login as Admin**: Use admin test account
2. **Navigate to**: `/admin`
3. **Test User Management**: View and manage users
4. **Test Feature Management**: Enable/disable features
5. **Test Content Management**: Manage dynamic content
6. **Test Settings**: Configure app settings

### **Test Analytics:**
1. **View System Stats**: Check system performance
2. **Test User Analytics**: View user statistics
3. **Test Revenue Analytics**: Check financial metrics
4. **Test Fraud Detection**: Monitor fraud alerts

---

## 🏪 **9. SHOP SYSTEM**

### **Test Product Catalog:**
1. **Navigate to**: Shop section
2. **Browse Products**: View available items
3. **Test Categories**: Filter by product categories
4. **Test Search**: Search for specific products

### **Test Purchase Flow:**
1. **Add to Cart**: Add items to cart
2. **Test Checkout**: Complete purchase
3. **Test Payment**: Process payment
4. **Test Order History**: View past orders

---

## 🎁 **10. QR BONUS SYSTEM**

### **Test QR Scanner:**
1. **Navigate to**: QR Scanner
2. **Test Scan**: Scan QR codes
3. **Test Bonus**: Receive bonus rewards
4. **Test Fraud Detection**: Check fraud prevention

---

## 📰 **11. FEED SYSTEM**

### **Test Social Feed:**
1. **Navigate to**: Feed section
2. **Test Create Post**: Create new posts
3. **Test Engagement**: Like, comment, share
4. **Test Feed Updates**: Check real-time updates

---

## 🎪 **12. CREW SYSTEM**

### **Test Crew Management:**
1. **Navigate to**: Crews section
2. **Test Create Crew**: Create new crew
3. **Test Invite Members**: Invite friends to crew
4. **Test Crew Tournaments**: Join crew competitions

---

## 🔍 **TESTING CHECKLIST**

### **✅ Basic Functionality:**
- [ ] Application loads without errors
- [ ] Navigation works between sections
- [ ] Authentication flow works
- [ ] No console errors in browser

### **✅ Data Display:**
- [ ] Sample data displays correctly
- [ ] No "map is not a function" errors
- [ ] Images and icons load properly
- [ ] Responsive design works on mobile

### **✅ Interactive Features:**
- [ ] Buttons and forms work
- [ ] Modals and popups function
- [ ] Real-time updates work
- [ ] API calls succeed

### **✅ Error Handling:**
- [ ] Graceful error messages
- [ ] Loading states display
- [ ] Network errors handled
- [ ] Validation works

---

## 🚨 **COMMON ISSUES TO WATCH FOR:**

1. **API Connection Errors**: Check if backend is running
2. **Authentication Issues**: Verify login flow
3. **Data Loading Problems**: Check API responses
4. **UI/UX Issues**: Test on different screen sizes
5. **Performance Issues**: Check loading times

---

## 📱 **MOBILE TESTING:**

1. **Test Responsive Design**: Check on mobile devices
2. **Test Touch Interactions**: Verify touch gestures
3. **Test Mobile Navigation**: Check mobile menu
4. **Test Mobile Performance**: Check loading speed

---

## 🎯 **SUCCESS CRITERIA:**

### **✅ Application is working if:**
- All major sections load without errors
- Sample data displays correctly
- Interactive features respond
- Navigation works smoothly
- No critical console errors
- Mobile experience is good

### **❌ Issues to report:**
- Pages not loading
- Data not displaying
- Buttons not working
- Console errors
- Mobile layout problems
- Performance issues

---

## 🚀 **NEXT STEPS AFTER TESTING:**

1. **Report Issues**: Note any problems found
2. **Test Edge Cases**: Try unusual user actions
3. **Performance Check**: Test with multiple users
4. **Security Check**: Test authentication security
5. **Deployment Prep**: Prepare for production

**Happy Testing! 🎯🏆**
