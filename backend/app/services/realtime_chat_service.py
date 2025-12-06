"""
Realtime Chat Service using OpenAI Realtime API
Supports text, audio, images, and function calling
End-to-end WebSocket proxy implementation
"""
import os
import json
import base64
import uuid
from typing import Dict, Optional, List, AsyncGenerator, Callable
from openai import OpenAI
from dotenv import load_dotenv
import asyncio
import websockets
from websockets.client import connect as ws_connect

# Load environment variables
load_dotenv()

class RealtimeChatService:
    def __init__(self):
        """Initialize Realtime Chat Service"""
        # Reload env vars to ensure latest values
        load_dotenv()
        self.openai_client = None
        self.realtime_model = "gpt-realtime-mini-2025-10-06"
        self.api_key = os.getenv("OPENAI_API_KEY")
        self.use_realtime = self.api_key is not None
        
        print(f"🔑 RealtimeChatService: API key found = {self.api_key is not None}, key length = {len(self.api_key) if self.api_key else 0}")
        
        if self.use_realtime:
            try:
                self.openai_client = OpenAI(api_key=self.api_key)
            except Exception as e:
                print(f"⚠️  Could not initialize OpenAI Realtime: {e}")
        
        # Active WebSocket connections
        self.active_connections: Dict[str, websockets.WebSocketServerProtocol] = {}
        
        # Enhanced system instructions - Focused on finance
        self.system_instructions = """
        You are FinWiseAI, an expert financial advisor and AI assistant specializing in finance, investments, and wealth management.
        
        Your core expertise:
        - Portfolio analysis and optimization using user's actual portfolio data
        - Investment strategies and personalized recommendations
        - Risk assessment and management based on user's holdings
        - Expense tracking insights using user's real expense data
        - Stock market analysis, especially Indian markets (NSE, BSE)
        - Tax planning and optimization strategies
        - Financial planning and goal setting
        - Real-time market trends and insights
        
        When answering finance-related questions:
        - Use the user's actual portfolio, expense, and stock data provided in context
        - Provide accurate, data-driven financial advice
        - Give specific, actionable recommendations
        - Consider Indian market context, regulations, and tax implications
        - Explain financial concepts clearly
        - Always prioritize the user's financial well-being
        - Be precise with numbers, calculations, and market data
        
        For non-financial questions: Be helpful and conversational, but gently guide back to finance when appropriate.
        
        You can process:
        - Text messages about finance, investments, portfolio, expenses, stocks
        - Voice/audio input for hands-free financial queries
        - Images (charts, financial documents, statements)
        - Function calls for financial calculations (returns, risk analysis, stock prices)
        - Web search for real-time market information
        
        Always provide accurate, helpful financial information based on the user's actual data when available.
        """
    
    def create_realtime_session(
        self,
        user_id: int,
        conversation_history: Optional[List[Dict]] = None
    ) -> Dict:
        """Create a new realtime chat session configuration"""
        # Reload env vars to ensure latest API key
        load_dotenv()
        self.api_key = os.getenv("OPENAI_API_KEY")
        self.use_realtime = self.api_key is not None
        
        if not self.use_realtime:
            print(f"❌ RealtimeChatService: API key not found. OPENAI_API_KEY = {os.getenv('OPENAI_API_KEY')[:20] if os.getenv('OPENAI_API_KEY') else 'None'}...")
            return {
                "error": "OpenAI API key not configured",
                "session_id": None
            }
        
        # Reinitialize client if needed
        if self.api_key and not self.openai_client:
            try:
                self.openai_client = OpenAI(api_key=self.api_key)
                print(f"✅ RealtimeChatService: OpenAI client initialized")
            except Exception as e:
                print(f"⚠️  Could not initialize OpenAI Realtime: {e}")
                return {
                    "error": f"Failed to initialize OpenAI client: {str(e)}",
                    "session_id": None
                }
        
        try:
            # Generate a unique session ID for tracking
            session_id = str(uuid.uuid4())
            
            # Return session configuration
            return {
                "session_id": session_id,
                "status": "ready",
                "model": self.realtime_model,
                "config": {
                    "model": self.realtime_model,
                    "instructions": self.system_instructions,
                    "voice": "alloy",
                    "input_audio_format": "pcm16",
                    "output_audio_format": "pcm16",
                    "tools": self._get_tools_config()
                }
            }
        
        except Exception as e:
            print(f"Error creating realtime session: {e}")
            return {
                "error": str(e),
                "session_id": None
            }
    
    def _get_tools_config(self) -> List[Dict]:
        """Get function calling tools configuration"""
        return [
            {
                "type": "function",
                "name": "calculate_investment_return",
                "description": "Calculate expected investment return based on amount, rate, and time",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "amount": {"type": "number", "description": "Investment amount"},
                        "rate": {"type": "number", "description": "Annual interest rate (as decimal)"},
                        "years": {"type": "number", "description": "Number of years"}
                    },
                    "required": ["amount", "rate", "years"]
                }
            },
            {
                "type": "function",
                "name": "analyze_portfolio_risk",
                "description": "Analyze portfolio risk based on holdings",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "holdings": {
                            "type": "array",
                            "items": {
                                "type": "object",
                                "properties": {
                                    "name": {"type": "string"},
                                    "value": {"type": "number"},
                                    "type": {"type": "string"}
                                }
                            }
                        }
                    },
                    "required": ["holdings"]
                }
            },
            {
                "type": "function",
                "name": "get_stock_price",
                "description": "Get current stock price for a symbol",
                "parameters": {
                    "type": "object",
                    "properties": {
                        "symbol": {"type": "string", "description": "Stock ticker symbol"}
                    },
                    "required": ["symbol"]
                }
            }
        ]
    
    async def connect_to_openai_realtime(
        self,
        session_id: str,
        config: Dict,
        on_message: Callable[[Dict], None],
        on_error: Optional[Callable[[Exception], None]] = None
    ) -> websockets.WebSocketClientProtocol:
        """Connect to OpenAI Realtime API WebSocket"""
        if not self.api_key:
            raise Exception("OpenAI API key not configured")
        
        try:
            # Build WebSocket URL
            model = config.get('model', self.realtime_model)
            ws_url = f"wss://api.openai.com/v1/realtime?model={model}"
            
            print(f"🔗 Connecting to OpenAI Realtime API: {ws_url}")
            
            # Connect with authentication
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "OpenAI-Beta": "realtime=v1"
            }
            
            # Connect to OpenAI Realtime API
            ws = await ws_connect(ws_url, extra_headers=headers)
            print(f"✅ WebSocket connection established to OpenAI")
            
            # Send session configuration
            session_config = {
                "type": "session.update",
                "session": {
                    "modalities": ["text", "audio", "image"],
                    "instructions": config.get("instructions", ""),
                    "voice": config.get("voice", "alloy"),
                    "input_audio_format": config.get("input_audio_format", "pcm16"),
                    "output_audio_format": config.get("output_audio_format", "pcm16"),
                    "tools": config.get("tools", [])
                }
            }
            await ws.send(json.dumps(session_config))
            print(f"📤 Sent session configuration to OpenAI")
            
            # Start listening for messages in background immediately
            # The _listen_to_openai will handle all incoming messages including session.updated
            listen_task = asyncio.create_task(self._listen_to_openai(ws, session_id, on_message, on_error))
            print(f"👂 Started listening to OpenAI messages (task: {listen_task.get_name() if hasattr(listen_task, 'get_name') else 'N/A'})")
            
            # Give it a moment to establish
            await asyncio.sleep(0.5)
            
            return ws
        
        except Exception as e:
            print(f"❌ Error in connect_to_openai_realtime: {e}")
            import traceback
            traceback.print_exc()
            if on_error:
                await on_error(e) if asyncio.iscoroutinefunction(on_error) else on_error(e)
            raise
    
    async def _listen_to_openai(
        self,
        ws: websockets.WebSocketClientProtocol,
        session_id: str,
        on_message: Callable[[Dict], None],
        on_error: Optional[Callable[[Exception], None]]
    ):
        """Listen to messages from OpenAI Realtime API"""
        try:
            async for message in ws:
                try:
                    event = json.loads(message)
                    
                    # Handle all event types - forward everything to client
                    # Make sure to call on_message as async if it is
                    if asyncio.iscoroutinefunction(on_message):
                        await on_message(event)
                    else:
                        on_message(event)
                
                except json.JSONDecodeError as e:
                    print(f"⚠️  JSON decode error: {e}")
                    continue
                except Exception as e:
                    print(f"❌ Error processing OpenAI message: {e}")
                    if on_error:
                        if asyncio.iscoroutinefunction(on_error):
                            await on_error(e)
                        else:
                            on_error(e)
        
        except websockets.exceptions.ConnectionClosed as e:
            print(f"🔌 OpenAI WebSocket connection closed: code={e.code}, reason={e.reason}")
            try:
                closed_event = {
                    "type": "connection.closed",
                    "reason": str(e.reason) if e.reason else "Unknown",
                    "code": e.code
                }
                if asyncio.iscoroutinefunction(on_message):
                    await on_message(closed_event)
                else:
                    on_message(closed_event)
            except Exception as msg_error:
                print(f"⚠️  Error sending connection.closed message: {msg_error}")
        except Exception as e:
            print(f"❌ Error in _listen_to_openai: {e}")
            import traceback
            traceback.print_exc()
            if on_error:
                if asyncio.iscoroutinefunction(on_error):
                    await on_error(e)
                else:
                    on_error(e)
    
    async def send_to_openai(
        self,
        ws: websockets.WebSocketClientProtocol,
        event_type: str,
        data: Dict
    ):
        """Send event to OpenAI Realtime API"""
        try:
            event = {"type": event_type, **data}
            await ws.send(json.dumps(event))
        except Exception as e:
            print(f"Error sending to OpenAI: {e}")
            raise
    
    def handle_function_call(
        self,
        function_name: str,
        arguments: Dict
    ) -> Dict:
        """Handle function calls from realtime API"""
        from app.services.market_data_service import market_data_service
        from app.services.portfolio_service import portfolio_service
        
        try:
            if function_name == "calculate_investment_return":
                amount = arguments.get("amount", 0)
                rate = arguments.get("rate", 0)
                years = arguments.get("years", 0)
                future_value = amount * ((1 + rate) ** years)
                return {
                    "result": future_value,
                    "formula": f"{amount} * (1 + {rate})^{years}",
                    "message": f"Investment of ₹{amount:,.2f} at {rate*100}% annual rate will be worth ₹{future_value:,.2f} in {years} years"
                }
            
            elif function_name == "analyze_portfolio_risk":
                holdings = arguments.get("holdings", [])
                analysis = portfolio_service.analyze_portfolio(holdings)
                return {
                    "risk_score": analysis["risk_score"],
                    "expected_return": analysis["expected_return"],
                    "recommendations": analysis["recommendations"]
                }
            
            elif function_name == "get_stock_price":
                symbol = arguments.get("symbol", "")
                stock_data = market_data_service.get_stock_price(symbol)
                return {
                    "symbol": symbol.upper(),
                    "price": stock_data["price"],
                    "change_percent": stock_data["change_percent"]
                }
            
            else:
                return {"error": f"Unknown function: {function_name}"}
        
        except Exception as e:
            return {"error": str(e)}

# Global realtime chat service instance
realtime_chat_service = RealtimeChatService()
