"""
Broker Integration API Router
Supports Zerodha, Groww, Dhan, Angel One via MCP
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime
from sqlalchemy.orm import Session

from app.database import get_db, BrokerConnection, TradingOrder
from app.services.broker_service import broker_service
from app.services.nlp_service import nlp_service

router = APIRouter()

class BrokerConnectRequest(BaseModel):
    broker_name: str  # zerodha, groww, dhan, angel_one
    api_key: Optional[str] = None
    api_secret: Optional[str] = None
    access_token: Optional[str] = None
    user_id: Optional[str] = None
    password: Optional[str] = None
    totp: Optional[str] = None
    # Additional broker-specific credentials

class NaturalLanguageTradeRequest(BaseModel):
    user_id: int
    connection_id: str
    command: str  # Natural language command like "Buy 10 shares of RELIANCE at market price"

class BrokerConnectionResponse(BaseModel):
    connection_id: str
    broker: str
    status: str
    features: List[str]
    connected_at: str

@router.get("/supported")
async def get_supported_brokers():
    """Get list of supported brokers with logos and MCP info"""
    return {
        "brokers": [
            {
                "id": broker_id,
                "name": info["name"],
                "features": info["features"],
                "mcp_server": info["mcp_server"],
                "mcp_server_url": info.get("mcp_server_url"),
                "logo_url": info.get("logo_url"),
                "logo_alt": info.get("logo_alt"),
                "color": info.get("color"),
                "description": info.get("description", "")
            }
            for broker_id, info in broker_service.SUPPORTED_BROKERS.items()
        ]
    }

@router.post("/connect", response_model=BrokerConnectionResponse)
async def connect_broker(
    request: BrokerConnectRequest,
    user_id: int,
    db: Session = Depends(get_db)
):
    """Connect to a broker via MCP"""
    try:
        credentials = {
            "api_key": request.api_key,
            "api_secret": request.api_secret,
            "access_token": request.access_token,
            "user_id": request.user_id,
            "password": request.password,
            "totp": request.totp
        }
        
        # Connect via broker service
        connection_result = broker_service.connect_broker(
            request.broker_name,
            credentials
        )
        
        # Save to database
        db_connection = BrokerConnection(
            user_id=user_id,
            broker_name=request.broker_name.lower(),
            connection_id=connection_result["connection_id"],
            credentials=credentials,  # In production, encrypt this
            status="connected",
            mcp_server=connection_result.get("mcp_server", ""),
            features=connection_result.get("features", []),
            connected_at=datetime.utcnow()
        )
        
        db.add(db_connection)
        db.commit()
        db.refresh(db_connection)
        
        return BrokerConnectionResponse(
            connection_id=connection_result["connection_id"],
            broker=request.broker_name.lower(),
            status="connected",
            features=connection_result.get("features", []),
            connected_at=db_connection.connected_at.isoformat() if db_connection.connected_at else datetime.utcnow().isoformat()
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/connections/{user_id}")
async def get_user_connections(user_id: int, db: Session = Depends(get_db)):
    """Get all broker connections for a user"""
    connections = db.query(BrokerConnection).filter(
        BrokerConnection.user_id == user_id
    ).all()
    
    return {
        "connections": [
            {
                "id": conn.id,
                "connection_id": conn.connection_id,
                "broker": conn.broker_name,
                "status": conn.status,
                "features": conn.features or [],
                "connected_at": conn.connected_at.isoformat() if conn.connected_at else None,
                "last_used": conn.last_used.isoformat() if conn.last_used else None
            }
            for conn in connections
        ]
    }

@router.delete("/disconnect/{connection_id}")
async def disconnect_broker(connection_id: str, user_id: int, db: Session = Depends(get_db)):
    """Disconnect from a broker"""
    connection = db.query(BrokerConnection).filter(
        BrokerConnection.connection_id == connection_id,
        BrokerConnection.user_id == user_id
    ).first()
    
    if not connection:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    # Disconnect via service
    broker_service.disconnect_broker(connection_id)
    
    # Update database
    connection.status = "disconnected"
    db.commit()
    
    return {"status": "disconnected", "connection_id": connection_id}

@router.post("/trade/natural-language")
async def natural_language_trade(
    request: NaturalLanguageTradeRequest,
    db: Session = Depends(get_db)
):
    """Execute trade using natural language command"""
    # Get broker connection
    connection = db.query(BrokerConnection).filter(
        BrokerConnection.connection_id == request.connection_id,
        BrokerConnection.user_id == request.user_id,
        BrokerConnection.status == "connected"
    ).first()
    
    if not connection:
        raise HTTPException(status_code=404, detail="Broker connection not found or not connected")
    
    # Use NLP to parse the command
    nlp_result = nlp_service.process_query(request.command, request.user_id)
    
    # Parse trading command using broker service
    parsed_command = broker_service.parse_trading_command(request.command, request.connection_id)
    
    # Enhance with NLP entities
    entities = nlp_result.get("entities", [])
    for entity in entities:
        if entity.get("type") == "STOCK" and not parsed_command.get("symbol"):
            parsed_command["symbol"] = entity.get("value")
        elif entity.get("type") == "QUANTITY" and not parsed_command.get("quantity"):
            try:
                parsed_command["quantity"] = int(entity.get("value"))
            except:
                pass
        elif entity.get("type") == "AMOUNT" and not parsed_command.get("price"):
            try:
                parsed_command["price"] = float(entity.get("value"))
            except:
                pass
    
    # Execute the trade via MCP
    if parsed_command["action"] in ["buy", "sell"]:
        # Prepare order parameters
        order_params = {
            "symbol": parsed_command.get("symbol"),
            "quantity": parsed_command.get("quantity"),
            "order_type": parsed_command.get("type", "MARKET"),
            "transaction_type": parsed_command["action"].upper(),
            "product_type": "INTRADAY",  # or DELIVERY
            "price": parsed_command.get("price")
        }
        
        # Execute via MCP
        mcp_result = broker_service.execute_mcp_command(
            request.connection_id,
            "place_order",
            order_params
        )
        
        # Save order to database
        order = TradingOrder(
            user_id=request.user_id,
            broker_connection_id=connection.id,
            order_id=mcp_result.get("order_id", f"ORD_{datetime.utcnow().timestamp()}"),
            symbol=parsed_command.get("symbol"),
            action=parsed_command["action"],
            order_type=parsed_command.get("type", "market"),
            quantity=parsed_command.get("quantity"),
            price=parsed_command.get("price"),
            status="executed" if mcp_result.get("status") == "success" else "pending",
            natural_language_command=request.command,
            executed_at=datetime.utcnow() if mcp_result.get("status") == "success" else None
        )
        
        db.add(order)
        connection.last_used = datetime.utcnow()
        db.commit()
        
        return {
            "status": "success",
            "order_id": order.order_id,
            "parsed_command": parsed_command,
            "mcp_result": mcp_result,
            "nlp_confidence": nlp_result.get("confidence", 0.0)
        }
    
    elif parsed_command["action"] in ["get_holdings", "get_positions", "get_margins"]:
        # Execute query command
        mcp_result = broker_service.execute_mcp_command(
            request.connection_id,
            parsed_command["action"],
            {}
        )
        
        return {
            "status": "success",
            "command": parsed_command["action"],
            "data": mcp_result.get("data", {})
        }
    
    else:
        raise HTTPException(status_code=400, detail=f"Could not parse command: {request.command}")

@router.get("/holdings/{connection_id}")
async def get_holdings(connection_id: str, user_id: int, db: Session = Depends(get_db)):
    """Get holdings from broker"""
    connection = db.query(BrokerConnection).filter(
        BrokerConnection.connection_id == connection_id,
        BrokerConnection.user_id == user_id
    ).first()
    
    if not connection:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    result = broker_service.execute_mcp_command(connection_id, "get_holdings", {})
    return result

@router.get("/margins/{connection_id}")
async def get_margins(connection_id: str, user_id: int, db: Session = Depends(get_db)):
    """Get available margins from broker"""
    connection = db.query(BrokerConnection).filter(
        BrokerConnection.connection_id == connection_id,
        BrokerConnection.user_id == user_id
    ).first()
    
    if not connection:
        raise HTTPException(status_code=404, detail="Connection not found")
    
    result = broker_service.execute_mcp_command(connection_id, "get_margins", {})
    return result

@router.get("/orders/{user_id}")
async def get_user_orders(user_id: int, limit: int = 20, db: Session = Depends(get_db)):
    """Get user's trading orders"""
    orders = db.query(TradingOrder).filter(
        TradingOrder.user_id == user_id
    ).order_by(TradingOrder.created_at.desc()).limit(limit).all()
    
    return {
        "orders": [
            {
                "id": order.id,
                "order_id": order.order_id,
                "symbol": order.symbol,
                "action": order.action,
                "order_type": order.order_type,
                "quantity": order.quantity,
                "price": order.price,
                "status": order.status,
                "natural_language_command": order.natural_language_command,
                "executed_at": order.executed_at.isoformat() if order.executed_at else None,
                "created_at": order.created_at.isoformat()
            }
            for order in orders
        ]
    }

