#!/bin/bash

# Start Backend Server
cd "$(dirname "$0")/backend"

echo "🚀 Starting FinWiseAI Backend Server..."
echo "📊 Backend will run on http://localhost:8000"
echo "📝 Logs: backend/backend_server.log"
echo ""

# Run in background and redirect output
nohup python main.py > backend_server.log 2>&1 &

BACKEND_PID=$!
echo "✅ Backend started with PID: $BACKEND_PID"
echo "📋 To stop: kill $BACKEND_PID"
echo "📋 To view logs: tail -f backend/backend_server.log"

# Save PID to file
echo $BACKEND_PID > ../backend.pid

echo ""
echo "Backend is running! Check http://localhost:8000/health"

