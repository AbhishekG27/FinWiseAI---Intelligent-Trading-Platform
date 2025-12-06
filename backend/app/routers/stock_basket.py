"""
Stock Basket API Router
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Dict, Optional
from datetime import datetime
from sqlalchemy.orm import Session

from app.database import get_db, StockBasket
from app.services.indian_stocks_service import indian_stocks_service
from app.services.portfolio_service import portfolio_service

router = APIRouter()

class StockHolding(BaseModel):
    symbol: str
    quantity: float
    purchase_price: float
    purchase_date: str
    notes: Optional[str] = None

class StockBasketCreate(BaseModel):
    user_id: int
    name: Optional[str] = "My Stock Basket"
    stocks: List[StockHolding]

class StockBasketUpdate(BaseModel):
    name: Optional[str] = None
    stocks: Optional[List[StockHolding]] = None

@router.post("/create")
async def create_stock_basket(basket: StockBasketCreate, db: Session = Depends(get_db)):
    """Create a new stock basket"""
    stocks_data = [stock.dict() for stock in basket.stocks]
    
    # Calculate initial investment
    total_investment = sum(s["quantity"] * s["purchase_price"] for s in stocks_data)
    
    # Create basket
    db_basket = StockBasket(
        user_id=basket.user_id,
        name=basket.name,
        stocks=stocks_data,
        total_investment=total_investment
    )
    
    db.add(db_basket)
    db.commit()
    db.refresh(db_basket)
    
    # Update with current values
    analysis = await analyze_basket_internal(db_basket.id, db)
    
    return {
        "id": db_basket.id,
        "name": db_basket.name,
        "analysis": analysis
    }

@router.get("/user/{user_id}")
async def get_user_baskets(user_id: int, db: Session = Depends(get_db)):
    """Get all stock baskets for a user"""
    baskets = db.query(StockBasket).filter(StockBasket.user_id == user_id).all()
    
    return {
        "baskets": [
            {
                "id": b.id,
                "name": b.name,
                "total_investment": b.total_investment,
                "current_value": b.current_value,
                "total_gain_loss": b.total_gain_loss,
                "total_gain_loss_percent": b.total_gain_loss_percent,
                "stocks_count": len(b.stocks) if b.stocks else 0,
                "created_at": b.created_at.isoformat(),
                "updated_at": b.updated_at.isoformat()
            }
            for b in baskets
        ]
    }

@router.get("/{basket_id}")
async def get_basket(basket_id: int, db: Session = Depends(get_db)):
    """Get specific stock basket with analysis"""
    basket = db.query(StockBasket).filter(StockBasket.id == basket_id).first()
    if not basket:
        raise HTTPException(status_code=404, detail="Basket not found")
    
    analysis = await analyze_basket_internal(basket_id, db)
    
    return {
        "id": basket.id,
        "name": basket.name,
        "stocks": basket.stocks or [],
        "analysis": analysis,
        "created_at": basket.created_at.isoformat(),
        "updated_at": basket.updated_at.isoformat()
    }

@router.post("/{basket_id}/analyze")
async def analyze_basket(basket_id: int, db: Session = Depends(get_db)):
    """Analyze stock basket with current market data"""
    return await analyze_basket_internal(basket_id, db)

@router.get("/{basket_id}/analyze")
async def get_basket_analysis(basket_id: int, db: Session = Depends(get_db)):
    """Get basket analysis (GET endpoint for easier access)"""
    return await analyze_basket_internal(basket_id, db)

async def analyze_basket_internal(basket_id: int, db: Session) -> Dict:
    """Internal function to analyze basket"""
    basket = db.query(StockBasket).filter(StockBasket.id == basket_id).first()
    if not basket:
        raise HTTPException(status_code=404, detail="Basket not found")
    
    stocks = basket.stocks or []
    if not stocks:
        return {
            "total_investment": 0,
            "current_value": 0,
            "total_gain_loss": 0,
            "total_gain_loss_percent": 0,
            "holdings": [],
            "insights": ["No stocks in basket"]
        }
    
    # Fetch current market data for all stocks
    symbols = [s["symbol"] for s in stocks]
    stock_data_cache = {}
    for symbol in symbols:
        stock_data = indian_stocks_service.get_stock_data(symbol)
        stock_data_cache[symbol] = stock_data
    
    # Calculate holdings with current values
    holdings = []
    total_investment = 0
    total_current_value = 0
    
    for stock in stocks:
        symbol = stock["symbol"]
        quantity = stock["quantity"]
        purchase_price = stock["purchase_price"]
        purchase_date = stock.get("purchase_date", "")
        
        stock_data = stock_data_cache.get(symbol, {})
        current_price = stock_data.get("price", 0)
        stock_name = stock_data.get("name", symbol)
        change_percent = stock_data.get("change_percent", 0)
        
        investment = quantity * purchase_price
        current_value = quantity * current_price
        gain_loss = current_value - investment
        gain_loss_percent = (gain_loss / investment * 100) if investment > 0 else 0
        
        total_investment += investment
        total_current_value += current_value
        
        holdings.append({
            "symbol": symbol,
            "name": stock_name,
            "quantity": quantity,
            "purchase_price": purchase_price,
            "current_price": current_price,
            "change_percent": change_percent,
            "investment": investment,
            "current_value": current_value,
            "gain_loss": round(gain_loss, 2),
            "gain_loss_percent": round(gain_loss_percent, 2),
            "purchase_date": purchase_date
        })
    
    total_gain_loss = total_current_value - total_investment
    total_gain_loss_percent = (total_gain_loss / total_investment * 100) if total_investment > 0 else 0
    
    # Update basket
    basket.total_investment = total_investment
    basket.current_value = total_current_value
    basket.total_gain_loss = total_gain_loss
    basket.total_gain_loss_percent = total_gain_loss_percent
    db.commit()
    
    # Generate insights
    insights = generate_insights(holdings, total_gain_loss, total_gain_loss_percent)
    
    return {
        "total_investment": round(total_investment, 2),
        "current_value": round(total_current_value, 2),
        "total_gain_loss": round(total_gain_loss, 2),
        "total_gain_loss_percent": round(total_gain_loss_percent, 2),
        "holdings": holdings,
        "insights": insights,
        "best_performer": max(holdings, key=lambda h: h["gain_loss_percent"]) if holdings else None,
        "worst_performer": min(holdings, key=lambda h: h["gain_loss_percent"]) if holdings else None
    }

def generate_insights(holdings: List[Dict], total_gain_loss: float, total_gain_loss_percent: float) -> List[str]:
    """Generate insights based on basket performance"""
    insights = []
    
    if total_gain_loss_percent > 10:
        insights.append(f"🎉 Excellent performance! Your portfolio is up {total_gain_loss_percent:.2f}%")
    elif total_gain_loss_percent > 5:
        insights.append(f"📈 Good gains! Portfolio up {total_gain_loss_percent:.2f}%")
    elif total_gain_loss_percent < -10:
        insights.append(f"⚠️ Portfolio down {abs(total_gain_loss_percent):.2f}%. Consider reviewing your holdings.")
    elif total_gain_loss_percent < -5:
        insights.append(f"📉 Portfolio declined {abs(total_gain_loss_percent):.2f}%. Monitor closely.")
    else:
        insights.append("Portfolio performance is stable.")
    
    # Best and worst performers
    if holdings:
        best = max(holdings, key=lambda h: h["gain_loss_percent"])
        worst = min(holdings, key=lambda h: h["gain_loss_percent"])
        
        if best["gain_loss_percent"] > 5:
            insights.append(f"⭐ {best['symbol']} is your best performer (+{best['gain_loss_percent']:.2f}%)")
        
        if worst["gain_loss_percent"] < -5:
            insights.append(f"⚠️ {worst['symbol']} is underperforming ({worst['gain_loss_percent']:.2f}%)")
    
    # Diversification check
    if len(holdings) < 3:
        insights.append("💡 Consider diversifying with more stocks to reduce risk")
    
    return insights

@router.put("/{basket_id}")
async def update_basket(basket_id: int, update: StockBasketUpdate, db: Session = Depends(get_db)):
    """Update stock basket"""
    basket = db.query(StockBasket).filter(StockBasket.id == basket_id).first()
    if not basket:
        raise HTTPException(status_code=404, detail="Basket not found")
    
    if update.name:
        basket.name = update.name
    
    if update.stocks:
        stocks_data = [stock.dict() for stock in update.stocks]
        basket.stocks = stocks_data
        basket.total_investment = sum(s["quantity"] * s["purchase_price"] for s in stocks_data)
    
    db.commit()
    
    # Re-analyze
    analysis = await analyze_basket_internal(basket_id, db)
    
    return {
        "id": basket.id,
        "analysis": analysis
    }

@router.delete("/{basket_id}")
async def delete_basket(basket_id: int, db: Session = Depends(get_db)):
    """Delete stock basket"""
    basket = db.query(StockBasket).filter(StockBasket.id == basket_id).first()
    if not basket:
        raise HTTPException(status_code=404, detail="Basket not found")
    
    db.delete(basket)
    db.commit()
    
    return {"message": "Basket deleted successfully"}

