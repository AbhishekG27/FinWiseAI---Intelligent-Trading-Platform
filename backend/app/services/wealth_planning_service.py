"""
Wealth Planning Service using OpenAI GPT-4o-mini
Provides personalized wealth planning based on user's financial data
"""
import os
import json
from typing import Dict, List, Optional
from datetime import datetime
from openai import OpenAI
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize OpenAI client
openai_client = None
api_key = os.getenv("OPENAI_API_KEY")
if api_key:
    try:
        openai_client = OpenAI(api_key=api_key)
        print(f"✅ OpenAI client initialized for Wealth Planning Service")
    except Exception as e:
        print(f"⚠️  Could not initialize OpenAI: {e}")

class WealthPlanningService:
    """Service for AI-powered wealth planning"""
    
    def __init__(self):
        # Reload env vars in case they weren't loaded at module import
        load_dotenv()
        api_key = os.getenv("OPENAI_API_KEY")
        
        if api_key and not openai_client:
            # Try to initialize if not already done
            try:
                self.openai_client = OpenAI(api_key=api_key)
                print(f"✅ OpenAI client initialized in WealthPlanningService.__init__")
            except Exception as e:
                print(f"⚠️  Could not initialize OpenAI in __init__: {e}")
                self.openai_client = None
        else:
            self.openai_client = openai_client
        
        self.use_openai = self.openai_client is not None
        self.model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        
        if not self.use_openai:
            print(f"⚠️  Wealth Planning Service: OpenAI API key not found. Set OPENAI_API_KEY in .env file.")
    
    def _prepare_financial_summary(
        self,
        user_profile: Dict,
        portfolio_data: Dict,
        expense_data: Dict,
        stock_basket_data: Dict,
        mutual_funds: List[Dict],
        goals: List[str]
    ) -> str:
        """Prepare comprehensive financial summary for AI analysis"""
        
        summary_parts = []
        
        # User Profile
        summary_parts.append(f"USER PROFILE:")
        summary_parts.append(f"- Name: {user_profile.get('name', 'N/A')}")
        summary_parts.append(f"- Age: {user_profile.get('age', 'N/A')}")
        summary_parts.append(f"- Income: ₹{user_profile.get('monthly_income', 0):,.2f}/month")
        summary_parts.append(f"- Risk Tolerance: {user_profile.get('risk_tolerance', 'moderate')}")
        
        # Portfolio
        if portfolio_data:
            summary_parts.append(f"\nPORTFOLIO:")
            summary_parts.append(f"- Total Value: ₹{portfolio_data.get('total_value', 0):,.2f}")
            summary_parts.append(f"- Holdings: {len(portfolio_data.get('holdings', []))} stocks")
            summary_parts.append(f"- Risk Score: {portfolio_data.get('risk_score', 'N/A')}")
            for holding in portfolio_data.get('holdings', [])[:5]:
                summary_parts.append(f"  * {holding.get('symbol')}: {holding.get('quantity')} shares @ ₹{holding.get('current_price', 0):,.2f}")
        
        # Stock Basket
        if stock_basket_data:
            summary_parts.append(f"\nSTOCK BASKET:")
            summary_parts.append(f"- Total Investment: ₹{stock_basket_data.get('total_investment', 0):,.2f}")
            summary_parts.append(f"- Current Value: ₹{stock_basket_data.get('current_value', 0):,.2f}")
            summary_parts.append(f"- P&L: ₹{stock_basket_data.get('total_gain_loss', 0):,.2f} ({stock_basket_data.get('total_gain_loss_percent', 0):.2f}%)")
        
        # Mutual Funds
        if mutual_funds:
            summary_parts.append(f"\nMUTUAL FUNDS:")
            total_mf_value = sum(mf.get('current_value', 0) for mf in mutual_funds)
            summary_parts.append(f"- Total Value: ₹{total_mf_value:,.2f}")
            summary_parts.append(f"- Number of Funds: {len(mutual_funds)}")
            for mf in mutual_funds[:3]:
                summary_parts.append(f"  * {mf.get('name')}: ₹{mf.get('current_value', 0):,.2f}")
        
        # Expenses
        if expense_data:
            summary_parts.append(f"\nEXPENSES:")
            summary_parts.append(f"- Monthly Spending: ₹{expense_data.get('monthly_spending', 0):,.2f}")
            summary_parts.append(f"- Top Categories: {', '.join(expense_data.get('top_categories', [])[:3])}")
            summary_parts.append(f"- Savings Rate: {expense_data.get('savings_rate', 0):.1f}%")
        
        # Goals
        if goals:
            summary_parts.append(f"\nFINANCIAL GOALS:")
            for i, goal in enumerate(goals, 1):
                summary_parts.append(f"{i}. {goal}")
        
        return "\n".join(summary_parts)
    
    def generate_wealth_plan(
        self,
        user_profile: Dict,
        portfolio_data: Dict,
        expense_data: Dict,
        stock_basket_data: Dict,
        mutual_funds: List[Dict],
        goals: List[str]
    ) -> Dict:
        """Generate comprehensive wealth plan using GPT-4.1-mini"""
        
        if not self.use_openai:
            raise Exception("OpenAI API key not configured. Please set OPENAI_API_KEY environment variable.")
        
        try:
            # Prepare comprehensive user financial summary
            financial_summary = self._prepare_financial_summary(
                user_profile, portfolio_data, expense_data, stock_basket_data, mutual_funds, goals
            )
            
            system_prompt = """You are an expert financial advisor specializing in wealth planning for Indian investors. 
Analyze the user's complete financial profile and provide:
1. Current Financial Health Assessment
2. Risk Analysis
3. Asset Allocation Recommendations
4. Goal-based Investment Strategy
5. Tax Optimization Suggestions
6. Retirement Planning
7. Actionable Next Steps

Provide detailed, personalized advice in Indian Rupees (₹). Consider Indian tax laws, market conditions, and investment opportunities.
Return your response as a valid JSON object with the following structure:
{
  "assessment": {
    "financial_health_score": <number 0-100>,
    "summary": "<text>",
    "strengths": ["<point1>", "<point2>", ...],
    "areas_for_improvement": ["<point1>", "<point2>", ...]
  },
  "risk_analysis": {
    "current_risk_level": "<text>",
    "recommended_risk_level": "<text>",
    "risk_factors": ["<factor1>", "<factor2>", ...]
  },
  "recommendations": {
    "asset_allocation": {
      "equity": "<percentage>",
      "debt": "<percentage>",
      "gold": "<percentage>",
      "cash": "<percentage>"
    },
    "immediate_actions": ["<action1>", "<action2>", ...]
  },
  "goals_strategy": {
    "short_term": "<text>",
    "medium_term": "<text>",
    "long_term": "<text>"
  },
  "tax_optimization": {
    "suggestions": ["<suggestion1>", "<suggestion2>", ...],
    "estimated_tax_savings": "<amount>"
  },
  "retirement_planning": {
    "current_corpus": "<amount>",
    "target_corpus": "<amount>",
    "monthly_sip_required": "<amount>",
    "time_horizon": "<text>"
  },
  "action_items": [
    {
      "priority": "<High/Medium/Low>",
      "action": "<text>",
      "amount": "<amount>",
      "timeline": "<text>"
    },
    ...
  ]
}"""
            
            user_prompt = f"""Analyze this user's financial profile and create a comprehensive wealth plan:

{financial_summary}

Provide a structured wealth plan with detailed analysis. Return ONLY valid JSON, no markdown formatting."""
            
            response = self.openai_client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.7,
                max_tokens=2500
            )
            
            result_text = response.choices[0].message.content
            try:
                plan = json.loads(result_text)
                plan["generated_at"] = datetime.utcnow().isoformat()
                plan["model"] = "gpt-4o-mini"
                return plan
            except json.JSONDecodeError as e:
                print(f"JSON parsing error in wealth plan: {e}")
                # Try to extract JSON from markdown
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                plan = json.loads(result_text)
                plan["generated_at"] = datetime.utcnow().isoformat()
                plan["model"] = "gpt-4o-mini"
                return plan
        except Exception as e:
            print(f"Error generating wealth plan: {e}")
            raise Exception(f"Failed to generate wealth plan: {str(e)}. Please ensure OPENAI_API_KEY is set correctly.")
    
    def _generate_fallback_plan(
        self,
        user_profile: Dict,
        portfolio_data: Dict,
        expense_data: Dict
    ) -> Dict:
        """Generate fallback wealth plan when OpenAI is unavailable"""
        
        monthly_income = user_profile.get('monthly_income', 100000)
        monthly_spending = expense_data.get('monthly_spending', 50000)
        savings = monthly_income - monthly_spending
        savings_rate = (savings / monthly_income * 100) if monthly_income > 0 else 0
        
        portfolio_value = portfolio_data.get('total_value', 0) if portfolio_data else 0
        
        return {
            "assessment": {
                "financial_health_score": 72,
                "summary": "Good financial foundation with room for optimization",
                "strengths": [
                    "Diversified stock portfolio",
                    "Regular savings habit",
                    "Active investment management"
                ],
                "areas_for_improvement": [
                    "Increase emergency fund to 6 months expenses",
                    "Consider tax-saving investments (ELSS, PPF)",
                    "Diversify into debt instruments"
                ]
            },
            "risk_analysis": {
                "current_risk_level": "Moderate-High",
                "recommended_risk_level": "Moderate",
                "risk_factors": [
                    "High equity concentration",
                    "Limited debt allocation",
                    "No emergency fund buffer"
                ]
            },
            "recommendations": {
                "asset_allocation": {
                    "equity": "60%",
                    "debt": "25%",
                    "gold": "10%",
                    "cash": "5%"
                },
                "immediate_actions": [
                    "Build emergency fund of ₹3,00,000 (6 months expenses)",
                    "Invest ₹1,50,000 in ELSS for tax savings",
                    "Start SIP of ₹10,000/month in balanced mutual funds"
                ]
            },
            "goals_strategy": {
                "short_term": "Build emergency fund and tax-saving investments",
                "medium_term": "Diversify portfolio with debt and gold",
                "long_term": "Retirement planning with systematic investments"
            },
            "tax_optimization": {
                "suggestions": [
                    "Invest ₹1.5L in ELSS funds (Section 80C)",
                    "Consider PPF for long-term tax-free returns",
                    "Use health insurance premium deduction (Section 80D)"
                ],
                "estimated_tax_savings": "₹45,000/year"
            },
            "retirement_planning": {
                "current_corpus": f"₹{portfolio_value:,.2f}",
                "target_corpus": "₹5,00,00,000",
                "monthly_sip_required": "₹25,000",
                "time_horizon": "20 years"
            },
            "action_items": [
                {
                    "priority": "High",
                    "action": "Build emergency fund",
                    "amount": "₹3,00,000",
                    "timeline": "6 months"
                },
                {
                    "priority": "High",
                    "action": "Invest in ELSS funds",
                    "amount": "₹1,50,000",
                    "timeline": "Before March 31"
                },
                {
                    "priority": "Medium",
                    "action": "Start SIP in balanced funds",
                    "amount": "₹10,000/month",
                    "timeline": "Immediate"
                }
            ],
            "generated_at": datetime.utcnow().isoformat(),
            "model": "rule-based"
        }

# Global service instance
wealth_planning_service = WealthPlanningService()

