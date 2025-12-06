#!/bin/bash

# Check FinWiseAI Server Status

echo "🔍 FinWiseAI Server Status"
echo "=========================="
echo ""

# Check Backend
if [ -f backend.pid ]; then
    BACKEND_PID=$(cat backend.pid)
    if kill -0 $BACKEND_PID 2>/dev/null; then
        echo "✅ Backend: Running (PID: $BACKEND_PID)"
        BACKEND_HEALTH=$(curl -s http://localhost:8000/health 2>/dev/null | python3 -c 'import sys, json; print(json.load(sys.stdin).get("status", "unknown"))' 2>/dev/null || echo "unknown")
        echo "   Health: $BACKEND_HEALTH"
        echo "   URL: http://localhost:8000"
    else
        echo "❌ Backend: Not running (PID file exists but process dead)"
    fi
else
    echo "❌ Backend: Not running (no PID file)"
fi

echo ""

# Check Frontend
if [ -f frontend.pid ]; then
    FRONTEND_PID=$(cat frontend.pid)
    if kill -0 $FRONTEND_PID 2>/dev/null; then
        echo "✅ Frontend: Running (PID: $FRONTEND_PID)"
        if curl -s http://localhost:5173 > /dev/null 2>&1; then
            echo "   Status: Serving"
        else
            echo "   Status: Not responding"
        fi
        echo "   URL: http://localhost:5173"
    else
        echo "❌ Frontend: Not running (PID file exists but process dead)"
    fi
else
    echo "❌ Frontend: Not running (no PID file)"
fi

echo ""
echo "📝 Logs:"
echo "   Backend:  tail -f backend/backend_server.log"
echo "   Frontend: tail -f frontend-react/frontend_server.log"

