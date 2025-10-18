#!/usr/bin/env node

const axios = require('axios');

const API_BASE_URL = 'http://localhost:8001/api';

async function testBackendConnection() {
  console.log('🔍 Testing ONESHOT Backend Connection...\n');
  
  const tests = [
    {
      name: 'Health Check',
      endpoint: '/health',
      method: 'GET'
    },
    {
      name: 'Challenges Endpoint',
      endpoint: '/challenge',
      method: 'GET'
    },
    {
      name: 'Tournaments Endpoint',
      endpoint: '/tournaments',
      method: 'GET'
    },
    {
      name: 'Wallet Endpoint',
      endpoint: '/wallet',
      method: 'GET'
    }
  ];

  let passed = 0;
  let total = tests.length;

  for (const test of tests) {
    try {
      console.log(`🧪 Testing: ${test.name}`);
      console.log(`   Endpoint: ${test.method} ${test.endpoint}`);
      
      const response = await axios({
        method: test.method,
        url: `${API_BASE_URL}${test.endpoint}`,
        timeout: 5000
      });
      
      console.log(`   ✅ Status: ${response.status}`);
      console.log(`   📊 Response: ${JSON.stringify(response.data, null, 2)}`);
      passed++;
      
    } catch (error) {
      console.log(`   ❌ Error: ${error.response?.status || error.message}`);
      if (error.response?.data) {
        console.log(`   📊 Error Response: ${JSON.stringify(error.response.data, null, 2)}`);
      }
    }
    
    console.log(''); // Empty line for readability
  }

  console.log('=' * 50);
  console.log(`🎯 Test Results: ${passed}/${total} tests passed`);
  console.log(`📊 Success Rate: ${Math.round((passed / total) * 100)}%`);
  
  if (passed === total) {
    console.log('🎉 All tests passed! Backend is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Check the errors above.');
  }

  // Additional connection info
  console.log('\n📡 Connection Information:');
  console.log(`   API Base URL: ${API_BASE_URL}`);
  console.log(`   Node.js Version: ${process.version}`);
  console.log(`   Platform: ${process.platform}`);
  console.log(`   Time: ${new Date().toISOString()}`);
}

// Run the tests
testBackendConnection().catch(console.error);
