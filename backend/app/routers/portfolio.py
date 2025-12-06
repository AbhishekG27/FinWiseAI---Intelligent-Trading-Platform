"""
Portfolio API Router
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List, Dict
from sqlalchemy.orm import Session

from app.database import get_db, Portfolio
from app.services.portfolio_service import portfolio_service

router = APIRouter()

class Holding(BaseModel):
    symbol: Optional[str] = None
    name: str
    type: str
    value: float
    sector: Optional[str] = None
    region: Optional[str] = None
    risk: Optional[float] = None
    expected_return: Optional[float] = None

class PortfolioCreate(BaseModel):
    user_id: int
    name: str
    holdings: List[Holding]

class PortfolioAnalysis(BaseModel):
    total_value: float
    risk_score: float
    expected_return: float
    diversification_score: float
    recommendations: List[str]
    holdings_count: int

@router.post("/create")
async def create_portfolio(portfolio: PortfolioCreate, db: Session = Depends(get_db)):
    """Create a new portfolio"""
    holdings_data = [h.dict() for h in portfolio.holdings]
    
    # Analyze portfolio
    analysis = portfolio_service.analyze_portfolio(holdings_data)
    
    # Create portfolio record
    db_portfolio = Portfolio(
        user_id=portfolio.user_id,
        name=portfolio.name,
        total_value=analysis["total_value"],
        risk_score=analysis["risk_score"],
        expected_return=analysis["expected_return"],
        diversification_score=analysis["diversification_score"],
        holdings=holdings_data
    )
    
    db.add(db_portfolio)
    db.commit()
    db.refresh(db_portfolio)
    
    return {
        "id": db_portfolio.id,
        "name": db_portfolio.name,
        "analysis": analysis
    }

@router.post("/analyze")
async def analyze_portfolio(holdings: List[Holding]):
    """Analyze portfolio without saving"""
    holdings_data = [h.dict() for h in holdings]
    analysis = portfolio_service.analyze_portfolio(holdings_data)
    return analysis

@router.post("/optimize")
async def optimize_portfolio(
    holdings: List[Holding],
    risk_tolerance: str = "moderate",
    target_return: Optional[float] = None
):
    """Optimize portfolio allocation"""
    holdings_data = [h.dict() for h in holdings]
    optimization = portfolio_service.optimize_portfolio(
        holdings_data,
        risk_tolerance,
        target_return
    )
    return optimization

@router.get("/user/{user_id}")
async def get_user_portfolios(user_id: int, db: Session = Depends(get_db)):
    """Get all portfolios for a user"""
    portfolios = db.query(Portfolio).filter(Portfolio.user_id == user_id).all()
    
    return {
        "portfolios": [
            {
                "id": p.id,
                "name": p.name,
                "total_value": p.total_value,
                "risk_score": p.risk_score,
                "expected_return": p.expected_return,
                "diversification_score": p.diversification_score,
                "created_at": p.created_at.isoformat(),
                "updated_at": p.updated_at.isoformat()
            }
            for p in portfolios
        ]
    }

@router.get("/{portfolio_id}")
async def get_portfolio(portfolio_id: int, db: Session = Depends(get_db)):
    """Get specific portfolio"""
    portfolio = db.query(Portfolio).filter(Portfolio.id == portfolio_id).first()
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    
    # Re-analyze with current holdings
    analysis = portfolio_service.analyze_portfolio(portfolio.holdings or [])
    
    return {
        "id": portfolio.id,
        "name": portfolio.name,
        "holdings": portfolio.holdings,
        "analysis": analysis,
        "created_at": portfolio.created_at.isoformat(),
        "updated_at": portfolio.updated_at.isoformat()
    }

@router.put("/{portfolio_id}")
async def update_portfolio(
    portfolio_id: int,
    holdings: List[Holding],
    db: Session = Depends(get_db)
):
    """Update portfolio holdings"""
    portfolio = db.query(Portfolio).filter(Portfolio.id == portfolio_id).first()
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    
    holdings_data = [h.dict() for h in holdings]
    analysis = portfolio_service.analyze_portfolio(holdings_data)
    
    portfolio.holdings = holdings_data
    portfolio.total_value = analysis["total_value"]
    portfolio.risk_score = analysis["risk_score"]
    portfolio.expected_return = analysis["expected_return"]
    portfolio.diversification_score = analysis["diversification_score"]
    
    db.commit()
    
    return {
        "id": portfolio.id,
        "analysis": analysis
    }

