"""
Chat API Router - LLM-powered conversational AI
"""
from fastapi import APIRouter, HTTPException, Depends, WebSocket, WebSocketDisconnect
from pydantic import BaseModel
from typing import Optional, List, Dict
from sqlalchemy.orm import Session
import json
import asyncio

from app.database import get_db, ChatSession
from app.services.nlp_service import nlp_service
from app.services.llm_service import llm_service
from app.services.rag_service import rag_service
from app.services.realtime_chat_service import realtime_chat_service
from app.services.web_search_service import web_search_service

router = APIRouter()

class ChatMessage(BaseModel):
    message: str
    user_id: int
    session_id: Optional[int] = None
    use_rag: bool = False  # Default to False - use RAG only when explicitly requested or for financial queries

class FunctionCallRequest(BaseModel):
    function_name: str
    arguments: Dict

class ChatResponse(BaseModel):
    response: str
    session_id: int
    intent: str
    confidence: float
    model: str
    sources: Optional[List[str]] = None

class FunctionCallRequest(BaseModel):
    function_name: str
    arguments: Dict

@router.post("/message", response_model=ChatResponse)
async def send_message(chat_message: ChatMessage, db: Session = Depends(get_db)):
    """Send message to AI chat assistant - Simple ChatGPT-like interface"""
    try:
        # Get or create chat session
        if chat_message.session_id:
            session = db.query(ChatSession).filter(ChatSession.id == chat_message.session_id).first()
            if not session:
                raise HTTPException(status_code=404, detail="Session not found")
        else:
            session = ChatSession(
                user_id=chat_message.user_id,
                messages=[],
                context={}
            )
            db.add(session)
            db.commit()
            db.refresh(session)
        
        # Get conversation history (simple format)
        conversation_history = session.messages or []
        
        # Simple financial query detection for context
        financial_keywords = ["portfolio", "investment", "stock", "stocks", "expense", "budget", "finance", "money", "invest", "saving", "spending"]
        is_financial_query = any(keyword in chat_message.message.lower() for keyword in financial_keywords)
        
        # Fetch user data if it's a financial query (optional context)
        user_data_context = ""
        if is_financial_query:
            try:
                from app.database import Portfolio, Expense, StockBasket
                from datetime import datetime, timedelta
                
                # Get user's portfolio
                portfolios = db.query(Portfolio).filter(Portfolio.user_id == chat_message.user_id).all()
                if portfolios:
                    portfolio_summary = []
                    for p in portfolios:
                        holdings_summary = []
                        if p.holdings:
                            for h in p.holdings[:5]:
                                holdings_summary.append(f"{h.get('name', h.get('symbol', 'N/A'))}: {h.get('quantity', 0)} shares @ ₹{h.get('current_price', 0):.2f}")
                        portfolio_summary.append(f"Portfolio '{p.name}': Total Value ₹{p.total_value:,.2f}, Holdings: {', '.join(holdings_summary) if holdings_summary else 'None'}")
                    user_data_context += "\n\nUser's Portfolio Data:\n" + "\n".join(portfolio_summary)
            except Exception as e:
                print(f"⚠️  Error fetching user data: {e}")
        
        # Direct LLM call - simple like ChatGPT
        message_with_context = chat_message.message
        if is_financial_query and user_data_context:
            message_with_context = f"{chat_message.message}\n\n{user_data_context}\n\nUse the above user data to provide personalized financial advice."
        
        # Generate response directly from LLM (no NLP processing)
        llm_result = llm_service.generate_response(
            message_with_context,
            None,  # No NLP context
            conversation_history
        )
        response_text = llm_result["response"]
        
        # Update session
        conversation_history.append({
            "role": "user",
            "content": chat_message.message
        })
        conversation_history.append({
            "role": "assistant",
            "content": response_text
        })
        
        session.messages = conversation_history
        session.context = {"type": "simple_chat"}
        db.commit()
        
        return ChatResponse(
            response=response_text,
            session_id=session.id,
            intent="general",
            confidence=1.0,
            model="gpt-4o-mini",
            sources=None
        )
    
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"❌ Error in send_message: {e}")
        print(f"❌ Traceback: {error_details}")
        raise HTTPException(status_code=500, detail=f"Error processing message: {str(e)}")

@router.get("/sessions/{user_id}")
async def get_sessions(user_id: int, db: Session = Depends(get_db)):
    """Get user's chat sessions"""
    sessions = db.query(ChatSession).filter(ChatSession.user_id == user_id).all()
    
    return {
        "sessions": [
            {
                "id": s.id,
                "created_at": s.created_at.isoformat(),
                "updated_at": s.updated_at.isoformat(),
                "message_count": len(s.messages) if s.messages else 0
            }
            for s in sessions
        ]
    }

@router.get("/session/{session_id}")
async def get_session(session_id: int, db: Session = Depends(get_db)):
    """Get specific chat session"""
    session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    return {
        "id": session.id,
        "user_id": session.user_id,
        "messages": session.messages or [],
        "context": session.context or {},
        "created_at": session.created_at.isoformat(),
        "updated_at": session.updated_at.isoformat()
    }

class RealtimeSessionRequest(BaseModel):
    user_id: int

@router.post("/realtime/create")
async def create_realtime_session(request: RealtimeSessionRequest, db: Session = Depends(get_db)):
    """Create a new realtime chat session"""
    try:
        # Create database session
        db_session = ChatSession(
            user_id=request.user_id,
            messages=[],
            context={"type": "realtime"}
        )
        db.add(db_session)
        db.commit()
        db.refresh(db_session)
        
        # Create OpenAI realtime session configuration
        realtime_result = realtime_chat_service.create_realtime_session(
            request.user_id,
            db_session.messages
        )
        
        if realtime_result.get("error"):
            return {
                "session_id": db_session.id,
                "realtime_session_id": None,
                "error": realtime_result["error"],
                "fallback": True
            }
        
        # Store realtime session config in context
        # Ensure context is a dict
        if not isinstance(db_session.context, dict):
            db_session.context = {}
        
        db_session.context["type"] = "realtime"
        db_session.context["realtime_session_id"] = realtime_result["session_id"]
        db_session.context["realtime_config"] = realtime_result.get("config", {})
        
        # Explicitly update the context
        db_session.context = db_session.context
        
        db.commit()
        db.refresh(db_session)  # Refresh to ensure context is saved
        
        # Verify the config was saved
        print(f"✅ Saved realtime config for session {db_session.id}: {bool(db_session.context.get('realtime_config'))}")
        
        return {
            "session_id": db_session.id,
            "realtime_session_id": realtime_result["session_id"],
            "model": realtime_result["model"],
            "config": realtime_result.get("config", {}),
            "status": "created"
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/function")
async def execute_function(request: FunctionCallRequest):
    """Execute a function call from realtime API"""
    try:
        result = realtime_chat_service.handle_function_call(
            request.function_name,
            request.arguments
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.websocket("/realtime/{session_id}")
async def realtime_chat_websocket(websocket: WebSocket, session_id: int):
    """WebSocket endpoint for realtime chat - proxies to OpenAI Realtime API"""
    await websocket.accept()
    
    openai_ws = None
    db = None
    
    try:
        # Get session from database
        from app.database import SessionLocal
        db = SessionLocal()
        session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
        
        if not session:
            await websocket.send_json({"type": "error", "error": "Session not found"})
            await websocket.close()
            return
        
        # Get or create realtime config
        if not session.context:
            session.context = {}
        
        realtime_config = session.context.get("realtime_config", {})
        
        # If config not found, create it on the fly
        if not realtime_config:
            print(f"⚠️  Realtime config not found for session {session_id}, creating default config...")
            from app.services.realtime_chat_service import realtime_chat_service
            realtime_result = realtime_chat_service.create_realtime_session(session.user_id, session.messages or [])
            
            if realtime_result.get("error"):
                await websocket.send_json({
                    "type": "error",
                    "error": f"Failed to create realtime config: {realtime_result.get('error')}"
                })
                await websocket.close()
                if db:
                    db.close()
                return
            
            # Save the config to session
            session.context["type"] = "realtime"
            session.context["realtime_session_id"] = realtime_result["session_id"]
            session.context["realtime_config"] = realtime_result.get("config", {})
            db.commit()
            db.refresh(session)
            
            realtime_config = session.context.get("realtime_config", {})
            print(f"✅ Created and saved realtime config for session {session_id}")
        
        if not realtime_config:
            await websocket.send_json({
                "type": "error",
                "error": "Failed to initialize realtime config"
            })
            await websocket.close()
            if db:
                db.close()
            return
        
        # Connect to OpenAI Realtime API
        async def on_openai_message(event: Dict):
            """Forward OpenAI messages to client"""
            try:
                event_type = event.get("type", "unknown")
                # Log important events
                if event_type in ["session.updated", "response.created", "response.text.delta", "response.text.done", "connection.closed"]:
                    print(f"📤 Forwarding {event_type} to client")
                
                await websocket.send_json(event)
            except Exception as e:
                print(f"❌ Error forwarding message to client: {e}")
                # Don't break the connection on forwarding errors
        
        async def on_openai_error(error: Exception):
            """Handle OpenAI errors"""
            print(f"❌ OpenAI error: {error}")
            try:
                await websocket.send_json({
                    "type": "error",
                    "error": str(error)
                })
            except Exception as e:
                print(f"⚠️  Error sending error message to client: {e}")
        
        try:
            print(f"🔌 Connecting to OpenAI Realtime API for session {session_id}")
            openai_ws = await realtime_chat_service.connect_to_openai_realtime(
                session.context.get("realtime_session_id", "") if session.context else "",
                realtime_config,
                on_openai_message,
                on_openai_error
            )
            
            print(f"✅ Connected to OpenAI Realtime API")
            await websocket.send_json({
                "type": "connection.established",
                "status": "connected"
            })
        except Exception as e:
            print(f"❌ Error connecting to OpenAI Realtime API: {e}")
            import traceback
            traceback.print_exc()
            await websocket.send_json({
                "type": "error",
                "error": f"Failed to connect to OpenAI: {str(e)}"
            })
            await websocket.close()
            if db:
                db.close()
            return
        
        # Store WebSocket reference for cleanup
        client_ws = websocket
        
        # Handle messages from client
        try:
            while True:
                try:
                    # Check if client WebSocket is still open
                    if client_ws.client_state.name != "CONNECTED":
                        print(f"⚠️  Client WebSocket disconnected")
                        break
                    
                    # Receive message from client
                    data = await websocket.receive_json()
                    message_type = data.get("type")
                    
                    if message_type == "text":
                        # Send text message to OpenAI
                        text = data.get("text", "")
                        
                        # Detect if this is a financial query or casual conversation
                        financial_keywords = ["portfolio", "investment", "stock", "expense", "budget", "finance", "money", "invest", "saving", "spending", "profit", "loss", "gain", "return", "risk", "asset", "equity", "mutual fund", "sip", "tax", "income"]
                        is_financial_query = any(keyword in text.lower() for keyword in financial_keywords)
                        
                        # Fetch user data if it's a financial query
                        user_context = ""
                        if is_financial_query:
                            try:
                                from app.database import Portfolio, Expense, StockBasket
                                from datetime import datetime, timedelta
                                
                                # Get user's portfolio
                                portfolios = db.query(Portfolio).filter(Portfolio.user_id == session.user_id).all()
                                if portfolios:
                                    portfolio_summary = []
                                    for p in portfolios:
                                        holdings_summary = []
                                        if p.holdings:
                                            for h in p.holdings[:5]:  # Top 5 holdings
                                                holdings_summary.append(f"{h.get('name', h.get('symbol', 'N/A'))}: {h.get('quantity', 0)} shares @ ₹{h.get('current_price', 0):.2f}")
                                        portfolio_summary.append(f"Portfolio '{p.name}': Total Value ₹{p.total_value:,.2f}, Risk Score {p.risk_score}, Holdings: {', '.join(holdings_summary) if holdings_summary else 'None'}")
                                    user_context += "\n\nUser's Portfolio Data:\n" + "\n".join(portfolio_summary)
                                
                                # Get user's recent expenses
                                recent_expenses = db.query(Expense).filter(
                                    Expense.user_id == session.user_id,
                                    Expense.date >= datetime.now() - timedelta(days=30)
                                ).order_by(Expense.date.desc()).limit(10).all()
                                
                                if recent_expenses:
                                    total_monthly = sum(e.amount for e in recent_expenses)
                                    category_breakdown = {}
                                    for e in recent_expenses:
                                        category_breakdown[e.category] = category_breakdown.get(e.category, 0) + e.amount
                                    category_str = ", ".join([f"{cat}: ₹{amt:,.2f}" for cat, amt in category_breakdown.items()])
                                    user_context += f"\n\nUser's Recent Expenses (Last 30 days):\nTotal: ₹{total_monthly:,.2f}\nCategories: {category_str}"
                                
                                # Get user's stock basket
                                baskets = db.query(StockBasket).filter(StockBasket.user_id == session.user_id).all()
                                if baskets:
                                    basket_summary = []
                                    for b in baskets:
                                        if b.stocks:
                                            stock_list = [f"{s.get('symbol', 'N/A')} ({s.get('quantity', 0)} shares)" for s in b.stocks[:5]]
                                            basket_summary.append(f"Basket '{b.name}': Investment ₹{b.total_investment:,.2f}, Current Value ₹{b.current_value:,.2f}, Gain/Loss: ₹{b.total_gain_loss:,.2f} ({b.total_gain_loss_percent:.2f}%), Stocks: {', '.join(stock_list)}")
                                    if basket_summary:
                                        user_context += "\n\nUser's Stock Basket:\n" + "\n".join(basket_summary)
                            except Exception as e:
                                print(f"⚠️  Error fetching user context: {e}")
                        
                        await realtime_chat_service.send_to_openai(
                            openai_ws,
                            "conversation.item.create",
                            {
                                "item": {
                                    "type": "message",
                                    "role": "user",
                                    "content": [
                                        {"type": "input_text", "text": text}
                                    ]
                                }
                            }
                        )
                        
                        # Check if web search is needed (for news, current events)
                        needs_search = any(keyword in text.lower() for keyword in ["news", "latest", "current", "today", "recent", "update"])
                        
                        # Perform web search if needed
                        search_context = ""
                        if needs_search:
                            news_results = await web_search_service.search_financial_news(text)
                            if news_results:
                                search_context = "\n\nRecent News:\n" + "\n".join([
                                    f"- {item['title']}: {item['content'][:100]}..."
                                    for item in news_results[:3]
                                ])
                        
                        # Build response instructions based on query type
                        if is_financial_query:
                            response_instructions = f"""Provide personalized financial advice using the user's actual data provided below. Be specific and reference their portfolio, expenses, or stocks when relevant.
                            
                            {user_context}
                            
                            Use this data to give concrete, personalized recommendations. If the user asks about their portfolio, expenses, or investments, reference the specific data above."""
                        else:
                            response_instructions = "Respond naturally and conversationally. This is NOT a financial question, so don't mention finance or investments. Just be helpful and friendly."
                        
                        if search_context:
                            response_instructions += "\n\n" + search_context
                        
                        await realtime_chat_service.send_to_openai(
                            openai_ws,
                            "response.create",
                            {
                                "response": {
                                    "modalities": ["text"],
                                    "instructions": response_instructions
                                }
                            }
                        )
                    
                    elif message_type == "audio":
                        # Send audio to OpenAI
                        audio_base64 = data.get("audio")
                        if audio_base64:
                            # Append audio to buffer
                            await realtime_chat_service.send_to_openai(
                                openai_ws,
                                "input_audio_buffer.append",
                                {"audio": audio_base64}
                            )
                            # Commit audio
                            await realtime_chat_service.send_to_openai(
                                openai_ws,
                                "input_audio_buffer.commit",
                                {}
                            )
                            # Request response with audio
                            await realtime_chat_service.send_to_openai(
                                openai_ws,
                                "response.create",
                                {
                                    "response": {
                                        "modalities": ["text", "audio"],
                                        "instructions": "Provide helpful financial advice"
                                    }
                                }
                            )
                    
                    elif message_type == "image":
                        # Send image to OpenAI
                        image_base64 = data.get("image")
                        image_format = data.get("format", "png")
                        if image_base64:
                            await realtime_chat_service.send_to_openai(
                                openai_ws,
                                "conversation.item.create",
                                {
                                    "item": {
                                        "type": "message",
                                        "role": "user",
                                        "content": [
                                            {
                                                "type": "input_image",
                                                "source": {
                                                    "type": "base64",
                                                    "media_type": f"image/{image_format}",
                                                    "data": image_base64
                                                }
                                            }
                                        ]
                                    }
                                }
                            )
                            # Request response
                            await realtime_chat_service.send_to_openai(
                                openai_ws,
                                "response.create",
                                {
                                    "response": {
                                        "modalities": ["text"],
                                        "instructions": "Analyze the image and provide financial insights"
                                    }
                                }
                            )
                    
                    elif message_type == "function_call_result":
                        # Handle function call result
                        function_call_id = data.get("function_call_id")
                        result = data.get("result")
                        
                        await realtime_chat_service.send_to_openai(
                            openai_ws,
                            "response.function_call_output_submit",
                            {
                                "function_call_id": function_call_id,
                                "output": json.dumps(result) if not isinstance(result, str) else result
                            }
                        )
                    
                    elif message_type == "close":
                        break
                    
                except WebSocketDisconnect:
                    print("🔌 Client disconnected")
                    break
                except Exception as e:
                    print(f"❌ Error in WebSocket message loop: {e}")
                    import traceback
                    traceback.print_exc()
                    try:
                        await websocket.send_json({
                            "type": "error",
                            "error": str(e)
                        })
                    except:
                        pass
    
        except WebSocketDisconnect:
            print("🔌 Client disconnected from message loop")
        except Exception as e:
            print(f"❌ Error in WebSocket message loop: {e}")
            import traceback
            traceback.print_exc()
            try:
                await websocket.send_json({
                    "type": "error",
                    "error": str(e)
                })
            except:
                pass
    
    except WebSocketDisconnect:
        print("🔌 Client disconnected")
        pass
    except Exception as e:
        print(f"❌ WebSocket error: {e}")
        import traceback
        traceback.print_exc()
        try:
            await websocket.send_json({
                "type": "error",
                "error": str(e)
            })
        except:
            pass
    finally:
        # Close OpenAI connection
        if openai_ws:
            try:
                await openai_ws.close()
            except:
                pass
        
        # Close client connection
        try:
            await websocket.close()
        except:
            pass
        
        # Close database
        if db:
            db.close()
