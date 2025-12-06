"""
Trip Mode API Router - Group expense management
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime
from sqlalchemy.orm import Session

from app.database import get_db, Trip, Expense, User
from app.services.email_service import email_service

router = APIRouter()

class TripCreate(BaseModel):
    user_id: int
    name: str
    destination: str
    start_date: str
    end_date: str
    budget: float
    participants: List[int]  # List of user IDs

class ExpenseSplit(BaseModel):
    expense_id: int
    splits: Dict[int, float]  # user_id -> amount

@router.post("/create")
async def create_trip(trip: TripCreate, db: Session = Depends(get_db)):
    """Create a new trip"""
    start_date = datetime.fromisoformat(trip.start_date.replace('Z', '+00:00'))
    end_date = datetime.fromisoformat(trip.end_date.replace('Z', '+00:00'))
    
    db_trip = Trip(
        user_id=trip.user_id,
        name=trip.name,
        destination=trip.destination,
        start_date=start_date,
        end_date=end_date,
        budget=trip.budget,
        participants=trip.participants
    )
    
    db.add(db_trip)
    db.commit()
    db.refresh(db_trip)
    
    return {
        "id": db_trip.id,
        "name": db_trip.name,
        "destination": db_trip.destination,
        "budget": db_trip.budget,
        "current_spending": db_trip.current_spending,
        "status": db_trip.status
    }

@router.get("/user/{user_id}")
async def get_user_trips(user_id: int, db: Session = Depends(get_db)):
    """Get all trips for a user"""
    trips = db.query(Trip).filter(
        (Trip.user_id == user_id) | 
        (Trip.participants.contains([user_id]))
    ).all()
    
    return {
        "trips": [
            {
                "id": t.id,
                "name": t.name,
                "destination": t.destination,
                "budget": t.budget,
                "current_spending": t.current_spending,
                "status": t.status,
                "start_date": t.start_date.isoformat(),
                "end_date": t.end_date.isoformat()
            }
            for t in trips
        ]
    }

@router.get("/{trip_id}")
async def get_trip(trip_id: int, db: Session = Depends(get_db)):
    """Get trip details with expenses"""
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    
    expenses = db.query(Expense).filter(Expense.trip_id == trip_id).all()
    
    # Calculate splits
    total_expenses = sum(e.amount for e in expenses)
    num_participants = len(trip.participants) if trip.participants else 1
    
    return {
        "id": trip.id,
        "name": trip.name,
        "destination": trip.destination,
        "budget": trip.budget,
        "current_spending": trip.current_spending,
        "status": trip.status,
        "participants": trip.participants or [],
        "expenses": [
            {
                "id": e.id,
                "amount": e.amount,
                "description": e.description,
                "category": e.category,
                "date": e.date.isoformat()
            }
            for e in expenses
        ],
        "split_info": {
            "total_expenses": total_expenses,
            "per_person": total_expenses / num_participants if num_participants > 0 else 0,
            "remaining_budget": trip.budget - trip.current_spending
        }
    }

@router.post("/{trip_id}/expense")
async def add_trip_expense(
    trip_id: int,
    expense: dict,
    db: Session = Depends(get_db)
):
    """Add expense to trip and send email notifications"""
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    
    # Get paid by user
    paid_by_user = db.query(User).filter(User.id == expense.get("user_id")).first()
    paid_by_name = paid_by_user.full_name if paid_by_user else "Unknown"
    
    # Get participants
    participant_ids = trip.participants or []
    participants = []
    for pid in participant_ids:
        user = db.query(User).filter(User.id == pid).first()
        if user:
            participants.append({
                "user_id": user.id,
                "name": user.full_name or user.username,
                "email": user.email
            })
    
    # Calculate split (equal by default)
    split_amount = expense.get("amount", 0) / len(participants) if participants else expense.get("amount", 0)
    
    # Create expense
    db_expense = Expense(
        user_id=expense.get("user_id"),
        amount=expense.get("amount"),
        description=expense.get("description", ""),
        category=expense.get("category", "travel"),
        trip_id=trip_id,
        date=datetime.utcnow(),
        meta_data={
            "paid_by": paid_by_name,
            "split_equally": True,
            "participants": [p["name"] for p in participants],
            "per_person": split_amount
        }
    )
    
    db.add(db_expense)
    
    # Update trip spending
    trip.current_spending += expense.get("amount", 0)
    
    db.commit()
    
    # Send email notifications to all participants
    email_service.send_expense_added_notification(
        trip_name=trip.name,
        expense_description=expense.get("description", ""),
        amount=expense.get("amount", 0),
        paid_by=paid_by_name,
        participants=participants,
        split_amount=split_amount
    )
    
    return {
        "expense_id": db_expense.id,
        "trip_spending": trip.current_spending,
        "remaining_budget": trip.budget - trip.current_spending,
        "split_amount": split_amount
    }

@router.post("/split")
async def split_expense(split: ExpenseSplit, db: Session = Depends(get_db)):
    """Split expense among participants"""
    expense = db.query(Expense).filter(Expense.id == split.expense_id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    
    # Validate split amounts
    total_split = sum(split.splits.values())
    if abs(total_split - expense.amount) > 0.01:  # Allow small rounding differences
        raise HTTPException(
            status_code=400,
            detail=f"Split amounts ({total_split}) must equal expense amount ({expense.amount})"
        )
    
    # Store split information in meta_data
    expense.meta_data = expense.meta_data or {}
    expense.meta_data["splits"] = split.splits
    
    db.commit()
    
    return {
        "expense_id": expense.id,
        "splits": split.splits,
        "total": expense.amount
    }

@router.get("/{trip_id}/settlements")
async def calculate_settlements(trip_id: int, db: Session = Depends(get_db)):
    """Calculate settlements for a trip (Splitwise-style)"""
    trip = db.query(Trip).filter(Trip.id == trip_id).first()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    
    expenses = db.query(Expense).filter(Expense.trip_id == trip_id).all()
    participant_ids = trip.participants or []
    
    # Calculate who paid what
    paid_by_user = {}  # user_id -> total paid
    owed_by_user = {}  # user_id -> total owed
    
    for expense in expenses:
        paid_by = expense.user_id
        paid_by_user[paid_by] = paid_by_user.get(paid_by, 0) + expense.amount
        
        # Calculate split
        meta = expense.meta_data or {}
        if meta.get("splits"):
            # Custom splits
            for user_id, amount in meta["splits"].items():
                if int(user_id) != paid_by:
                    owed_by_user[int(user_id)] = owed_by_user.get(int(user_id), 0) + amount
        else:
            # Equal split
            num_participants = len(participant_ids) if participant_ids else 1
            per_person = expense.amount / num_participants
            for pid in participant_ids:
                if pid != paid_by:
                    owed_by_user[pid] = owed_by_user.get(pid, 0) + per_person
    
    # Calculate net amounts
    net_amounts = {}  # user_id -> net (positive = owes, negative = is owed)
    for pid in participant_ids:
        paid = paid_by_user.get(pid, 0)
        owed = owed_by_user.get(pid, 0)
        net_amounts[pid] = owed - paid
    
    # Calculate settlements (minimize transactions)
    settlements = []
    creditors = {pid: -amount for pid, amount in net_amounts.items() if amount < 0}
    debtors = {pid: amount for pid, amount in net_amounts.items() if amount > 0}
    
    # Get user names
    user_map = {}
    for pid in participant_ids:
        user = db.query(User).filter(User.id == pid).first()
        if user:
            user_map[pid] = {
                "name": user.full_name or user.username,
                "email": user.email
            }
    
    # Greedy settlement algorithm
    while creditors and debtors:
        # Find largest creditor and debtor
        max_creditor = max(creditors.items(), key=lambda x: x[1])
        max_debtor = max(debtors.items(), key=lambda x: x[1])
        
        creditor_id, creditor_amount = max_creditor
        debtor_id, debtor_amount = max_debtor
        
        # Settle
        settle_amount = min(creditor_amount, debtor_amount)
        
        settlements.append({
            "from": user_map.get(debtor_id, {}).get("name", f"User {debtor_id}"),
            "to": user_map.get(creditor_id, {}).get("name", f"User {creditor_id}"),
            "amount": round(settle_amount, 2),
            "from_email": user_map.get(debtor_id, {}).get("email"),
            "to_email": user_map.get(creditor_id, {}).get("email")
        })
        
        # Update amounts
        creditors[creditor_id] -= settle_amount
        debtors[debtor_id] -= settle_amount
        
        if creditors[creditor_id] < 0.01:
            del creditors[creditor_id]
        if debtors[debtor_id] < 0.01:
            del debtors[debtor_id]
    
    # Send settlement emails
    for settlement in settlements:
        if settlement.get("to_email"):
            email_service.send_settlement_notification(
                trip_name=trip.name,
                from_user=settlement["from"],
                to_user=settlement["to"],
                amount=settlement["amount"],
                to_email=settlement["to_email"]
            )
    
    return {
        "trip_id": trip_id,
        "trip_name": trip.name,
        "total_expenses": sum(e.amount for e in expenses),
        "settlements": settlements,
        "net_amounts": {
            user_map.get(pid, {}).get("name", f"User {pid}"): round(amount, 2)
            for pid, amount in net_amounts.items()
        }
    }

