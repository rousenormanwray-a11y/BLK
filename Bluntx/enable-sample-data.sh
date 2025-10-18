#!/bin/bash

echo "🎭 Enabling ONESHOT Sample Data Mode"
echo "=================================="

# Check if we're in the right directory
if [ ! -d "oneshot-frontend" ]; then
    echo "❌ Please run this script from the Bluntx directory"
    exit 1
fi

echo "📝 Setting up sample data mode..."

# Create .env file if it doesn't exist
if [ ! -f "oneshot-frontend/.env" ]; then
    echo "Creating .env file..."
    cat > oneshot-frontend/.env << EOF
REACT_APP_API_URL=http://localhost:8001/api
REACT_APP_ENV=development
REACT_APP_USE_SAMPLE_DATA=true
EOF
    echo "✅ Created .env file with sample data enabled"
else
    echo "📝 Updating existing .env file..."
    # Add sample data setting if not present
    if ! grep -q "REACT_APP_USE_SAMPLE_DATA" oneshot-frontend/.env; then
        echo "REACT_APP_USE_SAMPLE_DATA=true" >> oneshot-frontend/.env
        echo "✅ Added sample data setting to .env file"
    else
        # Update existing setting
        sed -i 's/REACT_APP_USE_SAMPLE_DATA=.*/REACT_APP_USE_SAMPLE_DATA=true/' oneshot-frontend/.env
        echo "✅ Updated sample data setting in .env file"
    fi
fi

echo ""
echo "🎯 Sample Data Mode Configuration:"
echo "=================================="
echo "✅ Sample data will be used for all API calls"
echo "✅ No 'Error Loading' messages will appear"
echo "✅ All components will have data to display"
echo "✅ Perfect for testing and development"
echo ""
echo "🚀 Next Steps:"
echo "1. Start the frontend: cd oneshot-frontend && npm start"
echo "2. Test components: http://localhost:3001/component-test"
echo "3. Use the toggle in bottom-right to switch modes"
echo ""
echo "🔄 To disable sample data mode:"
echo "   Set REACT_APP_USE_SAMPLE_DATA=false in .env file"
echo "   Or use the toggle in the app"
echo ""
echo "🎉 Sample data mode is now enabled!"
