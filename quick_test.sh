#!/bin/bash

# ONESHOT Quick Test Script
# This script quickly tests the key API endpoints

echo "🎯 ONESHOT Quick API Test"
echo "========================="
echo ""

API_BASE="http://localhost:8000/api"
TOKEN="1|IBxqucb2qXPaFWCmYoO6UTWgUWafnjTAeuwBizitebe7b1e7"

# Test function
test_endpoint() {
    local name="$1"
    local endpoint="$2"
    local expected_count="$3"
    
    echo "🔍 Testing: $name"
    
    response=$(curl -s -H "Authorization: Bearer $TOKEN" -H "Accept: application/json" "$API_BASE$endpoint")
    
    if echo "$response" | jq -e '.success // .status' > /dev/null 2>&1; then
        if [ -n "$expected_count" ]; then
            count=$(echo "$response" | jq -r '.data | length' 2>/dev/null || echo "0")
            if [ "$count" = "$expected_count" ]; then
                echo "✅ PASSED: $name ($count items)"
            else
                echo "❌ FAILED: $name (expected $expected_count, got $count)"
            fi
        else
            echo "✅ PASSED: $name"
        fi
    else
        echo "❌ FAILED: $name (API error)"
    fi
    echo ""
}

# Run tests
test_endpoint "Health Check" "/health"
test_endpoint "ShotLab Categories" "/shotlab/categories" "6"
test_endpoint "ShotLab Drills (All)" "/shotlab/drills" "5"
test_endpoint "ShotLab Drills (Potting)" "/shotlab/drills?category=potting" "2"
test_endpoint "Nearby Venues" "/location/nearby-venues?lat=6.5244&lng=3.3792&radius=5" "3"
test_endpoint "Nearby Players" "/location/nearby-players?lat=6.5244&lng=3.3792&radius=5" "3"
test_endpoint "Notifications" "/notifications"

echo "🎉 Quick test complete!"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔧 Backend:  http://localhost:8000/api"
echo ""
echo "📖 See TESTING_GUIDE.md for detailed testing instructions"
