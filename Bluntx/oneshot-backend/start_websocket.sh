#!/bin/bash
echo "🚀 Starting ONESHOT WebSocket Server..."
echo "WebSocket server will be available at: ws://localhost:6001"
echo "Press Ctrl+C to stop the server"
echo ""

# Start the WebSocket server
php artisan websockets:serve --host=0.0.0.0 --port=6001
