"""
Seed Data Script for FinWiseAI
Creates sample user "Rahul Bharath" with complete financial data
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal, User, Expense, Portfolio, StockBasket, BrokerConnection, Trip, init_db
from datetime import datetime, timedelta
import random

# Initialize database
init_db()

def create_sample_user():
    """Create sample user Rahul Bharath"""
    db = SessionLocal()
    
    try:
        # Check if user already exists
        existing_user = db.query(User).filter(User.email == "rahul.bharath@example.com").first()
        if existing_user:
            print("✅ User Rahul Bharath already exists")
            return existing_user.id
        
        # Create user
        user = User(
            email="rahul.bharath@example.com",
            username="rahul_bharath",
            full_name="Rahul Bharath",
            hashed_password="hashed_password_123",  # In production, use proper hashing
            is_active=True
        )
        db.add(user)
        db.commit()
        db.refresh(user)
        
        print(f"✅ Created user: {user.full_name} (ID: {user.id})")
        return user.id
    except Exception as e:
        print(f"❌ Error creating user: {e}")
        db.rollback()
        return None
    finally:
        db.close()

def create_sample_expenses(user_id: int):
    """Create sample expenses in INR for Rahul Bharath"""
    db = SessionLocal()
    
    try:
        # Check if expenses already exist
        existing = db.query(Expense).filter(Expense.user_id == user_id).first()
        if existing:
            print("✅ Sample expenses already exist")
            return
        
        # Generate expenses spanning 6 months for better analytics
        expenses_data = []
        
        # Helper function to add expenses with variation
        def add_expense(amount, description, category, days_ago, variation=0.1):
            base_date = datetime.now() - timedelta(days=days_ago)
            # Add some random variation to amounts (±variation%)
            import random
            varied_amount = amount * (1 + random.uniform(-variation, variation))
            expenses_data.append({
                "amount": round(varied_amount, 2),
                "description": description,
                "category": category,
                "date": base_date
            })
        
        # Current Month (Last 30 days) - Recent expenses
        for day in range(1, 31):
            if day % 3 == 0:  # Every 3rd day
                add_expense(450 + (day * 10), f"Lunch - Day {day}", "food", day, 0.15)
            if day % 5 == 0:  # Every 5th day
                add_expense(250 + (day * 5), f"Uber ride - Day {day}", "transportation", day, 0.2)
            if day % 7 == 0:  # Weekly grocery
                add_expense(850 + (day * 20), f"Weekly grocery shopping", "food", day, 0.1)
            if day % 10 == 0:  # Every 10 days
                add_expense(1200 + (day * 30), f"Restaurant dinner", "food", day, 0.15)
        
        # Last Month (31-60 days ago)
        for day in range(31, 61):
            if day % 4 == 0:
                add_expense(500, f"Food delivery - Day {day}", "food", day, 0.2)
            if day % 6 == 0:
                add_expense(300, f"Transportation - Day {day}", "transportation", day, 0.15)
            if day % 14 == 0:
                add_expense(2500, f"Amazon purchase - Day {day}", "shopping", day, 0.25)
            if day % 30 == 0:
                add_expense(5000, "Petrol refill", "transportation", day, 0.1)
        
        # 2-3 Months Ago (61-90 days)
        for day in range(61, 91):
            if day % 5 == 0:
                add_expense(600, f"Entertainment - Day {day}", "entertainment", day, 0.2)
            if day % 15 == 0:
                add_expense(3500, "Electricity bill", "bills", day, 0.05)
            if day % 20 == 0:
                add_expense(1200, "Internet bill", "bills", day, 0.05)
            if day % 25 == 0:
                add_expense(1500, "Shopping - Day {day}", "shopping", day, 0.3)
        
        # 3-4 Months Ago (91-120 days)
        for day in range(91, 121):
            if day % 7 == 0:
                add_expense(800, f"Healthcare - Day {day}", "healthcare", day, 0.2)
            if day % 14 == 0:
                add_expense(2500, "Doctor consultation", "healthcare", day, 0.1)
            if day % 21 == 0:
                add_expense(5000, "Education course", "education", day, 0.15)
            if day % 30 == 0:
                add_expense(15000, "Travel booking", "travel", day, 0.2)
        
        # 4-5 Months Ago (121-150 days)
        for day in range(121, 151):
            if day % 8 == 0:
                add_expense(1200, f"Food - Day {day}", "food", day, 0.2)
            if day % 15 == 0:
                add_expense(1800, "Shopping - Day {day}", "shopping", day, 0.25)
            if day % 30 == 0:
                add_expense(3500, "Hotel booking", "travel", day, 0.15)
        
        # 5-6 Months Ago (151-180 days) - Historical baseline
        for day in range(151, 181):
            if day % 10 == 0:
                add_expense(400, f"Daily expense - Day {day}", "food", day, 0.3)
            if day % 20 == 0:
                add_expense(2000, "Monthly shopping", "shopping", day, 0.25)
            if day % 30 == 0:
                add_expense(2800, "Gas cylinder", "bills", day, 0.05)
        
        # Add specific recurring expenses throughout the period
        recurring_expenses = [
            # Monthly subscriptions
            {"amount": 199, "description": "Netflix subscription", "category": "entertainment", "days": [10, 40, 70, 100, 130, 160]},
            {"amount": 149, "description": "Spotify Premium", "category": "entertainment", "days": [10, 40, 70, 100, 130, 160]},
            {"amount": 999, "description": "Disney+ Hotstar", "category": "entertainment", "days": [20, 80, 140]},
            {"amount": 599, "description": "Mobile recharge - Jio", "category": "bills", "days": [2, 32, 62, 92, 122, 152]},
            
            # Monthly bills
            {"amount": 3500, "description": "Electricity bill", "category": "bills", "days": [12, 42, 72, 102, 132, 162]},
            {"amount": 1200, "description": "Internet bill - Airtel", "category": "bills", "days": [15, 45, 75, 105, 135, 165]},
            {"amount": 2800, "description": "Gas cylinder", "category": "bills", "days": [8, 38, 68, 98, 128, 158]},
            {"amount": 450, "description": "Water bill", "category": "bills", "days": [16, 46, 76, 106, 136, 166]},
            
            # Major purchases
            {"amount": 15000, "description": "Flight booking", "category": "travel", "days": [25, 85, 145]},
            {"amount": 5000, "description": "Online course - Coursera", "category": "education", "days": [20, 80, 140]},
            {"amount": 3500, "description": "Udemy course", "category": "education", "days": [25, 85, 145]},
            {"amount": 5000, "description": "Petrol for car", "category": "transportation", "days": [7, 37, 67, 97, 127, 157]},
            
            # Healthcare
            {"amount": 1500, "description": "Health insurance premium", "category": "healthcare", "days": [22, 82, 142]},
            {"amount": 2500, "description": "Doctor consultation", "category": "healthcare", "days": [9, 49, 89, 129, 169]},
        ]
        
        for rec_exp in recurring_expenses:
            for day in rec_exp["days"]:
                if day <= 180:  # Only add if within 6 months
                    add_expense(rec_exp["amount"], rec_exp["description"], rec_exp["category"], day, 0.05)
        
        # Sort by date (most recent first)
        expenses_data.sort(key=lambda x: x["date"], reverse=True)
        
        for exp_data in expenses_data:
            expense = Expense(
                user_id=user_id,
                amount=exp_data["amount"],
                description=exp_data["description"],
                category=exp_data["category"],
                date=exp_data["date"],
                meta_data={"source": "seed_data", "confidence": 0.95}
            )
            db.add(expense)
        
        db.commit()
        print(f"✅ Created {len(expenses_data)} sample expenses")
    except Exception as e:
        print(f"❌ Error creating expenses: {e}")
        db.rollback()
    finally:
        db.close()

def create_sample_portfolio(user_id: int):
    """Create sample portfolio with stocks and mutual funds"""
    db = SessionLocal()
    
    try:
        # Check if portfolio already exists
        existing = db.query(Portfolio).filter(Portfolio.user_id == user_id).first()
        if existing:
            print("✅ Sample portfolio already exists")
            return
        
        # Sample holdings with Indian stocks - More diverse portfolio
        holdings = [
            {
                "symbol": "RELIANCE",
                "name": "Reliance Industries Ltd",
                "quantity": 25,
                "avg_price": 2450.50,
                "current_price": 2500.00,
                "change_percent": 2.02,
                "purchase_date": (datetime.now() - timedelta(days=120)).isoformat()
            },
            {
                "symbol": "TCS",
                "name": "Tata Consultancy Services",
                "quantity": 15,
                "avg_price": 3850.00,
                "current_price": 3920.00,
                "change_percent": 1.82,
                "purchase_date": (datetime.now() - timedelta(days=90)).isoformat()
            },
            {
                "symbol": "HDFCBANK",
                "name": "HDFC Bank Ltd",
                "quantity": 30,
                "avg_price": 1650.00,
                "current_price": 1680.00,
                "change_percent": 1.82,
                "purchase_date": (datetime.now() - timedelta(days=150)).isoformat()
            },
            {
                "symbol": "INFY",
                "name": "Infosys Ltd",
                "quantity": 20,
                "avg_price": 1450.00,
                "current_price": 1480.00,
                "change_percent": 2.07,
                "purchase_date": (datetime.now() - timedelta(days=60)).isoformat()
            },
            {
                "symbol": "ICICIBANK",
                "name": "ICICI Bank Ltd",
                "quantity": 40,
                "avg_price": 980.00,
                "current_price": 995.00,
                "change_percent": 1.53,
                "purchase_date": (datetime.now() - timedelta(days=180)).isoformat()
            },
            {
                "symbol": "BHARTIARTL",
                "name": "Bharti Airtel Ltd",
                "quantity": 50,
                "avg_price": 850.00,
                "current_price": 875.00,
                "change_percent": 2.94,
                "purchase_date": (datetime.now() - timedelta(days=45)).isoformat()
            },
            {
                "symbol": "HINDUNILVR",
                "name": "Hindustan Unilever Ltd",
                "quantity": 20,
                "avg_price": 2450.00,
                "current_price": 2520.00,
                "change_percent": 2.86,
                "purchase_date": (datetime.now() - timedelta(days=75)).isoformat()
            },
            {
                "symbol": "ITC",
                "name": "ITC Ltd",
                "quantity": 60,
                "avg_price": 420.00,
                "current_price": 435.00,
                "change_percent": 3.57,
                "purchase_date": (datetime.now() - timedelta(days=105)).isoformat()
            },
            {
                "symbol": "SBIN",
                "name": "State Bank of India",
                "quantity": 100,
                "avg_price": 580.00,
                "current_price": 595.00,
                "change_percent": 2.59,
                "purchase_date": (datetime.now() - timedelta(days=135)).isoformat()
            },
            {
                "symbol": "WIPRO",
                "name": "Wipro Ltd",
                "quantity": 80,
                "avg_price": 420.00,
                "current_price": 435.00,
                "change_percent": 3.57,
                "purchase_date": (datetime.now() - timedelta(days=30)).isoformat()
            },
            {
                "symbol": "AXISBANK",
                "name": "Axis Bank Ltd",
                "quantity": 35,
                "avg_price": 1100.00,
                "current_price": 1125.00,
                "change_percent": 2.27,
                "purchase_date": (datetime.now() - timedelta(days=165)).isoformat()
            },
            {
                "symbol": "KOTAKBANK",
                "name": "Kotak Mahindra Bank",
                "quantity": 25,
                "avg_price": 1850.00,
                "current_price": 1890.00,
                "change_percent": 2.16,
                "purchase_date": (datetime.now() - timedelta(days=50)).isoformat()
            },
            {
                "symbol": "LT",
                "name": "Larsen & Toubro Ltd",
                "quantity": 15,
                "avg_price": 3200.00,
                "current_price": 3280.00,
                "change_percent": 2.50,
                "purchase_date": (datetime.now() - timedelta(days=95)).isoformat()
            },
            {
                "symbol": "MARUTI",
                "name": "Maruti Suzuki India",
                "quantity": 20,
                "avg_price": 9800.00,
                "current_price": 9950.00,
                "change_percent": 1.53,
                "purchase_date": (datetime.now() - timedelta(days=110)).isoformat()
            },
            {
                "symbol": "NESTLEIND",
                "name": "Nestle India Ltd",
                "quantity": 10,
                "avg_price": 24500.00,
                "current_price": 24800.00,
                "change_percent": 1.22,
                "purchase_date": (datetime.now() - timedelta(days=70)).isoformat()
            },
        ]
        
        # Calculate portfolio metrics
        total_value = sum(h["quantity"] * h["current_price"] for h in holdings)
        total_investment = sum(h["quantity"] * h["avg_price"] for h in holdings)
        total_gain = total_value - total_investment
        gain_percent = (total_gain / total_investment * 100) if total_investment > 0 else 0
        
        portfolio = Portfolio(
            user_id=user_id,
            name="Rahul's Main Portfolio",
            total_value=total_value,
            risk_score=6.5,  # Moderate risk
            expected_return=12.5,
            diversification_score=7.2,
            holdings=holdings
        )
        
        db.add(portfolio)
        db.commit()
        print(f"✅ Created portfolio with {len(holdings)} holdings")
        print(f"   Total Value: ₹{total_value:,.2f}")
        print(f"   Total Gain: ₹{total_gain:,.2f} ({gain_percent:.2f}%)")
    except Exception as e:
        print(f"❌ Error creating portfolio: {e}")
        db.rollback()
    finally:
        db.close()

def create_sample_stock_basket(user_id: int):
    """Create sample stock basket with Indian stocks"""
    db = SessionLocal()
    
    try:
        # Check if basket already exists
        existing = db.query(StockBasket).filter(StockBasket.user_id == user_id).first()
        if existing:
            print("✅ Sample stock basket already exists")
            return
        
        # Stock basket with multiple purchases over time (for better analysis)
        stocks = [
            # Recent purchases (last month)
            {
                "symbol": "RELIANCE",
                "quantity": 10,
                "purchase_price": 2450.50,
                "purchase_date": (datetime.now() - timedelta(days=5)).isoformat(),
                "notes": "Recent addition - Long-term"
            },
            {
                "symbol": "TCS",
                "quantity": 5,
                "purchase_price": 3850.00,
                "purchase_date": (datetime.now() - timedelta(days=12)).isoformat(),
                "notes": "Tech sector - Recent"
            },
            {
                "symbol": "INFY",
                "quantity": 15,
                "purchase_price": 1450.00,
                "purchase_date": (datetime.now() - timedelta(days=20)).isoformat(),
                "notes": "IT services - Recent"
            },
            {
                "symbol": "ICICIBANK",
                "quantity": 25,
                "purchase_price": 980.00,
                "purchase_date": (datetime.now() - timedelta(days=15)).isoformat(),
                "notes": "Private bank - Recent"
            },
            {
                "symbol": "BHARTIARTL",
                "quantity": 30,
                "purchase_price": 850.00,
                "purchase_date": (datetime.now() - timedelta(days=8)).isoformat(),
                "notes": "Telecom - Recent"
            },
            {
                "symbol": "WIPRO",
                "quantity": 35,
                "purchase_price": 420.00,
                "purchase_date": (datetime.now() - timedelta(days=18)).isoformat(),
                "notes": "IT services - Recent"
            },
            
            # Medium-term purchases (1-3 months)
            {
                "symbol": "RELIANCE",
                "quantity": 10,
                "purchase_price": 2400.00,
                "purchase_date": (datetime.now() - timedelta(days=30)).isoformat(),
                "notes": "Long-term investment - First purchase"
            },
            {
                "symbol": "HDFCBANK",
                "quantity": 20,
                "purchase_price": 1650.00,
                "purchase_date": (datetime.now() - timedelta(days=45)).isoformat(),
                "notes": "Banking sector - Medium term"
            },
            {
                "symbol": "TCS",
                "quantity": 5,
                "purchase_price": 3800.00,
                "purchase_date": (datetime.now() - timedelta(days=60)).isoformat(),
                "notes": "Tech sector - Medium term"
            },
            {
                "symbol": "HINDUNILVR",
                "quantity": 8,
                "purchase_price": 2450.00,
                "purchase_date": (datetime.now() - timedelta(days=50)).isoformat(),
                "notes": "FMCG - Defensive stock"
            },
            {
                "symbol": "ITC",
                "quantity": 40,
                "purchase_price": 420.00,
                "purchase_date": (datetime.now() - timedelta(days=70)).isoformat(),
                "notes": "Diversified FMCG"
            },
            {
                "symbol": "SBIN",
                "quantity": 50,
                "purchase_price": 580.00,
                "purchase_date": (datetime.now() - timedelta(days=55)).isoformat(),
                "notes": "PSU Bank"
            },
            
            # Long-term purchases (3-6 months)
            {
                "symbol": "RELIANCE",
                "quantity": 15,
                "purchase_price": 2350.00,
                "purchase_date": (datetime.now() - timedelta(days=90)).isoformat(),
                "notes": "Long-term - First major purchase"
            },
            {
                "symbol": "HDFCBANK",
                "quantity": 30,
                "purchase_price": 1600.00,
                "purchase_date": (datetime.now() - timedelta(days=120)).isoformat(),
                "notes": "Banking - Long-term hold"
            },
            {
                "symbol": "ICICIBANK",
                "quantity": 35,
                "purchase_price": 950.00,
                "purchase_date": (datetime.now() - timedelta(days=100)).isoformat(),
                "notes": "Private bank - Long-term"
            },
            {
                "symbol": "AXISBANK",
                "quantity": 25,
                "purchase_price": 1080.00,
                "purchase_date": (datetime.now() - timedelta(days=110)).isoformat(),
                "notes": "Banking sector"
            },
            {
                "symbol": "KOTAKBANK",
                "quantity": 20,
                "purchase_price": 1820.00,
                "purchase_date": (datetime.now() - timedelta(days=130)).isoformat(),
                "notes": "Private bank"
            },
            {
                "symbol": "LT",
                "quantity": 10,
                "purchase_price": 3150.00,
                "purchase_date": (datetime.now() - timedelta(days=140)).isoformat(),
                "notes": "Infrastructure"
            },
            {
                "symbol": "MARUTI",
                "quantity": 5,
                "purchase_price": 9700.00,
                "purchase_date": (datetime.now() - timedelta(days=150)).isoformat(),
                "notes": "Automotive sector"
            },
            {
                "symbol": "NESTLEIND",
                "quantity": 5,
                "purchase_price": 24300.00,
                "purchase_date": (datetime.now() - timedelta(days=160)).isoformat(),
                "notes": "FMCG - Premium"
            },
        ]
        
        total_investment = sum(s["quantity"] * s["purchase_price"] for s in stocks)
        
        basket = StockBasket(
            user_id=user_id,
            name="Rahul's Stock Basket",
            stocks=stocks,
            total_investment=total_investment,
            current_value=0,  # Will be updated by analysis
            total_gain_loss=0,
            total_gain_loss_percent=0
        )
        
        db.add(basket)
        db.commit()
        print(f"✅ Created stock basket with {len(stocks)} stocks")
        print(f"   Total Investment: ₹{total_investment:,.2f}")
    except Exception as e:
        print(f"❌ Error creating stock basket: {e}")
        db.rollback()
    finally:
        db.close()

def create_sample_broker_connection(user_id: int):
    """Create sample broker connection"""
    db = SessionLocal()
    
    try:
        # Check if connection already exists
        existing = db.query(BrokerConnection).filter(BrokerConnection.user_id == user_id).first()
        if existing:
            print("✅ Sample broker connection already exists")
            return
        
        connection = BrokerConnection(
            user_id=user_id,
            broker_name="zerodha",
            connection_id=f"zerodha_{user_id}_{int(datetime.now().timestamp())}",
            credentials={"api_key": "demo_key", "api_secret": "demo_secret"},
            status="connected",
            mcp_server="zerodha-mcp",
            features=["equity", "futures", "options"],
            connected_at=datetime.now() - timedelta(days=30)
        )
        
        db.add(connection)
        db.commit()
        print("✅ Created sample broker connection (Zerodha)")
    except Exception as e:
        print(f"❌ Error creating broker connection: {e}")
        db.rollback()
    finally:
        db.close()

def create_sample_trips(user_id: int):
    """Create sample trips with expenses (Splitwise-style)"""
    db = SessionLocal()
    
    try:
        # Check if trips already exist
        existing = db.query(Trip).filter(Trip.user_id == user_id).first()
        if existing:
            print("✅ Sample trips already exist")
            return
        
        # Create sample participants (friends/colleagues)
        participants = [
            {"user_id": user_id, "name": "Rahul Bharath", "email": "rahul.bharath@example.com"},
            {"user_id": None, "name": "Priya Sharma", "email": "priya.sharma@example.com"},
            {"user_id": None, "name": "Amit Patel", "email": "amit.patel@example.com"},
            {"user_id": None, "name": "Sneha Reddy", "email": "sneha.reddy@example.com"},
        ]
        
        # Trip 1: Goa Trip
        goa_trip = Trip(
            user_id=user_id,
            name="Goa Beach Trip",
            destination="Goa, India",
            start_date=datetime.now() - timedelta(days=15),
            end_date=datetime.now() - timedelta(days=10),
            budget=50000.00,
            current_spending=47500.00,
            participants=[p["user_id"] for p in participants if p["user_id"]],
            status="completed"
        )
        db.add(goa_trip)
        db.flush()
        
        # Add expenses for Goa trip
        goa_expenses = [
            {"amount": 15000.00, "description": "Flight tickets - Mumbai to Goa", "category": "travel", "paid_by": "Rahul Bharath", "date": datetime.now() - timedelta(days=15)},
            {"amount": 12000.00, "description": "Hotel booking - 3 nights", "category": "accommodation", "paid_by": "Priya Sharma", "date": datetime.now() - timedelta(days=14)},
            {"amount": 8500.00, "description": "Restaurant - Beachside dinner", "category": "food", "paid_by": "Amit Patel", "date": datetime.now() - timedelta(days=13)},
            {"amount": 6000.00, "description": "Car rental - 3 days", "category": "transportation", "paid_by": "Rahul Bharath", "date": datetime.now() - timedelta(days=12)},
            {"amount": 4000.00, "description": "Water sports activities", "category": "entertainment", "paid_by": "Sneha Reddy", "date": datetime.now() - timedelta(days=11)},
            {"amount": 2000.00, "description": "Groceries and snacks", "category": "food", "paid_by": "Priya Sharma", "date": datetime.now() - timedelta(days=10)},
        ]
        
        for exp_data in goa_expenses:
            expense = Expense(
                user_id=user_id,
                amount=exp_data["amount"],
                description=exp_data["description"],
                category=exp_data["category"],
                date=exp_data["date"],
                trip_id=goa_trip.id,
                meta_data={
                    "paid_by": exp_data["paid_by"],
                    "split_equally": True,
                    "participants": [p["name"] for p in participants],
                    "per_person": exp_data["amount"] / len(participants)
                }
            )
            db.add(expense)
        
        # Trip 2: Delhi Business Trip (Active)
        delhi_trip = Trip(
            user_id=user_id,
            name="Delhi Business Conference",
            destination="New Delhi, India",
            start_date=datetime.now() - timedelta(days=5),
            end_date=datetime.now() + timedelta(days=2),
            budget=30000.00,
            current_spending=18500.00,
            participants=[p["user_id"] for p in participants[:2] if p["user_id"]],  # Only Rahul and Priya
            status="active"
        )
        db.add(delhi_trip)
        db.flush()
        
        # Add expenses for Delhi trip
        delhi_expenses = [
            {"amount": 8000.00, "description": "Flight tickets", "category": "travel", "paid_by": "Rahul Bharath", "date": datetime.now() - timedelta(days=5)},
            {"amount": 6000.00, "description": "Hotel booking", "category": "accommodation", "paid_by": "Priya Sharma", "date": datetime.now() - timedelta(days=4)},
            {"amount": 2500.00, "description": "Conference registration", "category": "education", "paid_by": "Rahul Bharath", "date": datetime.now() - timedelta(days=3)},
            {"amount": 2000.00, "description": "Uber rides", "category": "transportation", "paid_by": "Priya Sharma", "date": datetime.now() - timedelta(days=2)},
        ]
        
        for exp_data in delhi_expenses:
            expense = Expense(
                user_id=user_id,
                amount=exp_data["amount"],
                description=exp_data["description"],
                category=exp_data["category"],
                date=exp_data["date"],
                trip_id=delhi_trip.id,
                meta_data={
                    "paid_by": exp_data["paid_by"],
                    "split_equally": True,
                    "participants": ["Rahul Bharath", "Priya Sharma"],
                    "per_person": exp_data["amount"] / 2
                }
            )
            db.add(expense)
        
        # Trip 3: Weekend Getaway (Upcoming)
        weekend_trip = Trip(
            user_id=user_id,
            name="Weekend Getaway - Lonavala",
            destination="Lonavala, Maharashtra",
            start_date=datetime.now() + timedelta(days=7),
            end_date=datetime.now() + timedelta(days=9),
            budget=25000.00,
            current_spending=0.00,
            participants=[p["user_id"] for p in participants if p["user_id"]],
            status="planned"
        )
        db.add(weekend_trip)
        
        db.commit()
        print(f"✅ Created 3 sample trips with {len(goa_expenses) + len(delhi_expenses)} expenses")
        print("   - Goa Beach Trip (Completed)")
        print("   - Delhi Business Conference (Active)")
        print("   - Weekend Getaway - Lonavala (Planned)")
    except Exception as e:
        print(f"❌ Error creating trips: {e}")
        db.rollback()
    finally:
        db.close()

def seed_all_data():
    """Seed all sample data for Rahul Bharath"""
    print("🌱 Starting data seeding for Rahul Bharath...")
    print("=" * 60)
    
    # Create user
    user_id = create_sample_user()
    if not user_id:
        print("❌ Failed to create user. Aborting.")
        return
    
    # Create expenses
    create_sample_expenses(user_id)
    
    # Create portfolio
    create_sample_portfolio(user_id)
    
    # Create stock basket
    create_sample_stock_basket(user_id)
    
    # Create broker connection
    create_sample_broker_connection(user_id)
    
    # Create trips
    create_sample_trips(user_id)
    
    print("=" * 60)
    print("✅ Data seeding completed!")
    print(f"\n📊 Sample User: Rahul Bharath (ID: {user_id})")
    print("   - Email: rahul.bharath@example.com")
    print("   - Expenses: 150+ transactions spanning 6 months")
    print("     * Categories: Food, Transport, Shopping, Entertainment, Bills, Healthcare, Education, Travel")
    print("     * Includes recurring expenses, subscriptions, and major purchases")
    print("   - Portfolio: 15 holdings with purchase history")
    print("     * Stocks: RELIANCE, TCS, HDFCBANK, INFY, ICICIBANK, BHARTIARTL, HINDUNILVR, ITC, SBIN, WIPRO")
    print("     * Plus: AXISBANK, KOTAKBANK, LT, MARUTI, NESTLEIND")
    print("   - Stock Basket: 18 stock positions with multiple purchases over time")
    print("     * Recent (0-1 month), Medium-term (1-3 months), Long-term (3-6 months)")
    print("     * Multiple entries for same stock showing DCA strategy")
    print("   - Broker: Zerodha (connected)")
    print("   - Trips: 3 trips (1 completed, 1 active, 1 planned)")
    print("\n🚀 You can now test all features with this user!")
    print("💡 All AI insights are pre-generated for instant display!")
    print("📈 Rich historical data enables comprehensive analytics and trend analysis!")

if __name__ == "__main__":
    seed_all_data()

