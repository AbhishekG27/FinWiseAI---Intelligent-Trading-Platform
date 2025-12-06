"""
Market Data API Router
"""
from fastapi import APIRouter, HTTPException
from typing import List, Optional
from app.services.market_data_service import market_data_service

router = APIRouter()

@router.get("/stock/{symbol}")
async def get_stock(symbol: str):
    """Get stock price and data"""
    return market_data_service.get_stock_price(symbol)

@router.post("/stocks")
async def get_multiple_stocks(symbols: List[str]):
    """Get prices for multiple stocks"""
    return {
        "stocks": market_data_service.get_multiple_stocks(symbols)
    }

@router.get("/summary")
async def get_market_summary():
    """Get overall market summary"""
    return market_data_service.get_market_summary()

@router.get("/historical/{symbol}")
async def get_historical_data(symbol: str, period: str = "1mo"):
    """Get historical stock data"""
    return market_data_service.get_historical_data(symbol, period)

