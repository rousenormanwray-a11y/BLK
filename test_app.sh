#!/bin/bash

echo "🎯 ONESHOT Application Test Suite"
echo "================================="

# Test backend health
echo "🔍 Testing Backend Health..."
response=$(curl -s http://localhost:8000/api/health 2>/dev/null)
if echo "$response" | jq -e '.success // .status' > /dev/null 2>&1; then
    echo "✅ Backend is running and healthy"
else
    echo "❌ Backend health check failed"
    echo "Response: $response"
fi

# Test ShotLab categories
echo "🎯 Testing ShotLab Categories..."
response=$(curl -s http://localhost:8000/api/shotlab/categories 2>/dev/null)
if echo "$response" | jq -e '.success' > /dev/null 2>&1; then
    count=$(echo "$response" | jq -r '.data | length' 2>/dev/null || echo "0")
    echo "✅ ShotLab Categories: $count categories found"
else
    echo "❌ ShotLab Categories failed"
fi

# Test Nearby Venues
echo "📍 Testing Nearby Venues..."
response=$(curl -s "http://localhost:8000/api/location/nearby-venues?lat=6.5244&lng=3.3792&radius=5" 2>/dev/null)
if echo "$response" | jq -e '.success' > /dev/null 2>&1; then
    count=$(echo "$response" | jq -r '.data.venues | length' 2>/dev/null || echo "0")
    echo "✅ Nearby Venues: $count venues found"
else
    echo "❌ Nearby Venues failed"
fi

# Test Nearby Players
echo "👥 Testing Nearby Players..."
response=$(curl -s "http://localhost:8000/api/location/nearby-players?lat=6.5244&lng=3.3792&radius=5" 2>/dev/null)
if echo "$response" | jq -e '.success' > /dev/null 2>&1; then
    count=$(echo "$response" | jq -r '.data.players | length' 2>/dev/null || echo "0")
    echo "✅ Nearby Players: $count players found"
else
    echo "❌ Nearby Players failed"
fi

# Test Notifications
echo "🔔 Testing Notifications..."
response=$(curl -s http://localhost:8000/api/notifications 2>/dev/null)
if echo "$response" | jq -e '.success' > /dev/null 2>&1; then
    count=$(echo "$response" | jq -r '.data.notifications | length' 2>/dev/null || echo "0")
    echo "✅ Notifications: $count notifications found"
else
    echo "❌ Notifications failed"
fi

echo ""
echo "🎉 Test Complete!"
echo "Open http://localhost:3000 to test the frontend application"
