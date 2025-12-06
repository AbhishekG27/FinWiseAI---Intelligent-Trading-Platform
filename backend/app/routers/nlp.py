"""
NLP API Router
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List, Dict
from sqlalchemy.orm import Session

from app.database import get_db
from app.services.nlp_service import nlp_service
from app.database import NLPAnalysis

router = APIRouter()

class NLPRequest(BaseModel):
    text: str
    user_id: Optional[int] = None

class NLPResponse(BaseModel):
    intent: str
    confidence: float
    entities: List[Dict]
    sentiment: Dict
    context: str
    timestamp: str

@router.post("/parse", response_model=NLPResponse)
async def parse_intent(request: NLPRequest, db: Session = Depends(get_db)):
    """Parse user intent and extract entities"""
    try:
        result = nlp_service.process_query(request.text, request.user_id)
        
        # Save to database
        nlp_analysis = NLPAnalysis(
            user_id=request.user_id,
            input_text=request.text,
            intent=result["intent"],
            entities=result["entities"],
            sentiment=result["sentiment"].get("sentiment", "neutral"),
            confidence=result["confidence"],
            response=result["context"]
        )
        db.add(nlp_analysis)
        db.commit()
        
        return NLPResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/analyses")
async def get_analyses(user_id: Optional[int] = None, limit: int = 10, db: Session = Depends(get_db)):
    """Get NLP analysis history"""
    query = db.query(NLPAnalysis)
    if user_id:
        query = query.filter(NLPAnalysis.user_id == user_id)
    
    analyses = query.order_by(NLPAnalysis.created_at.desc()).limit(limit).all()
    
    return {
        "analyses": [
            {
                "id": a.id,
                "input_text": a.input_text,
                "intent": a.intent,
                "confidence": a.confidence,
                "created_at": a.created_at.isoformat()
            }
            for a in analyses
        ]
    }

