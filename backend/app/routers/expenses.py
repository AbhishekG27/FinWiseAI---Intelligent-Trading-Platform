"""
Expenses API Router
"""
from fastapi import APIRouter, HTTPException, Depends, UploadFile, File
from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime
from sqlalchemy.orm import Session
import base64
import os
from openai import OpenAI

from app.database import get_db, Expense
from app.services.expense_service import expense_service

router = APIRouter()

# Initialize OpenAI client for GPT-4.1-mini
openai_client = None
if os.getenv("OPENAI_API_KEY"):
    openai_client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

class ExpenseCreate(BaseModel):
    user_id: int
    amount: float
    description: str
    category: Optional[str] = None
    date: Optional[str] = None
    trip_id: Optional[int] = None
    merchant: Optional[str] = None

class ExpenseResponse(BaseModel):
    id: int
    amount: float
    category: str
    description: str
    date: str
    confidence: Optional[float] = None

@router.post("/create", response_model=ExpenseResponse)
async def create_expense(expense: ExpenseCreate, db: Session = Depends(get_db)):
    """Create a new expense with auto-categorization"""
    # Auto-categorize if not provided
    if not expense.category:
        categorization = expense_service.categorize_expense(
            expense.description,
            expense.amount,
            expense.merchant
        )
        category = categorization["category"]
        confidence = categorization["confidence"]
    else:
        category = expense.category
        confidence = 1.0
    
    # Parse date
    expense_date = datetime.utcnow()
    if expense.date:
        try:
            expense_date = datetime.fromisoformat(expense.date.replace('Z', '+00:00'))
        except:
            pass
    
    # Create expense
    db_expense = Expense(
        user_id=expense.user_id,
        amount=expense.amount,
        category=category,
        description=expense.description,
        date=expense_date,
        trip_id=expense.trip_id,
        meta_data={"confidence": confidence, "merchant": expense.merchant}
    )
    
    db.add(db_expense)
    db.commit()
    db.refresh(db_expense)
    
    return ExpenseResponse(
        id=db_expense.id,
        amount=db_expense.amount,
        category=db_expense.category,
        description=db_expense.description,
        date=db_expense.date.isoformat(),
        confidence=confidence
    )

@router.get("/user/{user_id}")
async def get_user_expenses(
    user_id: int,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get user expenses with filters"""
    query = db.query(Expense).filter(Expense.user_id == user_id)
    
    if start_date:
        query = query.filter(Expense.date >= datetime.fromisoformat(start_date))
    if end_date:
        query = query.filter(Expense.date <= datetime.fromisoformat(end_date))
    if category:
        query = query.filter(Expense.category == category)
    
    expenses = query.order_by(Expense.date.desc()).all()
    
    return {
        "expenses": [
            {
                "id": e.id,
                "amount": e.amount,
                "category": e.category,
                "description": e.description,
                "date": e.date.isoformat(),
                "trip_id": e.trip_id
            }
            for e in expenses
        ]
    }

@router.get("/analyze/{user_id}")
async def analyze_expenses(
    user_id: int,
    period: str = "month",
    db: Session = Depends(get_db)
):
    """Analyze user spending patterns"""
    expenses_query = db.query(Expense).filter(Expense.user_id == user_id)
    expenses = expenses_query.all()
    
    expenses_data = [
        {
            "id": e.id,
            "amount": e.amount,
            "category": e.category,
            "description": e.description,
            "date": e.date.isoformat()
        }
        for e in expenses
    ]
    
    analysis = expense_service.analyze_spending_patterns(expenses_data, period)
    anomalies = expense_service.detect_anomalies(expenses_data)
    
    return {
        "analysis": analysis,
        "anomalies": anomalies
    }

@router.get("/categories")
async def get_categories():
    """Get available expense categories"""
    return {
        "categories": list(expense_service.CATEGORY_KEYWORDS.keys())
    }

@router.post("/upload-receipt")
async def upload_receipt(
    user_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Upload expense receipt and parse with GPT-4.1-mini"""
    if not openai_client:
        raise HTTPException(status_code=500, detail="OpenAI API key not configured")
    
    try:
        # Read file content
        file_content = await file.read()
        
        # Convert to base64 for OpenAI Vision API
        base64_image = base64.b64encode(file_content).decode('utf-8')
        
        # Determine image format
        image_format = "jpeg"
        if file.content_type:
            if "png" in file.content_type:
                image_format = "png"
            elif "webp" in file.content_type:
                image_format = "webp"
        
        # Call GPT-4o-mini with vision to parse receipt
        # Note: gpt-4.1-mini doesn't support vision, using gpt-4o-mini which does
        model_name = "gpt-4o-mini"  # Supports vision
        response = openai_client.chat.completions.create(
            model=model_name,
            messages=[
                {
                    "role": "system",
                    "content": """You are an expense receipt parser. Extract the following information from the receipt image:
- amount: The total amount paid (as a number)
- description: A brief description of the purchase
- merchant: The merchant/store name
- category: One of: food, transportation, entertainment, shopping, housing, healthcare, education, travel, bills, other
- date: The date of purchase (in ISO format YYYY-MM-DD, or use today's date if not visible)

Return ONLY a valid JSON object with these fields. If any field cannot be determined, use null or a reasonable default."""
                },
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": "Extract expense information from this receipt."
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/{image_format};base64,{base64_image}"
                            }
                        }
                    ]
                }
            ],
            max_tokens=500,
            temperature=0.1
        )
        
        # Parse GPT response
        import json
        try:
            # Extract JSON from response
            response_text = response.choices[0].message.content
            # Remove markdown code blocks if present
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0].strip()
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0].strip()
            
            parsed_data = json.loads(response_text)
            
            # Validate and extract data
            amount = float(parsed_data.get("amount", 0))
            description = parsed_data.get("description", "Receipt expense")
            merchant = parsed_data.get("merchant", None)
            category = parsed_data.get("category", None)
            date_str = parsed_data.get("date", None)
            
            # Parse date
            expense_date = datetime.utcnow()
            if date_str:
                try:
                    expense_date = datetime.fromisoformat(date_str.replace('Z', '+00:00'))
                except:
                    pass
            
            # Auto-categorize if not provided
            if not category:
                categorization = expense_service.categorize_expense(description, amount, merchant)
                category = categorization["category"]
                confidence = categorization["confidence"]
            else:
                confidence = 0.9  # High confidence from GPT parsing
            
            # Create expense
            db_expense = Expense(
                user_id=user_id,
                amount=amount,
                category=category,
                description=description,
                date=expense_date,
                meta_data={
                    "confidence": confidence,
                    "merchant": merchant,
                    "source": "receipt_upload",
                    "filename": file.filename
                }
            )
            
            db.add(db_expense)
            db.commit()
            db.refresh(db_expense)
            
            return ExpenseResponse(
                id=db_expense.id,
                amount=db_expense.amount,
                category=db_expense.category,
                description=db_expense.description,
                date=db_expense.date.isoformat(),
                confidence=confidence
            )
            
        except json.JSONDecodeError as e:
            raise HTTPException(status_code=500, detail=f"Failed to parse GPT response: {str(e)}")
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing receipt: {str(e)}")

