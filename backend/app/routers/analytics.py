"""
Analytics API Router
"""
from fastapi import APIRouter, HTTPException, Depends
from typing import Optional
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from collections import defaultdict
from app.database import get_db, Expense, Portfolio, StockBasket

router = APIRouter()

@router.get("/dashboard/{user_id}")
async def get_dashboard_analytics(user_id: int, db: Session = Depends(get_db)):
    """Get comprehensive dashboard analytics"""
    # Get recent expenses
    expenses = db.query(Expense).filter(Expense.user_id == user_id).limit(10).all()
    
    # Get portfolios
    portfolios = db.query(Portfolio).filter(Portfolio.user_id == user_id).all()
    
    # Calculate totals
    total_expenses = sum(e.amount for e in expenses)
    total_portfolio_value = sum(p.total_value for p in portfolios)
    
    return {
        "user_id": user_id,
        "total_portfolio_value": total_portfolio_value,
        "portfolio_count": len(portfolios),
        "recent_expenses": [
            {
                "id": e.id,
                "amount": e.amount,
                "category": e.category,
                "description": e.description,
                "date": e.date.isoformat()
            }
            for e in expenses
        ],
        "total_expenses_month": total_expenses,
        "portfolios": [
            {
                "id": p.id,
                "name": p.name,
                "value": p.total_value,
                "risk_score": p.risk_score
            }
            for p in portfolios
        ]
    }

@router.get("/charts/{user_id}")
async def get_chart_data(user_id: int, db: Session = Depends(get_db)):
    """Get chart data for analytics page"""
    # Get all expenses for time series
    expenses = db.query(Expense).filter(Expense.user_id == user_id).order_by(Expense.date).all()
    
    # Expense timeline (monthly)
    expense_timeline = defaultdict(float)
    for expense in expenses:
        month_key = expense.date.strftime("%Y-%m")
        expense_timeline[month_key] += expense.amount
    
    # Category breakdown
    category_breakdown = defaultdict(float)
    for expense in expenses:
        category = expense.category or "other"
        category_breakdown[category] += expense.amount
    
    # Portfolio value over time (simulated from current data)
    portfolios = db.query(Portfolio).filter(Portfolio.user_id == user_id).all()
    portfolio_timeline = []
    if portfolios:
        base_value = sum(p.total_value for p in portfolios)
        # Generate 6 months of data (simulated)
        for i in range(6):
            date = (datetime.now() - timedelta(days=30 * (5 - i))).strftime("%Y-%m")
            # Simulate growth
            value = base_value * (1 - (5 - i) * 0.02)
            portfolio_timeline.append({"date": date, "value": value})
    
    # Stock basket performance
    basket = db.query(StockBasket).filter(StockBasket.user_id == user_id).first()
    basket_timeline = []
    if basket:
        base_value = basket.current_value or basket.total_investment
        for i in range(6):
            date = (datetime.now() - timedelta(days=30 * (5 - i))).strftime("%Y-%m")
            value = base_value * (1 - (5 - i) * 0.015)
            basket_timeline.append({"date": date, "value": value})
    
    return {
        "expense_timeline": [
            {"date": k, "amount": v} 
            for k, v in sorted(expense_timeline.items())
        ],
        "category_breakdown": [
            {"category": k, "amount": v}
            for k, v in category_breakdown.items()
        ],
        "portfolio_timeline": portfolio_timeline,
        "basket_timeline": basket_timeline,
        "asset_allocation": {
            "portfolio": sum(p.total_value for p in portfolios),
            "stock_basket": basket.current_value if basket else 0,
            "cash": 50000,  # Sample cash
        }
    }

