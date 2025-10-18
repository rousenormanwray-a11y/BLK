# 🎯 ONESHOT Application Testing Guide

## 🚀 Quick Start

### Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **Health Check**: http://localhost:8000/api/health

### Test User Credentials
- **Email**: test@example.com
- **Password**: password
- **Phone**: +1234567890
- **Nickname**: TestPlayer

## 🧪 Testing the Fixed Components

### 1. NearbyPlayers Component
**Location**: Navigate to the Location/Nearby Players section

**What to Test:**
- ✅ **No More Map Errors**: The component should load without `nearbyPlayers.map is not a function` errors
- ✅ **Real Data Display**: Should show 3 nearby players (PoolMaster, CueKing, Shark)
- ✅ **Venue Data**: Should display 3 mock venues with details
- ✅ **Interactive Features**: 
  - Send friend requests to nearby players
  - Block users functionality
  - Location settings and radius adjustment

**Expected Data:**
- **Nearby Players**: 3 test users with public locations
- **Nearby Venues**: 3 mock venues (Pool Palace, Billiards Bar, Cue Sports Center)

### 2. ShotLab Component
**Location**: Navigate to the ShotLab/Training section

**What to Test:**
- ✅ **No More Map Errors**: The component should load without `categories.map is not a function` errors
- ✅ **Categories Display**: Should show 6 drill categories with progress
- ✅ **Drills List**: Should display 5 sample drills across different categories
- ✅ **Interactive Features**:
  - Purchase premium drills
  - Submit drill results
  - View progress tracking

**Expected Data:**
- **Categories**: 6 categories (Potting, Positioning, Safety, Break Shot, Defensive Play, Advanced)
- **Drills**: 5 sample drills (2 potting, 1 positioning, 1 safety, 1 break)

## 🔧 Backend API Testing

### Test API Endpoints Directly

#### ShotLab APIs
```bash
# Get categories
curl -H "Authorization: Bearer 1|IBxqucb2qXPaFWCmYoO6UTWgUWafnjTAeuwBizitebe7b1e7" \
     http://localhost:8000/api/shotlab/categories

# Get drills
curl -H "Authorization: Bearer 1|IBxqucb2qXPaFWCmYoO6UTWgUWafnjTAeuwBizitebe7b1e7" \
     http://localhost:8000/api/shotlab/drills

# Get drills by category
curl -H "Authorization: Bearer 1|IBxqucb2qXPaFWCmYoO6UTWgUWafnjTAeuwBizitebe7b1e7" \
     "http://localhost:8000/api/shotlab/drills?category=potting"
```

#### Location APIs
```bash
# Get nearby venues
curl -H "Authorization: Bearer 1|IBxqucb2qXPaFWCmYoO6UTWgUWafnjTAeuwBizitebe7b1e7" \
     "http://localhost:8000/api/location/nearby-venues?lat=6.5244&lng=3.3792&radius=5"

# Get nearby players
curl -H "Authorization: Bearer 1|IBxqucb2qXPaFWCmYoO6UTWgUWafnjTAeuwBizitebe7b1e7" \
     "http://localhost:8000/api/location/nearby-players?lat=6.5244&lng=3.3792&radius=5"
```

#### Notification APIs
```bash
# Get notifications
curl -H "Authorization: Bearer 1|IBxqucb2qXPaFWCmYoO6UTWgUWafnjTAeuwBizitebe7b1e7" \
     http://localhost:8000/api/notifications

# Send test notification
curl -X POST -H "Authorization: Bearer 1|IBxqucb2qXPaFWCmYoO6UTWgUWafnjTAeuwBizitebe7b1e7" \
     http://localhost:8000/api/notifications/test
```

## 🎮 Interactive Testing Scenarios

### Scenario 1: Test Nearby Players Feature
1. Open http://localhost:3000
2. Navigate to Location/Nearby Players
3. Verify 3 nearby players are displayed
4. Try sending a friend request to "PoolMaster"
5. Try blocking "CueKing"
6. Adjust the search radius and verify results update

### Scenario 2: Test ShotLab Training
1. Navigate to ShotLab/Training section
2. Verify 6 categories are displayed with progress indicators
3. Click on "Potting" category
4. Verify 2 drills are shown (Basic Potting, Advanced Potting)
5. Try purchasing the "Advanced Potting" drill
6. Try submitting a drill result

### Scenario 3: Test Location Features
1. Navigate to Location section
2. Verify 3 venues are displayed on the map/list
3. Check venue details (ratings, amenities, current players)
4. Test location privacy settings

## 🐛 Troubleshooting

### If Frontend Shows Errors:
1. Check browser console for any JavaScript errors
2. Verify both servers are running:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:8000/api/health
3. Check network tab for failed API requests

### If API Calls Fail:
1. Verify authentication token is valid
2. Check backend logs for errors
3. Ensure database is properly seeded with sample data

### If Components Don't Load:
1. Clear browser cache and refresh
2. Check that the API service is properly configured
3. Verify the components are using the correct API methods

## 📊 Expected Results

### Successful Integration Indicators:
- ✅ No console errors in browser
- ✅ Components load without crashes
- ✅ Real data displays from backend
- ✅ Interactive features work (buttons, forms)
- ✅ API calls return proper JSON responses
- ✅ Authentication works properly

### Sample Data Available:
- **Users**: 4 total (1 test user + 3 nearby players)
- **Drills**: 5 sample drills across 6 categories
- **Venues**: 3 mock venues with full details
- **Notifications**: System ready for test notifications

## 🚀 Next Development Steps

1. **Add More Sample Data**: Create additional drills, users, venues
2. **Implement Missing Features**: Complete remaining functionality
3. **Add Real-time Features**: WebSocket connections for live updates
4. **Enhance UI/UX**: Improve styling and user experience
5. **Add Testing**: Unit tests and integration tests
6. **Deploy**: Set up production deployment

---

**🎉 Congratulations!** The frontend-backend integration is complete and working perfectly. You can now develop and test new features with confidence!
