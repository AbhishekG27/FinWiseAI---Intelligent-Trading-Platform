"""
Database Configuration and Models
"""
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Boolean, Text, ForeignKey, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
import os

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./finwiseai.db")

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Database Models
class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    portfolios = relationship("Portfolio", back_populates="owner")
    expenses = relationship("Expense", back_populates="user")
    trips = relationship("Trip", back_populates="owner")
    chat_sessions = relationship("ChatSession", back_populates="user")
    stock_baskets = relationship("StockBasket", back_populates="owner")
    broker_connections = relationship("BrokerConnection", back_populates="user")

class Portfolio(Base):
    __tablename__ = "portfolios"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String)
    total_value = Column(Float, default=0.0)
    risk_score = Column(Float)
    expected_return = Column(Float)
    diversification_score = Column(Float)
    holdings = Column(JSON)  # List of holdings
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    owner = relationship("User", back_populates="portfolios")

class Expense(Base):
    __tablename__ = "expenses"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    amount = Column(Float)
    category = Column(String)
    description = Column(Text)
    date = Column(DateTime, default=datetime.utcnow)
    trip_id = Column(Integer, ForeignKey("trips.id"), nullable=True)
    meta_data = Column(JSON)  # Additional metadata
    
    user = relationship("User", back_populates="expenses")
    trip = relationship("Trip", back_populates="expenses")

class Trip(Base):
    __tablename__ = "trips"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String)
    destination = Column(String)
    start_date = Column(DateTime)
    end_date = Column(DateTime)
    budget = Column(Float)
    current_spending = Column(Float, default=0.0)
    participants = Column(JSON)  # List of participant user IDs
    status = Column(String, default="active")
    created_at = Column(DateTime, default=datetime.utcnow)
    
    owner = relationship("User", back_populates="trips")
    expenses = relationship("Expense", back_populates="trip")

class ChatSession(Base):
    __tablename__ = "chat_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    messages = Column(JSON)  # List of messages
    context = Column(JSON)  # Conversation context
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="chat_sessions")

class MarketData(Base):
    __tablename__ = "market_data"
    
    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String, index=True)
    price = Column(Float)
    change = Column(Float)
    change_percent = Column(Float)
    volume = Column(Integer)
    timestamp = Column(DateTime, default=datetime.utcnow)
    meta_data = Column(JSON)

class NLPAnalysis(Base):
    __tablename__ = "nlp_analyses"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    input_text = Column(Text)
    intent = Column(String)
    entities = Column(JSON)
    sentiment = Column(String)
    confidence = Column(Float)
    response = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class StockBasket(Base):
    __tablename__ = "stock_baskets"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String, default="My Stock Basket")
    stocks = Column(JSON)  # List of stock holdings with purchase details
    total_investment = Column(Float, default=0.0)
    current_value = Column(Float, default=0.0)
    total_gain_loss = Column(Float, default=0.0)
    total_gain_loss_percent = Column(Float, default=0.0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    owner = relationship("User", back_populates="stock_baskets")

class BrokerConnection(Base):
    __tablename__ = "broker_connections"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    broker_name = Column(String)  # zerodha, groww, dhan, angel_one
    connection_id = Column(String, unique=True, index=True)
    credentials = Column(JSON)  # Encrypted credentials
    status = Column(String, default="disconnected")  # connected, disconnected, error
    mcp_server = Column(String)
    features = Column(JSON)  # Available features
    connected_at = Column(DateTime, nullable=True)
    last_used = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="broker_connections")

class TradingOrder(Base):
    __tablename__ = "trading_orders"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    broker_connection_id = Column(Integer, ForeignKey("broker_connections.id"))
    order_id = Column(String, unique=True, index=True)
    symbol = Column(String)
    action = Column(String)  # buy, sell
    order_type = Column(String)  # market, limit, stop
    quantity = Column(Integer)
    price = Column(Float, nullable=True)
    status = Column(String)  # pending, executed, cancelled, rejected
    natural_language_command = Column(Text)  # Original command
    executed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

def init_db():
    """Initialize database tables"""
    Base.metadata.create_all(bind=engine)

def get_db():
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
