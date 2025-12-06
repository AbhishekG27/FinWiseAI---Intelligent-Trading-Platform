#!/bin/bash

# Stop FinWiseAI Servers

echo "🛑 Stopping FinWiseAI Servers..."

# Stop backend
if [ -f backend.pid ]; then
    BACKEND_PID=$(cat backend.pid)
    if kill -0 $BACKEND_PID 2>/dev/null; then
        kill $BACKEND_PID
        echo "✅ Backend stopped (PID: $BACKEND_PID)"
    else
        echo "⚠️  Backend process not found"
    fi
    rm -f backend.pid
else
    echo "⚠️  Backend PID file not found, trying to kill by process name..."
    pkill -f "python.*main.py"
fi

# Stop frontend
if [ -f frontend.pid ]; then
    FRONTEND_PID=$(cat frontend.pid)
    if kill -0 $FRONTEND_PID 2>/dev/null; then
        kill $FRONTEND_PID
        echo "✅ Frontend stopped (PID: $FRONTEND_PID)"
    else
        echo "⚠️  Frontend process not found"
    fi
    rm -f frontend.pid
else
    echo "⚠️  Frontend PID file not found, trying to kill by process name..."
    pkill -f "vite"
fi

# Also kill any remaining processes
pkill -f "python.*main.py" 2>/dev/null
pkill -f "vite" 2>/dev/null

echo ""
echo "✅ All servers stopped"

