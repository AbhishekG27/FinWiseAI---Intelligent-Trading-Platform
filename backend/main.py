"""
FinWiseAI Backend - Main FastAPI Application
Advanced NLP, LLM, and Financial AI Platform
"""
from fastapi import FastAPI, HTTPException, Depends, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from contextlib import asynccontextmanager
import uvicorn
from typing import Optional, List
import os
from dotenv import load_dotenv

from app.database import init_db, get_db
from app.routers import (
    auth, users, nlp, chat, portfolio, expenses, 
    trips, market_data, analytics, agents, indian_stocks, stock_basket, brokers, wealth_planning, seed, ai_insights
)
from app.services.websocket_manager import WebSocketManager

load_dotenv()

# Initialize WebSocket manager
ws_manager = WebSocketManager()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize and cleanup on startup/shutdown"""
    # Startup
    init_db()
    print("✅ Database initialized")
    print("✅ FinWiseAI Backend started successfully")
    yield
    # Shutdown
    print("🛑 FinWiseAI Backend shutting down")

app = FastAPI(
    title="FinWiseAI API",
    description="Advanced AI-powered Financial Advisory Platform",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(users.router, prefix="/api/users", tags=["Users"])
app.include_router(nlp.router, prefix="/api/nlp", tags=["NLP"])
app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(portfolio.router, prefix="/api/portfolio", tags=["Portfolio"])
app.include_router(expenses.router, prefix="/api/expenses", tags=["Expenses"])
app.include_router(trips.router, prefix="/api/trips", tags=["Trips"])
app.include_router(market_data.router, prefix="/api/market", tags=["Market Data"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])
app.include_router(agents.router, prefix="/api/agents", tags=["Agents"])
app.include_router(indian_stocks.router, prefix="/api/indian-stocks", tags=["Indian Stocks"])
app.include_router(stock_basket.router, prefix="/api/stock-basket", tags=["Stock Basket"])
app.include_router(brokers.router, prefix="/api/brokers", tags=["Brokers"])
app.include_router(wealth_planning.router, prefix="/api/wealth-planning", tags=["Wealth Planning"])
app.include_router(seed.router, prefix="/api/seed", tags=["Seed Data"])
app.include_router(ai_insights.router, prefix="/api/ai-insights", tags=["AI Insights"])

@app.get("/")
async def root():
    return {
        "message": "FinWiseAI API",
        "version": "1.0.0",
        "status": "operational",
        "features": [
            "Advanced NLP Processing",
            "LLM-powered Chat",
            "RAG-based Insights",
            "Portfolio Management",
            "Expense Tracking",
            "Trip Mode",
            "Real-time Market Data",
            "Agentic Workflows"
        ]
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "FinWiseAI Backend"}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time updates"""
    await ws_manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            await ws_manager.broadcast(data)
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)

@app.websocket("/ws/realtime")
async def realtime_updates_websocket(websocket: WebSocket):
    """WebSocket endpoint for realtime chat updates"""
    await websocket.accept()
    try:
        while True:
            data = await websocket.receive_text()
            # Broadcast to all connected clients
            await ws_manager.broadcast(data)
    except WebSocketDisconnect:
        pass

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=False  # Disable reload in production to prevent shutdowns
    )

