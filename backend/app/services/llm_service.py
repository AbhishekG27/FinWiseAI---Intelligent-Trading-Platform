"""
LLM Service for Conversational AI and Financial Advice
Supports OpenAI, LLaMA, and other LLMs
"""
import os
from typing import Dict, List, Optional
from openai import OpenAI
import json

# Try to import LangChain for RAG
try:
    # Try new langchain import paths (v0.1.0+)
    try:
        from langchain_openai import ChatOpenAI
        from langchain.chains import ConversationChain
        from langchain.memory import ConversationBufferMemory
        LANGCHAIN_AVAILABLE = True
    except ImportError:
        # Fallback to old import paths
        try:
            from langchain.llms import OpenAI as LangChainOpenAI
            from langchain.chains import ConversationChain
            from langchain.memory import ConversationBufferMemory
            LANGCHAIN_AVAILABLE = True
        except ImportError:
            LANGCHAIN_AVAILABLE = False
            print("⚠️  LangChain not available. Install with: pip install langchain langchain-openai")
except Exception as e:
    LANGCHAIN_AVAILABLE = False
    print(f"⚠️  LangChain not available: {e}. Install with: pip install langchain langchain-openai")

class LLMService:
    def __init__(self):
        """Initialize LLM service"""
        from dotenv import load_dotenv
        load_dotenv()  # Ensure .env is loaded
        
        self.openai_client = None
        self.use_openai = os.getenv("OPENAI_API_KEY") is not None
        
        if self.use_openai:
            try:
                self.openai_client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
                print(f"✅ LLMService: OpenAI client initialized with model {os.getenv('OPENAI_MODEL', 'gpt-4o-mini')}")
            except Exception as e:
                print(f"⚠️  Could not initialize OpenAI: {e}")
        
        # Context-aware system prompt - Focused on finance
        self.system_context = """
        You are FinWiseAI, an expert financial advisor and AI assistant specializing in finance, investments, and wealth management.
        
        Your expertise includes:
        - Portfolio analysis and optimization
        - Investment strategies and recommendations
        - Risk assessment and management
        - Expense tracking and budgeting
        - Stock market analysis (especially Indian markets)
        - Tax planning and optimization
        - Financial planning and goal setting
        - Market trends and insights
        
        When answering finance-related questions:
        - Provide accurate, data-driven financial advice
        - Use any user portfolio, expense, or financial data provided in context
        - Give specific, actionable recommendations
        - Consider Indian market context and regulations
        - Explain financial concepts clearly
        - Always prioritize user's financial well-being
        
        For non-financial questions: Be helpful and conversational, but gently guide the conversation back to finance when appropriate.
        
        Always provide accurate, helpful financial information based on the user's actual data when available.
        """
    
    def generate_response(
        self, 
        user_message: str, 
        context: Optional[Dict] = None,
        conversation_history: Optional[List[Dict]] = None
    ) -> Dict:
        """Generate AI response using LLM"""
        
        if self.use_openai and self.openai_client:
            return self._generate_openai_response(user_message, context, conversation_history)
        else:
            return self._generate_fallback_response(user_message, context)
    
    def _generate_openai_response(
        self,
        user_message: str,
        context: Optional[Dict],
        conversation_history: Optional[List[Dict]]
    ) -> Dict:
        """Generate response using OpenAI - Simple ChatGPT-like"""
        try:
            # Detect if this is a financial query or casual
            text_lower = (user_message or "").lower().strip()
            casual_patterns = ["hi", "hello", "hey", "hii", "hiii", "what can you do", "how are you", "thanks", "thank you"]
            is_casual = any(pattern in text_lower for pattern in casual_patterns) or len(text_lower.split()) <= 3
            
            financial_keywords = ["portfolio", "investment", "stock", "stocks", "stck", "stcks", "expense", "budget", "finance", "money", "invest", "investing", "saving", "spending", "profit", "loss", "gain", "return", "risk", "trading", "trade", "buy", "sell", "share", "shares", "equity", "mutual fund", "sip", "nse", "bse", "sensex", "nifty", "dividend", "broker", "brokerage"]
            is_financial = any(keyword in text_lower for keyword in financial_keywords) and not is_casual
            
            # Build conversation messages with context-aware system prompt
            if is_casual:
                system_prompt = """You are FinWiseAI, a friendly financial advisor. The user is greeting you. Respond warmly and ask how you can help with their financial needs today."""
            elif is_financial:
                system_prompt = self.system_context + f"""

IMPORTANT: The user asked: "{user_message}"

This is a FINANCIAL query. You MUST provide specific, actionable financial advice. Do NOT give generic responses like "I can help with finance". Instead:

1. If they ask about stocks/investments: Recommend specific sectors, explain diversification, mention Indian markets (NSE/BSE), discuss risk levels, suggest entry strategies
2. If they ask "which is best": Compare options, explain pros/cons, give your expert recommendation with reasoning
3. Always provide concrete, actionable advice based on financial best practices
4. Use any user data provided in context to personalize your response
5. Be specific with examples, percentages, and strategies

DO NOT respond with generic greetings or "I can help" messages. Give actual financial advice immediately."""
            else:
                system_prompt = self.system_context + "\n\nAnswer the question helpfully. If it's not finance-related, provide a brief answer and offer to help with financial matters."
            
            messages = [
                {"role": "system", "content": system_prompt}
            ]
            
            # Add conversation history
            if conversation_history:
                for msg in conversation_history[-10:]:  # Last 10 messages for better context
                    if isinstance(msg, dict) and msg.get("role") and msg.get("content"):
                        messages.append({
                            "role": msg.get("role", "user"),
                            "content": msg.get("content", "")
                        })
            
            # Add context if available (only for financial queries)
            if context and isinstance(context, dict) and is_financial:
                context_str = f"User intent: {context.get('intent', 'general')}. "
                if context.get('entities'):
                    entities = context['entities']
                    if isinstance(entities, list):
                        entity_values = []
                        for e in entities[:3]:
                            if isinstance(e, dict):
                                entity_values.append(str(e.get('value', '')))
                            else:
                                entity_values.append(str(e))
                        if entity_values:
                            context_str += f"Entities: {', '.join(entity_values)}. "
                messages.append({
                    "role": "system",
                    "content": f"Additional context: {context_str}"
                })
            
            # Add current user message
            messages.append({"role": "user", "content": user_message})
            
            # Call OpenAI API with gpt-4o-mini for analysis
            if not self.openai_client:
                print("⚠️  OpenAI client not initialized, using fallback")
                return self._generate_fallback_response(user_message, context)
            
            response = self.openai_client.chat.completions.create(
                model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
                messages=messages,
                temperature=0.7,
                max_tokens=1000
            )
            
            if not response or not response.choices or len(response.choices) == 0:
                print("⚠️  Empty response from OpenAI, using fallback")
                return self._generate_fallback_response(user_message, context)
            
            return {
                "response": response.choices[0].message.content,
                "model": "openai-gpt",
                "tokens_used": response.usage.total_tokens if hasattr(response, 'usage') else None
            }
        
        except Exception as e:
            import traceback
            print(f"❌ Error calling OpenAI: {e}")
            print(f"❌ Traceback: {traceback.format_exc()}")
            return self._generate_fallback_response(user_message, context)
    
    def _generate_fallback_response(
        self,
        user_message: str,
        context: Optional[Dict]
    ) -> Dict:
        """Generate fallback response when LLM is not available"""
        # Check the actual message first, not just intent
        text_lower = (user_message or "").lower().strip()
        
        # Check for casual/greeting patterns
        casual_patterns = ["hi", "hello", "hey", "hii", "hiii", "what can you do", "how are you", "thanks", "thank you"]
        is_casual = any(pattern in text_lower for pattern in casual_patterns) or len(text_lower.split()) <= 3
        
        if is_casual:
            # Casual responses
            casual_responses = [
                "Hi there! 👋 I'm FinWiseAI, your personal assistant. I can help you with financial questions about your portfolio, expenses, and investments, or just chat about general topics. What would you like to know?",
                "Hello! I'm here to help. I can assist with your finances or just have a casual conversation. What's on your mind?",
                "Hey! 👋 I'm FinWiseAI. I specialize in financial advice, but I'm also happy to chat about anything else. How can I help you today?",
                "Hi! I'm your personal assistant. I can help with financial planning, portfolio analysis, expense tracking, or just general questions. What would you like to know?"
            ]
            import random
            return {
                "response": random.choice(casual_responses),
                "model": "rule-based",
                "tokens_used": None
            }
        
        # Financial responses
        intent = context.get("intent", "general") if context else "general"
        
        # Detect if this is a financial query (expanded keywords)
        financial_keywords = ["portfolio", "investment", "stock", "stocks", "stck", "stcks", "expense", "budget", "finance", "money", "invest", "investing", "saving", "spending", "profit", "loss", "gain", "return", "risk", "trading", "trade", "buy", "sell", "share", "shares", "equity", "mutual fund", "sip", "nse", "bse", "sensex", "nifty", "dividend", "broker", "brokerage", "which is best", "recommend", "should i"]
        is_financial = any(keyword in text_lower for keyword in financial_keywords)
        
        if is_financial:
            # Provide specific financial advice based on query
            if "stock" in text_lower or "stck" in text_lower or "invest" in text_lower:
                if "which" in text_lower or "best" in text_lower:
                    base_response = """For stock investments in India, I recommend a diversified approach:

**Best Sectors for Long-term Growth:**
1. **IT/Technology** - TCS, Infosys, HCL Tech (stable, dividend-paying)
2. **Banking & Finance** - HDFC Bank, ICICI Bank, SBI (strong fundamentals)
3. **Pharmaceuticals** - Sun Pharma, Dr. Reddy's (defensive, growth potential)
4. **FMCG** - Hindustan Unilever, Nestle (stable, recession-resistant)
5. **Infrastructure** - L&T, Reliance (growth-oriented)

**Investment Strategy:**
- Start with large-cap stocks (60%) for stability
- Add mid-cap stocks (30%) for growth
- Consider small-cap (10%) for higher returns (higher risk)
- Use SIP approach for systematic investing
- Diversify across 10-15 stocks minimum

**Risk Management:**
- Never invest more than you can afford to lose
- Maintain 3-6 months emergency fund first
- Review portfolio quarterly
- Consider index funds (Nifty 50, Sensex) for beginners

Would you like me to analyze your current portfolio or suggest specific stocks based on your risk profile?"""
                else:
                    base_response = """For stock investing, I recommend:

1. **Start with Index Funds** - Nifty 50 or Sensex ETFs for beginners (low risk, good returns)
2. **Diversify** - Don't put all money in one stock or sector
3. **Long-term Approach** - Hold quality stocks for 3-5+ years
4. **Research** - Study company fundamentals, P/E ratio, debt levels
5. **SIP Strategy** - Invest fixed amounts monthly to average costs

**Top Sectors in India:**
- IT Services (TCS, Infosys)
- Banking (HDFC Bank, ICICI Bank)
- FMCG (HUL, Nestle)
- Pharmaceuticals (Sun Pharma, Dr. Reddy's)

Would you like specific stock recommendations based on your risk tolerance?"""
            else:
                base_response = "I understand you're asking about your finances. Let me help you with that. Could you provide more specific details about what you'd like to know?"
        else:
            # For general non-financial queries
            base_response = "I'm here to help! I can assist with financial questions about your portfolio, expenses, and investments, or answer general questions. What would you like to know?"
        
        # Add entity-specific information
        if context and context.get("entities"):
            entities = context["entities"]
            amounts = [e for e in entities if e.get("type") == "amount"]
            if amounts:
                base_response += f" I see you mentioned {amounts[0]['value']}. "
        
        return {
            "response": base_response,
            "model": "rule-based",
            "tokens_used": None
        }
    
    def generate_financial_advice(
        self,
        user_profile: Dict,
        query: str
    ) -> Dict:
        """Generate personalized financial advice"""
        profile_summary = f"""
        User Profile:
        - Risk Tolerance: {user_profile.get('risk_tolerance', 'moderate')}
        - Investment Experience: {user_profile.get('experience', 'intermediate')}
        - Current Portfolio Value: {user_profile.get('portfolio_value', 'N/A')}
        - Goals: {user_profile.get('goals', 'N/A')}
        """
        
        return self.generate_response(
            f"{profile_summary}\n\nUser Query: {query}",
            context={"intent": "advice"}
        )

# Global LLM service instance
llm_service = LLMService()

