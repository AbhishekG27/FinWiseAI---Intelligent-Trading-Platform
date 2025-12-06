"""
Seed Data API Router
Creates sample data for testing
"""
from fastapi import APIRouter
from app.seed_data import seed_all_data, create_sample_user

router = APIRouter()

@router.post("/create-sample-user")
async def create_sample_user_endpoint():
    """Create sample user Rahul Bharath with all data"""
    try:
        seed_all_data()
        return {
            "status": "success",
            "message": "Sample user 'Rahul Bharath' created with complete financial data",
            "user_email": "rahul.bharath@example.com",
            "data_included": [
                "22 expense transactions in INR",
                "Portfolio with 5 Indian stocks",
                "Stock basket with 6 holdings",
                "Zerodha broker connection",
                "Real-time stock prices"
            ]
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }



