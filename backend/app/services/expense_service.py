"""
Expense Tracking and ML-based Categorization Service
"""
import re
from typing import Dict, List, Optional
from datetime import datetime
from collections import Counter

class ExpenseService:
    """ML-based expense categorization and analysis"""
    
    # Category keywords for ML-based classification
    CATEGORY_KEYWORDS = {
        "food": ["restaurant", "food", "dining", "cafe", "coffee", "grocery", "supermarket", "meal", "lunch", "dinner", "breakfast"],
        "transportation": ["taxi", "uber", "lyft", "gas", "fuel", "parking", "metro", "subway", "bus", "train", "flight", "airline"],
        "entertainment": ["movie", "cinema", "theater", "concert", "game", "sports", "netflix", "spotify", "subscription"],
        "shopping": ["store", "shop", "mall", "amazon", "purchase", "buy", "retail"],
        "housing": ["rent", "mortgage", "utilities", "electric", "water", "internet", "phone", "cable"],
        "healthcare": ["doctor", "hospital", "pharmacy", "medicine", "medical", "health"],
        "education": ["school", "university", "course", "tuition", "book", "education"],
        "travel": ["hotel", "booking", "trip", "vacation", "travel", "airbnb"],
        "bills": ["bill", "payment", "invoice", "utility"],
        "other": []
    }
    
    def categorize_expense(self, description: str, amount: float, merchant: Optional[str] = None) -> Dict:
        """Categorize expense using ML-based keyword matching"""
        text = f"{description} {merchant or ''}".lower()
        
        category_scores = {}
        for category, keywords in self.CATEGORY_KEYWORDS.items():
            score = sum(1 for keyword in keywords if keyword in text)
            if score > 0:
                category_scores[category] = score
        
        if category_scores:
            # Get category with highest score
            predicted_category = max(category_scores, key=category_scores.get)
            confidence = min(category_scores[predicted_category] / 3.0, 0.95)
        else:
            predicted_category = "other"
            confidence = 0.5
        
        return {
            "category": predicted_category,
            "confidence": confidence,
            "all_scores": category_scores
        }
    
    def analyze_spending_patterns(self, expenses: List[Dict], period: str = "month") -> Dict:
        """Analyze spending patterns and trends"""
        if not expenses:
            return {
                "total_spent": 0.0,
                "category_breakdown": {},
                "insights": [],
                "trends": []
            }
        
        # Calculate total spending
        total_spent = sum(e.get("amount", 0) for e in expenses)
        
        # Category breakdown
        category_totals = {}
        for expense in expenses:
            category = expense.get("category", "other")
            amount = expense.get("amount", 0)
            category_totals[category] = category_totals.get(category, 0) + amount
        
        # Calculate percentages
        category_breakdown = {
            cat: {
                "amount": amount,
                "percentage": (amount / total_spent * 100) if total_spent > 0 else 0
            }
            for cat, amount in category_totals.items()
        }
        
        # Generate insights
        insights = self._generate_insights(category_breakdown, total_spent, expenses)
        
        # Calculate trends (simplified)
        trends = self._calculate_trends(expenses)
        
        return {
            "total_spent": total_spent,
            "category_breakdown": category_breakdown,
            "insights": insights,
            "trends": trends,
            "expense_count": len(expenses)
        }
    
    def _generate_insights(
        self,
        category_breakdown: Dict,
        total_spent: float,
        expenses: List[Dict]
    ) -> List[str]:
        """Generate spending insights"""
        insights = []
        
        # Find largest category
        if category_breakdown:
            largest_category = max(category_breakdown, key=lambda k: category_breakdown[k]["amount"])
            largest_pct = category_breakdown[largest_category]["percentage"]
            insights.append(f"Largest spending category: {largest_category} ({largest_pct:.1f}%)")
        
        # Check for unusual spending
        food_spending = category_breakdown.get("food", {}).get("amount", 0)
        if total_spent > 0 and (food_spending / total_spent) > 0.3:
            insights.append("High spending on food (over 30% of total). Consider meal planning to reduce costs.")
        
        # Check for frequent small expenses
        small_expenses = [e for e in expenses if e.get("amount", 0) < 10]
        if len(small_expenses) > len(expenses) * 0.5:
            insights.append("Many small expenses detected. These can add up quickly - consider tracking them more carefully.")
        
        # Savings opportunity
        if total_spent > 0:
            potential_savings = total_spent * 0.1  # 10% savings potential
            insights.append(f"Potential monthly savings: ₹{potential_savings:.2f} (10% reduction target)")
        
        return insights
    
    def _calculate_trends(self, expenses: List[Dict]) -> List[Dict]:
        """Calculate spending trends"""
        # Group by month
        monthly_spending = {}
        for expense in expenses:
            date_str = expense.get("date", datetime.utcnow().isoformat())
            try:
                date = datetime.fromisoformat(date_str.replace('Z', '+00:00'))
                month_key = f"{date.year}-{date.month:02d}"
                monthly_spending[month_key] = monthly_spending.get(month_key, 0) + expense.get("amount", 0)
            except:
                pass
        
        trends = [
            {"month": month, "amount": amount}
            for month, amount in sorted(monthly_spending.items())
        ]
        
        return trends
    
    def detect_anomalies(self, expenses: List[Dict]) -> List[Dict]:
        """Detect unusual spending patterns"""
        anomalies = []
        
        if not expenses:
            return anomalies
        
        # Calculate average spending
        amounts = [e.get("amount", 0) for e in expenses]
        avg_amount = sum(amounts) / len(amounts) if amounts else 0
        std_dev = (sum((x - avg_amount) ** 2 for x in amounts) / len(amounts)) ** 0.5 if amounts else 0
        
        # Find outliers (more than 2 standard deviations)
        threshold = avg_amount + (2 * std_dev)
        
        for expense in expenses:
            amount = expense.get("amount", 0)
            if amount > threshold:
                anomalies.append({
                    "expense_id": expense.get("id"),
                    "amount": amount,
                    "description": expense.get("description", ""),
                    "reason": f"Unusually high amount (₹{amount:.2f} vs average ₹{avg_amount:.2f})",
                    "severity": "high" if amount > threshold * 1.5 else "medium"
                })
        
        return anomalies

# Global expense service
expense_service = ExpenseService()

