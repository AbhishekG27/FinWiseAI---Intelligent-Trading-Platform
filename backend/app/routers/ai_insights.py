"""
AI Insights API Router
Provides AI-powered insights for different sections
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, Dict
from sqlalchemy.orm import Session

from app.database import get_db, User, Expense, Portfolio, StockBasket
from app.services.ai_insights_service import ai_insights_service
from app.services.indian_stocks_service import indian_stocks_service
from datetime import datetime, timedelta

router = APIRouter()

class InsightsRequest(BaseModel):
    section: str  # dashboard, portfolio, expenses, stock_basket, analytics, wealth_planning
    user_id: int
    context: Optional[str] = None

@router.post("/generate")
async def generate_insights(request: InsightsRequest, db: Session = Depends(get_db)):
    """Generate AI insights for a specific section"""
    
    # Get user
    user = db.query(User).filter(User.id == request.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Prepare data based on section
    data = {}
    
    if request.section == "dashboard":
        # Get dashboard data
        expenses = db.query(Expense).filter(Expense.user_id == request.user_id).all()
        portfolios = db.query(Portfolio).filter(Portfolio.user_id == request.user_id).all()
        
        monthly_expenses = [e for e in expenses if e.date >= datetime.now() - timedelta(days=30)]
        
        data = {
            "total_portfolio_value": sum(p.total_value for p in portfolios),
            "monthly_expenses": sum(e.amount for e in monthly_expenses),
            "expense_count": len(monthly_expenses),
            "portfolio_count": len(portfolios)
        }
    
    elif request.section == "portfolio":
        portfolio = db.query(Portfolio).filter(Portfolio.user_id == request.user_id).first()
        if portfolio:
            data = {
                "total_value": portfolio.total_value,
                "risk_score": portfolio.risk_score,
                "holdings": portfolio.holdings or [],
                "diversification_score": portfolio.diversification_score
            }
    
    elif request.section == "expenses":
        expenses = db.query(Expense).filter(Expense.user_id == request.user_id).all()
        monthly_expenses = [e for e in expenses if e.date >= datetime.now() - timedelta(days=30)]
        
        category_totals = {}
        for expense in monthly_expenses:
            category = expense.category or "other"
            category_totals[category] = category_totals.get(category, 0) + expense.amount
        
        data = {
            "total_spending": sum(e.amount for e in monthly_expenses),
            "category_breakdown": category_totals,
            "expense_count": len(monthly_expenses),
            "average_expense": sum(e.amount for e in monthly_expenses) / len(monthly_expenses) if monthly_expenses else 0
        }
    
    elif request.section == "stock_basket":
        basket = db.query(StockBasket).filter(StockBasket.user_id == request.user_id).first()
        if basket:
            # Get current prices
            stocks = basket.stocks or []
            holdings = []
            for stock in stocks:
                symbol = stock.get("symbol")
                if symbol:
                    stock_data = indian_stocks_service.get_stock_data(symbol)
                    holdings.append({
                        **stock,
                        "current_price": stock_data.get("price", 0),
                        "change_percent": stock_data.get("change_percent", 0)
                    })
            
            data = {
                "total_investment": basket.total_investment,
                "current_value": basket.current_value,
                "total_gain_loss": basket.total_gain_loss,
                "total_gain_loss_percent": basket.total_gain_loss_percent,
                "holdings": holdings
            }
    
    elif request.section == "analytics":
        # Get comprehensive analytics data
        expenses = db.query(Expense).filter(Expense.user_id == request.user_id).all()
        portfolios = db.query(Portfolio).filter(Portfolio.user_id == request.user_id).all()
        basket = db.query(StockBasket).filter(StockBasket.user_id == request.user_id).first()
        
        # Time series data for expenses
        expense_timeline = {}
        for expense in expenses:
            date_key = expense.date.strftime("%Y-%m")
            expense_timeline[date_key] = expense_timeline.get(date_key, 0) + expense.amount
        
        data = {
            "expense_timeline": expense_timeline,
            "portfolio_value": sum(p.total_value for p in portfolios),
            "stock_basket_value": basket.current_value if basket else 0,
            "total_assets": sum(p.total_value for p in portfolios) + (basket.current_value if basket else 0)
        }
    
    elif request.section == "wealth_planning":
        # Get comprehensive wealth data
        portfolio = db.query(Portfolio).filter(Portfolio.user_id == request.user_id).first()
        basket = db.query(StockBasket).filter(StockBasket.user_id == request.user_id).first()
        expenses = db.query(Expense).filter(Expense.user_id == request.user_id).all()
        
        monthly_expenses = [e for e in expenses if e.date >= datetime.now() - timedelta(days=30)]
        
        data = {
            "portfolio_value": portfolio.total_value if portfolio else 0,
            "stock_basket_value": basket.current_value if basket else 0,
            "monthly_expenses": sum(e.amount for e in monthly_expenses),
            "risk_score": portfolio.risk_score if portfolio else 0
        }
    
    # Generate insights
    try:
        insights = ai_insights_service.generate_insights(
            section=request.section,
            data=data,
            context=request.context
        )
        
        return {
            "section": request.section,
            "user_id": request.user_id,
            "insights": insights
        }
    except Exception as e:
        error_msg = str(e)
        print(f"❌ Error generating AI insights: {error_msg}")
        # Return a graceful error response instead of crashing
        return {
            "section": request.section,
            "user_id": request.user_id,
            "insights": {
                "summary": f"Unable to generate AI insights: {error_msg}. Please ensure OPENAI_API_KEY is set in your environment variables.",
                "key_points": ["OpenAI API key not configured"],
                "recommendations": ["Set OPENAI_API_KEY environment variable", "Restart the backend server"],
                "risk_alerts": [],
                "generated_at": datetime.utcnow().isoformat(),
                "model": "error",
                "error": error_msg
            }
        }

@router.get("/section/{section}/user/{user_id}")
async def get_section_insights(section: str, user_id: int, db: Session = Depends(get_db)):
    """Get insights for a specific section"""
    return await generate_insights(InsightsRequest(section=section, user_id=user_id), db)

