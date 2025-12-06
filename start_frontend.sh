#!/bin/bash

# Start Frontend Server
cd "$(dirname "$0")/frontend-react"

echo "⚛️  Starting FinWiseAI Frontend Server..."
echo "🎨 Frontend will run on http://localhost:5173"
echo "📝 Logs: frontend-react/frontend_server.log"
echo ""

# Run in background and redirect output
nohup npm run dev > frontend_server.log 2>&1 &

FRONTEND_PID=$!
echo "✅ Frontend started with PID: $FRONTEND_PID"
echo "📋 To stop: kill $FRONTEND_PID"
echo "📋 To view logs: tail -f frontend-react/frontend_server.log"

# Save PID to file
echo $FRONTEND_PID > ../frontend.pid

echo ""
echo "Frontend is running! Check http://localhost:5173"

