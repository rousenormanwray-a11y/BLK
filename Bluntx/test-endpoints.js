#!/usr/bin/env node

const axios = require('axios');

const BASE_URL = 'http://localhost:8001/api';

// Test data
const testData = {
  phone: '08012345678',
  otp: '123456',
  venue_id: '750e8400-e29b-41d4-a716-446655440001',
  table_id: '850e8400-e29b-41d4-a716-446655440001',
  opponent_phone: '08023456789',
  stake_amount: 1000,
  amount: 5000
};

async function testEndpoint(method, endpoint, data = null, description = '') {
  try {
    console.log(`\n🧪 Testing: ${method.toUpperCase()} ${endpoint}`);
    if (description) console.log(`   Description: ${description}`);
    
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: { 'Content-Type': 'application/json' }
    };
    
    if (data) {
      config.data = data;
    }
    
    const response = await axios(config);
    console.log(`   ✅ Status: ${response.status}`);
    console.log(`   📊 Response:`, JSON.stringify(response.data, null, 2));
    return true;
  } catch (error) {
    console.log(`   ❌ Error: ${error.response?.status || error.message}`);
    if (error.response?.data) {
      console.log(`   📊 Error Response:`, JSON.stringify(error.response.data, null, 2));
    }
    return false;
  }
}

async function runTests() {
  console.log('🚀 Starting ONESHOT API Endpoint Tests\n');
  console.log('=' * 50);
  
  let passed = 0;
  let total = 0;
  
  // Health check
  total++;
  if (await testEndpoint('GET', '/health', null, 'Health check endpoint')) passed++;
  
  // Auth endpoints
  total++;
  if (await testEndpoint('POST', '/auth/send-otp', { phone: testData.phone }, 'Send OTP')) passed++;
  
  total++;
  if (await testEndpoint('POST', '/auth/verify-otp', { phone: testData.phone, otp: testData.otp }, 'Verify OTP')) passed++;
  
  total++;
  if (await testEndpoint('GET', '/auth/profile', null, 'Get user profile')) passed++;
  
  // Wallet endpoints
  total++;
  if (await testEndpoint('GET', '/wallet', null, 'Get wallet balance')) passed++;
  
  total++;
  if (await testEndpoint('GET', '/wallet/history', null, 'Get wallet history')) passed++;
  
  total++;
  if (await testEndpoint('POST', '/wallet/fund', { 
    amount: testData.amount, 
    provider: 'paystack', 
    payment_reference: 'TEST_REF_001' 
  }, 'Fund wallet')) passed++;
  
  // Venue endpoints
  total++;
  if (await testEndpoint('GET', '/booking/venues', null, 'Get venues')) passed++;
  
  total++;
  if (await testEndpoint('GET', `/booking/venues/${testData.venue_id}/tables?date=2024-01-25`, null, 'Get venue tables')) passed++;
  
  // Booking endpoints
  total++;
  if (await testEndpoint('POST', '/booking', {
    venue_id: testData.venue_id,
    table_id: testData.table_id,
    booking_date: '2024-01-25',
    start_time: '19:00',
    duration: 2,
    player_count: 2
  }, 'Create booking')) passed++;
  
  total++;
  if (await testEndpoint('GET', '/booking', null, 'Get user bookings')) passed++;
  
  // Challenge endpoints
  total++;
  if (await testEndpoint('GET', '/challenge', null, 'Get user challenges')) passed++;
  
  total++;
  if (await testEndpoint('POST', '/challenge', {
    opponent_phone: testData.opponent_phone,
    venue_id: testData.venue_id,
    table_id: testData.table_id,
    challenge_date: '2024-01-25',
    start_time: '20:00',
    stake_amount: testData.stake_amount,
    description: 'Test challenge'
  }, 'Create challenge')) passed++;
  
  // Tournament endpoints
  total++;
  if (await testEndpoint('GET', '/tournaments', null, 'Get tournaments')) passed++;
  
  total++;
  if (await testEndpoint('GET', '/tournaments?status=upcoming', null, 'Get upcoming tournaments')) passed++;
  
  // Leaderboard endpoints
  total++;
  if (await testEndpoint('GET', '/leaderboard', null, 'Get leaderboard')) passed++;
  
  total++;
  if (await testEndpoint('GET', '/leaderboard?type=xp', null, 'Get XP leaderboard')) passed++;
  
  // Admin endpoints
  total++;
  if (await testEndpoint('GET', '/admin/stats', null, 'Get admin stats')) passed++;
  
  total++;
  if (await testEndpoint('GET', '/admin/users', null, 'Get admin users')) passed++;
  
  total++;
  if (await testEndpoint('GET', '/admin/transactions', null, 'Get admin transactions')) passed++;
  
  // Summary
  console.log('\n' + '=' * 50);
  console.log(`🎯 Test Results: ${passed}/${total} tests passed`);
  console.log(`📊 Success Rate: ${Math.round((passed / total) * 100)}%`);
  
  if (passed === total) {
    console.log('🎉 All tests passed! The API is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Check the errors above.');
  }
}

// Run tests
runTests().catch(console.error);
