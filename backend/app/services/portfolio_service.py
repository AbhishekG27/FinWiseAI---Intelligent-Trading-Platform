"""
Portfolio Management and Optimization Service
"""
import numpy as np
from typing import Dict, List, Optional
from datetime import datetime

class PortfolioService:
    """Portfolio optimization and analysis"""
    
    def analyze_portfolio(self, holdings: List[Dict]) -> Dict:
        """Analyze portfolio composition and performance"""
        if not holdings:
            return {
                "total_value": 0.0,
                "risk_score": 0.0,
                "expected_return": 0.0,
                "diversification_score": 0.0,
                "recommendations": []
            }
        
        total_value = sum(h.get("value", 0) for h in holdings)
        
        # Calculate risk score (weighted average)
        risk_scores = []
        returns = []
        weights = []
        
        for holding in holdings:
            value = holding.get("value", 0)
            if total_value > 0:
                weight = value / total_value
                weights.append(weight)
                
                # Risk score based on asset type
                asset_type = holding.get("type", "stock").lower()
                if asset_type in ["stock", "equity"]:
                    risk = holding.get("risk", 7)  # Default high risk for stocks
                elif asset_type in ["bond", "fixed income"]:
                    risk = holding.get("risk", 3)  # Lower risk for bonds
                else:
                    risk = holding.get("risk", 5)  # Medium risk
                
                risk_scores.append(risk * weight)
                returns.append(holding.get("expected_return", 5.0) * weight)
        
        portfolio_risk = sum(risk_scores) if risk_scores else 5.0
        expected_return = sum(returns) if returns else 5.0
        
        # Calculate diversification score
        diversification_score = self._calculate_diversification(holdings)
        
        # Generate recommendations
        recommendations = self._generate_recommendations(
            holdings, portfolio_risk, diversification_score
        )
        
        return {
            "total_value": total_value,
            "risk_score": round(portfolio_risk, 2),
            "expected_return": round(expected_return, 2),
            "diversification_score": round(diversification_score, 2),
            "recommendations": recommendations,
            "holdings_count": len(holdings)
        }
    
    def _calculate_diversification(self, holdings: List[Dict]) -> float:
        """Calculate portfolio diversification score (0-10)"""
        if not holdings:
            return 0.0
        
        # Count unique sectors/asset types
        sectors = set()
        asset_types = set()
        
        for holding in holdings:
            sector = holding.get("sector", "unknown")
            asset_type = holding.get("type", "unknown")
            sectors.add(sector)
            asset_types.add(asset_type)
        
        # Diversification based on number of unique holdings
        num_holdings = len(holdings)
        sector_diversity = len(sectors)
        type_diversity = len(asset_types)
        
        # Score calculation
        score = min(10.0, (num_holdings * 0.5) + (sector_diversity * 1.5) + (type_diversity * 2.0))
        
        return score
    
    def _generate_recommendations(
        self,
        holdings: List[Dict],
        risk_score: float,
        diversification_score: float
    ) -> List[str]:
        """Generate portfolio recommendations"""
        recommendations = []
        
        # Risk-based recommendations
        if risk_score > 7:
            recommendations.append("Consider adding more bonds to reduce portfolio risk")
        elif risk_score < 3:
            recommendations.append("Your portfolio is very conservative. Consider adding some growth stocks for better returns")
        
        # Diversification recommendations
        if diversification_score < 5:
            recommendations.append("Your portfolio lacks diversification. Consider adding international stocks and different sectors")
        
        if diversification_score < 3:
            recommendations.append("High concentration risk detected. Diversify across at least 10-15 holdings")
        
        # Sector concentration check
        sectors = {}
        total_value = sum(h.get("value", 0) for h in holdings)
        
        for holding in holdings:
            sector = holding.get("sector", "unknown")
            value = holding.get("value", 0)
            sectors[sector] = sectors.get(sector, 0) + value
        
        for sector, value in sectors.items():
            if total_value > 0 and (value / total_value) > 0.4:
                recommendations.append(f"High concentration in {sector} sector ({value/total_value*100:.1f}%). Consider diversifying")
        
        # International exposure
        international_holdings = sum(
            h.get("value", 0) for h in holdings 
            if h.get("region", "").lower() not in ["us", "united states", ""]
        )
        if total_value > 0 and (international_holdings / total_value) < 0.2:
            recommendations.append("Consider adding international exposure (target 20-30% of portfolio)")
        
        if not recommendations:
            recommendations.append("Your portfolio is well-balanced. Continue monitoring and rebalance quarterly")
        
        return recommendations
    
    def optimize_portfolio(
        self,
        current_holdings: List[Dict],
        risk_tolerance: str = "moderate",
        target_return: Optional[float] = None
    ) -> Dict:
        """Optimize portfolio allocation"""
        # Simplified portfolio optimization
        # In production, use Modern Portfolio Theory (MPT) or Black-Litterman model
        
        risk_profiles = {
            "conservative": {"stocks": 0.4, "bonds": 0.5, "alternatives": 0.1},
            "moderate": {"stocks": 0.6, "bonds": 0.3, "alternatives": 0.1},
            "aggressive": {"stocks": 0.8, "bonds": 0.15, "alternatives": 0.05}
        }
        
        target_allocation = risk_profiles.get(risk_tolerance.lower(), risk_profiles["moderate"])
        
        current_total = sum(h.get("value", 0) for h in current_holdings)
        
        # Calculate current allocation
        current_allocation = {"stocks": 0.0, "bonds": 0.0, "alternatives": 0.0}
        for holding in current_holdings:
            asset_type = holding.get("type", "stock").lower()
            value = holding.get("value", 0)
            if current_total > 0:
                weight = value / current_total
                if "bond" in asset_type or "fixed" in asset_type:
                    current_allocation["bonds"] += weight
                elif "stock" in asset_type or "equity" in asset_type:
                    current_allocation["stocks"] += weight
                else:
                    current_allocation["alternatives"] += weight
        
        # Generate rebalancing recommendations
        rebalancing = []
        for asset_class in ["stocks", "bonds", "alternatives"]:
            current_pct = current_allocation[asset_class] * 100
            target_pct = target_allocation[asset_class] * 100
            diff = target_pct - current_pct
            
            if abs(diff) > 5:  # If difference is more than 5%
                action = "increase" if diff > 0 else "decrease"
                rebalancing.append({
                    "asset_class": asset_class,
                    "current": f"{current_pct:.1f}%",
                    "target": f"{target_pct:.1f}%",
                    "action": action,
                    "adjustment": f"{abs(diff):.1f}%"
                })
        
        return {
            "current_allocation": {k: f"{v*100:.1f}%" for k, v in current_allocation.items()},
            "target_allocation": {k: f"{v*100:.1f}%" for k, v in target_allocation.items()},
            "rebalancing_needed": len(rebalancing) > 0,
            "rebalancing_actions": rebalancing,
            "risk_tolerance": risk_tolerance
        }

# Global portfolio service
portfolio_service = PortfolioService()

