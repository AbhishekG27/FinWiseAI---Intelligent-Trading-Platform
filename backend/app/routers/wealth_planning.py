"""
Wealth Planning API Router
AI-powered wealth planning based on user's complete financial data
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Dict, Optional
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

from app.database import get_db, User, Portfolio, Expense, StockBasket
from app.services.wealth_planning_service import wealth_planning_service
from app.services.indian_stocks_service import indian_stocks_service

router = APIRouter()

class WealthPlanRequest(BaseModel):
    user_id: int
    goals: Optional[List[str]] = None

@router.post("/generate")
async def generate_wealth_plan(request: WealthPlanRequest, db: Session = Depends(get_db)):
    """Generate comprehensive wealth plan for user"""
    
    # Get user
    user = db.query(User).filter(User.id == request.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get portfolio data
    portfolio = db.query(Portfolio).filter(Portfolio.user_id == request.user_id).first()
    portfolio_data = None
    if portfolio:
        # Update with current prices
        holdings = []
        for holding in (portfolio.holdings or []):
            symbol = holding.get("symbol")
            if symbol:
                stock_data = indian_stocks_service.get_stock_data(symbol)
                holdings.append({
                    **holding,
                    "current_price": stock_data.get("price", holding.get("current_price", 0)),
                    "change_percent": stock_data.get("change_percent", 0)
                })
        
        portfolio_data = {
            "total_value": portfolio.total_value,
            "risk_score": portfolio.risk_score,
            "holdings": holdings
        }
    
    # Get expense data
    expenses = db.query(Expense).filter(Expense.user_id == request.user_id).all()
    monthly_expenses = [
        e for e in expenses
        if e.date >= datetime.now() - timedelta(days=30)
    ]
    monthly_spending = sum(e.amount for e in monthly_expenses)
    
    # Category breakdown
    category_totals = {}
    for expense in monthly_expenses:
        category = expense.category or "other"
        category_totals[category] = category_totals.get(category, 0) + expense.amount
    
    top_categories = sorted(category_totals.items(), key=lambda x: x[1], reverse=True)[:5]
    
    expense_data = {
        "monthly_spending": monthly_spending,
        "top_categories": [cat for cat, _ in top_categories],
        "category_breakdown": {cat: amt for cat, amt in top_categories},
        "savings_rate": 0  # Will be calculated if income is available
    }
    
    # Get stock basket data
    stock_basket = db.query(StockBasket).filter(StockBasket.user_id == request.user_id).first()
    stock_basket_data = None
    if stock_basket:
        # Update with current prices
        stocks = stock_basket.stocks or []
        current_prices = {}
        for stock in stocks:
            symbol = stock.get("symbol")
            if symbol:
                stock_data = indian_stocks_service.get_stock_data(symbol)
                current_prices[symbol] = stock_data.get("price", 0)
        
        # Calculate current value
        total_investment = sum(s.get("quantity", 0) * s.get("purchase_price", 0) for s in stocks)
        current_value = sum(
            s.get("quantity", 0) * current_prices.get(s.get("symbol"), 0) 
            for s in stocks
        )
        gain_loss = current_value - total_investment
        gain_loss_percent = (gain_loss / total_investment * 100) if total_investment > 0 else 0
        
        stock_basket_data = {
            "total_investment": total_investment,
            "current_value": current_value,
            "total_gain_loss": gain_loss,
            "total_gain_loss_percent": gain_loss_percent,
            "stocks": stocks
        }
    
    # Sample mutual funds data (in production, fetch from broker API)
    mutual_funds = [
        {
            "name": "HDFC Equity Fund - Growth",
            "scheme_code": "HDFC001",
            "units": 150.25,
            "nav": 85.50,
            "current_value": 12846.38,
            "investment": 12000.00,
            "gain_loss": 846.38,
            "gain_loss_percent": 7.05,
            "category": "Large Cap"
        },
        {
            "name": "SBI Bluechip Fund - Growth",
            "scheme_code": "SBI001",
            "units": 200.00,
            "nav": 72.30,
            "current_value": 14460.00,
            "investment": 14000.00,
            "gain_loss": 460.00,
            "gain_loss_percent": 3.29,
            "category": "Large Cap"
        },
        {
            "name": "ICICI Prudential Balanced Advantage Fund",
            "scheme_code": "ICICI001",
            "units": 500.00,
            "nav": 28.50,
            "current_value": 14250.00,
            "investment": 13500.00,
            "gain_loss": 750.00,
            "gain_loss_percent": 5.56,
            "category": "Balanced"
        },
        {
            "name": "Axis Long Term Equity Fund - ELSS",
            "scheme_code": "AXIS001",
            "units": 300.00,
            "nav": 65.20,
            "current_value": 19560.00,
            "investment": 18000.00,
            "gain_loss": 1560.00,
            "gain_loss_percent": 8.67,
            "category": "ELSS"
        },
    ]
    
    # User profile (in production, fetch from user profile table)
    user_profile = {
        "name": user.full_name or "User",
        "age": 32,  # Sample age
        "monthly_income": 150000,  # Sample income
        "risk_tolerance": "moderate",
        "investment_experience": "intermediate"
    }
    
    # Default goals if not provided
    goals = request.goals or [
        "Build emergency fund of ₹3,00,000",
        "Save for house down payment - ₹20,00,000 in 5 years",
        "Retirement corpus of ₹5,00,00,000 by age 60",
        "Child's education fund - ₹15,00,000 in 10 years"
    ]
    
    # Generate wealth plan
    try:
        plan = wealth_planning_service.generate_wealth_plan(
            user_profile=user_profile,
            portfolio_data=portfolio_data,
            expense_data=expense_data,
            stock_basket_data=stock_basket_data,
            mutual_funds=mutual_funds,
            goals=goals
        )
        
        return {
            "user_id": request.user_id,
            "user_name": user.full_name,
            "plan": plan,
            "financial_summary": {
                "total_portfolio_value": portfolio_data.get("total_value", 0) if portfolio_data else 0,
                "stock_basket_value": stock_basket_data.get("current_value", 0) if stock_basket_data else 0,
                "mutual_funds_value": sum(mf.get("current_value", 0) for mf in mutual_funds),
                "monthly_expenses": monthly_spending,
                "estimated_monthly_income": user_profile.get("monthly_income", 0)
            }
        }
    except Exception as e:
        error_msg = str(e)
        print(f"❌ Error generating wealth plan: {error_msg}")
        # Return a graceful error response instead of crashing
        from datetime import datetime
        return {
            "user_id": request.user_id,
            "user_name": user.full_name,
            "plan": {
                "assessment": {
                    "financial_health_score": 0,
                    "summary": f"Unable to generate wealth plan: {error_msg}. Please ensure OPENAI_API_KEY is set in your environment variables.",
                    "strengths": [],
                    "areas_for_improvement": ["Set OPENAI_API_KEY environment variable", "Restart the backend server"]
                },
                "error": error_msg,
                "generated_at": datetime.utcnow().isoformat(),
                "model": "error"
            },
            "financial_summary": {
                "total_portfolio_value": portfolio_data.get("total_value", 0) if portfolio_data else 0,
                "stock_basket_value": stock_basket_data.get("current_value", 0) if stock_basket_data else 0,
                "mutual_funds_value": sum(mf.get("current_value", 0) for mf in mutual_funds),
                "monthly_expenses": monthly_spending,
                "estimated_monthly_income": user_profile.get("monthly_income", 0)
            }
        }

@router.get("/user/{user_id}")
async def get_user_wealth_plan(user_id: int, db: Session = Depends(get_db)):
    """Get wealth plan for user"""
    return await generate_wealth_plan(WealthPlanRequest(user_id=user_id), db)

@router.get("/mutual-funds/{user_id}")
async def get_user_mutual_funds(user_id: int, db: Session = Depends(get_db)):
    """Get user's mutual fund holdings (sample data)"""
    # In production, fetch from broker API
    mutual_funds = [
        {
            "name": "HDFC Equity Fund - Growth",
            "scheme_code": "HDFC001",
            "units": 150.25,
            "nav": 85.50,
            "current_value": 12846.38,
            "investment": 12000.00,
            "gain_loss": 846.38,
            "gain_loss_percent": 7.05,
            "category": "Large Cap"
        },
        {
            "name": "SBI Bluechip Fund - Growth",
            "scheme_code": "SBI001",
            "units": 200.00,
            "nav": 72.30,
            "current_value": 14460.00,
            "investment": 14000.00,
            "gain_loss": 460.00,
            "gain_loss_percent": 3.29,
            "category": "Large Cap"
        },
        {
            "name": "ICICI Prudential Balanced Advantage Fund",
            "scheme_code": "ICICI001",
            "units": 500.00,
            "nav": 28.50,
            "current_value": 14250.00,
            "investment": 13500.00,
            "gain_loss": 750.00,
            "gain_loss_percent": 5.56,
            "category": "Balanced"
        },
        {
            "name": "Axis Long Term Equity Fund - ELSS",
            "scheme_code": "AXIS001",
            "units": 300.00,
            "nav": 65.20,
            "current_value": 19560.00,
            "investment": 18000.00,
            "gain_loss": 1560.00,
            "gain_loss_percent": 8.67,
            "category": "ELSS"
        },
    ]
    
    total_investment = sum(mf["investment"] for mf in mutual_funds)
    total_value = sum(mf["current_value"] for mf in mutual_funds)
    total_gain = total_value - total_investment
    total_gain_percent = (total_gain / total_investment * 100) if total_investment > 0 else 0
    
    return {
        "user_id": user_id,
        "mutual_funds": mutual_funds,
        "summary": {
            "total_investment": total_investment,
            "total_current_value": total_value,
            "total_gain_loss": total_gain,
            "total_gain_loss_percent": total_gain_percent,
            "number_of_funds": len(mutual_funds)
        }
    }

