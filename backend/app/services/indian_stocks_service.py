"""
Indian Stock Market Data Service
Fetches real-time data for Indian stocks from Yahoo Finance
"""
import yfinance as yf
from typing import Dict, List, Optional
from datetime import datetime, timedelta

class IndianStocksService:
    """Service for Indian stock market data"""
    
    # Common Indian stock symbols (NSE format)
    INDIAN_STOCKS = {
        "RELIANCE": "RELIANCE.NS",
        "TCS": "TCS.NS",
        "HDFCBANK": "HDFCBANK.NS",
        "INFY": "INFY.NS",
        "ICICIBANK": "ICICIBANK.NS",
        "HINDUNILVR": "HINDUNILVR.NS",
        "ITC": "ITC.NS",
        "SBIN": "SBIN.NS",
        "BHARTIARTL": "BHARTIARTL.NS",
        "KOTAKBANK": "KOTAKBANK.NS",
    }
    
    def get_stock_data(self, symbol: str) -> Dict:
        """Get current stock data for Indian stock"""
        try:
            # Convert to Yahoo Finance format if needed
            yahoo_symbol = self._convert_to_yahoo_symbol(symbol)
            
            ticker = yf.Ticker(yahoo_symbol)
            info = ticker.info
            
            # Get current price
            hist = ticker.history(period="1d", interval="1m")
            
            if not hist.empty:
                current_price = float(hist['Close'].iloc[-1])
                previous_close = info.get('previousClose', current_price)
                change = current_price - previous_close
                change_percent = (change / previous_close) * 100 if previous_close else 0
                volume = int(hist['Volume'].iloc[-1]) if 'Volume' in hist.columns else 0
                
                return {
                    "symbol": symbol.upper(),
                    "yahoo_symbol": yahoo_symbol,
                    "name": info.get("longName", symbol),
                    "price": current_price,
                    "change": round(change, 2),
                    "change_percent": round(change_percent, 2),
                    "volume": volume,
                    "market_cap": info.get("marketCap", 0),
                    "pe_ratio": info.get("trailingPE", None),
                    "dividend_yield": info.get("dividendYield", None),
                    "52_week_high": info.get("fiftyTwoWeekHigh", None),
                    "52_week_low": info.get("fiftyTwoWeekLow", None),
                    "timestamp": datetime.utcnow().isoformat()
                }
            else:
                # Fallback data
                return {
                    "symbol": symbol.upper(),
                    "yahoo_symbol": yahoo_symbol,
                    "name": symbol,
                    "price": 0.0,
                    "change": 0.0,
                    "change_percent": 0.0,
                    "volume": 0,
                    "timestamp": datetime.utcnow().isoformat()
                }
        except Exception as e:
            print(f"Error fetching stock data for {symbol}: {e}")
            return {
                "symbol": symbol.upper(),
                "error": str(e),
                "timestamp": datetime.utcnow().isoformat()
            }
    
    def _convert_to_yahoo_symbol(self, symbol: str) -> str:
        """Convert NSE symbol to Yahoo Finance format"""
        symbol_upper = symbol.upper()
        
        # If already in Yahoo format, return as is
        if ".NS" in symbol_upper or ".BO" in symbol_upper:
            return symbol_upper
        
        # Check if it's a known Indian stock
        if symbol_upper in self.INDIAN_STOCKS:
            return self.INDIAN_STOCKS[symbol_upper]
        
        # Default: append .NS for NSE
        return f"{symbol_upper}.NS"
    
    def get_multiple_stocks(self, symbols: List[str]) -> List[Dict]:
        """Get data for multiple stocks"""
        return [self.get_stock_data(symbol) for symbol in symbols]
    
    def get_historical_data(self, symbol: str, period: str = "1mo") -> Dict:
        """Get historical stock data"""
        try:
            yahoo_symbol = self._convert_to_yahoo_symbol(symbol)
            ticker = yf.Ticker(yahoo_symbol)
            hist = ticker.history(period=period)
            
            return {
                "symbol": symbol.upper(),
                "yahoo_symbol": yahoo_symbol,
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
            return {"symbol": symbol.upper(), "data": [], "period": period, "error": str(e)}
    
    def search_stocks(self, query: str) -> List[Dict]:
        """Search for Indian stocks by name or symbol"""
        query_upper = query.upper()
        results = []
        
        # Search in known stocks
        for symbol, yahoo_symbol in self.INDIAN_STOCKS.items():
            if query_upper in symbol or query_upper in yahoo_symbol:
                stock_data = self.get_stock_data(symbol)
                results.append(stock_data)
        
        return results[:10]  # Limit to 10 results

# Global Indian stocks service
indian_stocks_service = IndianStocksService()

