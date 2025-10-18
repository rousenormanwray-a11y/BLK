#!/usr/bin/env node

const axios = require('axios');

const API_BASE_URL = 'http://localhost:8001/api';
const CONFIG_API_BASE_URL = 'http://localhost:8001/api/config';

async function testIntegration() {
    console.log('🚀 Testing OneShot End-to-End Integration...\n');

    try {
        // Step 1: Test authentication
        console.log('1. Testing Authentication...');
        const otpResponse = await axios.post(`${API_BASE_URL}/auth/send-otp`, {
            phone: '08012345680'
        });
        console.log('✅ OTP sent successfully');

        const otp = otpResponse.data.data.otp;
        const verifyResponse = await axios.post(`${API_BASE_URL}/auth/verify-otp`, {
            phone: '08012345680',
            otp: otp
        });
        console.log('✅ Authentication successful');
        
        const token = verifyResponse.data.data.token;
        const headers = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };

        // Step 2: Test themes endpoint
        console.log('\n2. Testing Themes API...');
        const themesResponse = await axios.get(`${CONFIG_API_BASE_URL}/themes`, { headers });
        console.log(`✅ Themes loaded: ${themesResponse.data.data.length} themes available`);

        // Step 3: Test analytics tracking
        console.log('\n3. Testing Analytics API...');
        await axios.post(`${CONFIG_API_BASE_URL}/analytics/track`, {
            event_type: 'user_action',
            category: 'navigation',
            action: 'theme_change',
            label: 'dark_premium',
            value: 1,
            metadata: { source: 'integration_test' }
        }, { headers });
        console.log('✅ Analytics tracking successful');

        // Step 4: Test celebration trigger
        console.log('\n4. Testing Celebration API...');
        await axios.post(`${CONFIG_API_BASE_URL}/celebrations/trigger`, {
            celebration_type: 'win',
            trigger_event: 'challenge_completed',
            metadata: { challenge_id: 'integration-test-123' },
            is_nigerian_theme: true
        }, { headers });
        console.log('✅ Celebration trigger successful');

        // Step 5: Test feedback submission
        console.log('\n5. Testing Feedback API...');
        await axios.post(`${CONFIG_API_BASE_URL}/feedback/submit`, {
            category_id: 1,
            feedback_type: 'bug',
            title: 'Integration Test Feedback',
            description: 'This is a test feedback from the integration test',
            rating: 5,
            metadata: { source: 'integration_test' }
        }, { headers });
        console.log('✅ Feedback submission successful');

        // Step 6: Test UI config
        console.log('\n6. Testing UI Config API...');
        const uiConfigResponse = await axios.get(`${CONFIG_API_BASE_URL}/ui-config`, { headers });
        console.log('✅ UI Config API working');

        console.log('\n🎉 All tests passed! End-to-end integration is working correctly.');
        console.log('\n📊 Summary:');
        console.log(`- Authentication: ✅`);
        console.log(`- Themes API: ✅ (${themesResponse.data.data.length} themes)`);
        console.log(`- Analytics API: ✅`);
        console.log(`- Celebration API: ✅`);
        console.log(`- Feedback API: ✅`);
        console.log(`- UI Config API: ✅`);

    } catch (error) {
        console.error('❌ Integration test failed:', error.response?.data || error.message);
        process.exit(1);
    }
}

testIntegration();

