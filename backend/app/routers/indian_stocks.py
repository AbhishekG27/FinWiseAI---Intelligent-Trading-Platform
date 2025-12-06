"""
Indian Stocks API Router
"""
from fastapi import APIRouter, HTTPException
from typing import List, Optional
from app.services.indian_stocks_service import indian_stocks_service

router = APIRouter()

@router.get("/stock/{symbol}")
async def get_indian_stock(symbol: str):
    """Get Indian stock data"""
    return indian_stocks_service.get_stock_data(symbol)

@router.post("/stocks")
async def get_multiple_indian_stocks(symbols: List[str]):
    """Get data for multiple Indian stocks"""
    return {
        "stocks": indian_stocks_service.get_multiple_stocks(symbols)
    }

@router.get("/search")
async def search_stocks(query: str):
    """Search for Indian stocks"""
    results = indian_stocks_service.search_stocks(query)
    return {
        "results": results
    }

@router.get("/search/{query}")
async def search_stocks_path(query: str):
    """Search for Indian stocks (path parameter version)"""
    results = indian_stocks_service.search_stocks(query)
    return {
        "results": results
    }

@router.get("/historical/{symbol}")
async def get_historical_data(symbol: str, period: str = "1mo"):
    """Get historical data for Indian stock"""
    return indian_stocks_service.get_historical_data(symbol, period)

