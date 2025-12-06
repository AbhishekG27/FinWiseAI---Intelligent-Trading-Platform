"""
Market Data Service
Real-time financial data integration
"""
import requests
import os
from typing import Dict, List, Optional
from datetime import datetime
import yfinance as yf

class MarketDataService:
    def __init__(self):
        """Initialize market data service"""
        self.yahoo_finance_available = True
    
    def get_stock_price(self, symbol: str) -> Dict:
        """Get current stock price"""
        try:
            ticker = yf.Ticker(symbol)
            info = ticker.info
            hist = ticker.history(period="1d")
            
            if not hist.empty:
                current_price = hist['Close'].iloc[-1]
                previous_close = info.get('previousClose', current_price)
                change = current_price - previous_close
                change_percent = (change / previous_close) * 100 if previous_close else 0
                
                return {
                    "symbol": symbol.upper(),
                    "price": float(current_price),
                    "change": float(change),
                    "change_percent": float(change_percent),
                    "volume": int(hist['Volume'].iloc[-1]) if 'Volume' in hist.columns else 0,
                    "timestamp": datetime.utcnow().isoformat()
                }
        except Exception as e:
            print(f"Error fetching stock data for {symbol}: {e}")
        
        # Fallback mock data
        return {
            "symbol": symbol.upper(),
            "price": 100.0,
            "change": 1.5,
            "change_percent": 1.5,
            "volume": 1000000,
            "timestamp": datetime.utcnow().isoformat()
        }
    
    def get_multiple_stocks(self, symbols: List[str]) -> List[Dict]:
        """Get prices for multiple stocks"""
        return [self.get_stock_price(symbol) for symbol in symbols]
    
    def get_market_summary(self) -> Dict:
        """Get overall market summary"""
        try:
            # Get major indices
            indices = {
                "SPY": "S&P 500",
                "QQQ": "NASDAQ",
                "DIA": "Dow Jones"
            }
            
            summary = {}
            for symbol, name in indices.items():
                data = self.get_stock_price(symbol)
                summary[name] = {
                    "price": data["price"],
                    "change_percent": data["change_percent"]
                }
            
            return {
                "indices": summary,
                "market_sentiment": self._calculate_sentiment(summary),
                "timestamp": datetime.utcnow().isoformat()
            }
        except Exception as e:
            print(f"Error fetching market summary: {e}")
            return {
                "indices": {},
                "market_sentiment": "neutral",
                "timestamp": datetime.utcnow().isoformat()
            }
    
    def _calculate_sentiment(self, indices: Dict) -> str:
        """Calculate overall market sentiment"""
        changes = [idx["change_percent"] for idx in indices.values()]
        avg_change = sum(changes) / len(changes) if changes else 0
        
        if avg_change > 1:
            return "bullish"
        elif avg_change < -1:
            return "bearish"
        else:
            return "neutral"
    
    def get_historical_data(self, symbol: str, period: str = "1mo") -> Dict:
        """Get historical stock data"""
        try:
            ticker = yf.Ticker(symbol)
            hist = ticker.history(period=period)
            
            return {
                "symbol": symbol.upper(),
                "data": [
                    {
                        "date": date.isoformat(),
                        "open": float(row["Open"]),
                        "high": float(row["High"]),
                        "low": float(row["Low"]),
                        "close": float(row["Close"]),
                        "volume": int(row["Volume"])
                    }
                    for date, row in hist.iterrows()
                ],
                "period": period
            }
        except Exception as e:
            print(f"Error fetching historical data: {e}")
            return {"symbol": symbol.upper(), "data": [], "period": period}

# Global market data service
market_data_service = MarketDataService()

