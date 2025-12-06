"""
Advanced NLP Service using OpenAI GPT-4.1-mini
Intent Recognition, Entity Extraction, Sentiment Analysis
"""
import re
import os
import json
from typing import Dict, List, Tuple, Optional
from datetime import datetime
from openai import OpenAI

# Initialize OpenAI client
openai_client = None
if os.getenv("OPENAI_API_KEY"):
    try:
        openai_client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    except Exception as e:
        print(f"⚠️  Could not initialize OpenAI: {e}")

# Financial intent keywords (fallback)
INTENT_KEYWORDS = {
    "invest": ["invest", "investment", "buy", "purchase", "stock", "shares", "portfolio", "equity"],
    "expense": ["expense", "spend", "cost", "bill", "payment", "purchase", "buy"],
    "budget": ["budget", "plan", "allocate", "money", "savings", "save"],
    "analysis": ["analyze", "review", "report", "summary", "performance", "how is"],
    "advice": ["advice", "recommend", "suggest", "help", "should i", "what should"],
    "risk": ["risk", "risky", "safe", "volatility", "stability"],
    "portfolio": ["portfolio", "holdings", "assets", "investments"],
    "market": ["market", "stock market", "price", "trading", "trend"]
}

# Financial entity patterns (fallback)
CURRENCY_PATTERN = r'[₹$€£]?[\d,]+\.?\d*'
AMOUNT_PATTERN = r'[₹$€£]?[\d,]+(?:\.\d{2})?'
TIME_PATTERN = r'\b(today|tomorrow|next week|this month|next month|this year|next year|in \d+ (days|weeks|months|years))\b'
STOCK_PATTERN = r'\b[A-Z]{2,10}\b'  # Stock tickers
PERCENTAGE_PATTERN = r'\d+%'

class NLPService:
    def __init__(self):
        """Initialize NLP service with OpenAI"""
        self.openai_client = openai_client
        self.use_openai = openai_client is not None
        self.model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    
    def _call_openai_nlp(self, text: str, task: str) -> Dict:
        """Call OpenAI GPT-4.1-mini for NLP processing"""
        if not self.use_openai or not self.openai_client:
            return None
        
        try:
            system_prompt = f"""You are an expert NLP system for text analysis. Analyze the user's text and extract structured information.

Task: {task}

IMPORTANT: First determine if the text is about FINANCE or GENERAL/CASUAL conversation.

For intent recognition:
- If the text is about finance, investments, money, portfolio, expenses, stocks → classify as: invest, expense, budget, analysis, advice, risk, portfolio, market
- If the text is casual, greeting, general question, or NOT about finance → classify as: general
- Examples of GENERAL: "hi", "hello", "what can you do", "how are you", "thanks", casual conversation
- Examples of FINANCIAL: "show my portfolio", "how are my expenses", "invest in stocks"

For entity extraction, identify: amounts (money), stocks (tickers), time expressions, percentages, categories
For sentiment, classify as: positive, negative, or neutral with a confidence score (0-1)

Return a valid JSON object with the requested information."""
            
            user_prompt = f"""Analyze this text: "{text}"

IMPORTANT: First check if this is a financial query or casual conversation.

Extract:
1. Intent (primary intent: "general" for casual/greetings, or financial intent like "invest", "expense", etc.)
2. Entities (type, value, confidence for each)
3. Sentiment (sentiment label and score)

Return as JSON with this structure:
{{
  "intent": "general" or financial intent,
  "confidence": 0.0-1.0,
  "entities": [],
  "sentiment": {{"sentiment": "positive/negative/neutral", "score": 0.0-1.0}}
}}"""
            
            response = self.openai_client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.1,
                max_tokens=500
            )
            
            result_text = response.choices[0].message.content
            try:
                return json.loads(result_text)
            except json.JSONDecodeError:
                # Try to extract JSON from markdown code blocks
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                return json.loads(result_text)
        except Exception as e:
            print(f"Error calling OpenAI for NLP: {e}")
            return None
    
    def parse_intent(self, text: str) -> Dict:
        """Parse user intent from text using GPT-4.1-mini"""
        # Try OpenAI first
        if self.use_openai:
            openai_result = self._call_openai_nlp(text, "intent_recognition")
            if openai_result and "intent" in openai_result:
                return {
                    "intent": openai_result.get("intent", "general"),
                    "confidence": openai_result.get("confidence", 0.8),
                    "all_scores": openai_result.get("all_scores", {})
                }
        
        # Fallback to keyword matching
        text_lower = text.lower().strip()
        
        # Check for casual/greeting patterns first
        casual_patterns = ["hi", "hello", "hey", "hii", "hiii", "what can you do", "how are you", "thanks", "thank you", "bye", "goodbye", "good morning", "good afternoon", "good evening"]
        is_casual = any(pattern in text_lower for pattern in casual_patterns) or len(text_lower.split()) <= 3
        
        if is_casual:
            return {
                "intent": "general",
                "confidence": 0.9,
                "all_scores": {"general": 1}
            }
        
        intent_scores = {}
        
        for intent, keywords in INTENT_KEYWORDS.items():
            score = sum(1 for keyword in keywords if keyword in text_lower)
            if score > 0:
                intent_scores[intent] = score
        
        if intent_scores:
            primary_intent = max(intent_scores, key=intent_scores.get)
            confidence = min(intent_scores[primary_intent] / 3.0, 0.95)
        else:
            primary_intent = "general"
            confidence = 0.5
        
        return {
            "intent": primary_intent,
            "confidence": confidence,
            "all_scores": intent_scores
        }
    
    def extract_entities(self, text: str) -> List[Dict]:
        """Extract financial entities from text using GPT-4.1-mini"""
        entities = []
        
        # Try OpenAI first
        if self.use_openai:
            openai_result = self._call_openai_nlp(text, "entity_extraction")
            if openai_result and "entities" in openai_result:
                return openai_result["entities"]
        
        # Fallback to regex patterns
        # Extract amounts
        amounts = re.findall(AMOUNT_PATTERN, text)
        for amount in amounts:
            entities.append({
                "type": "amount",
                "value": amount,
                "confidence": 0.95
            })
        
        # Extract time expressions
        time_matches = re.findall(TIME_PATTERN, text, re.IGNORECASE)
        for time_expr in time_matches:
            entities.append({
                "type": "time",
                "value": time_expr,
                "confidence": 0.88
            })
        
        # Extract percentages
        percentages = re.findall(PERCENTAGE_PATTERN, text)
        for pct in percentages:
            entities.append({
                "type": "percentage",
                "value": pct,
                "confidence": 0.90
            })
        
        # Extract stock symbols (common Indian stocks)
        stock_keywords = ["RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK", "HINDUNILVR", "ITC", "SBIN", "BHARTIARTL"]
        text_upper = text.upper()
        for stock in stock_keywords:
            if stock in text_upper:
                entities.append({
                    "type": "stock",
                    "value": stock,
                    "confidence": 0.90
                })
        
        # Extract financial categories
        categories = ["stocks", "bonds", "mutual funds", "etf", "crypto", "real estate",
                     "food", "transportation", "entertainment", "housing", "utilities"]
        for category in categories:
            if category.lower() in text.lower():
                entities.append({
                    "type": "category",
                    "value": category,
                    "confidence": 0.90
                })
        
        return entities
    
    def analyze_sentiment(self, text: str) -> Dict:
        """Analyze sentiment of financial text using GPT-4o-mini"""
        # Try OpenAI first
        if self.use_openai:
            openai_result = self._call_openai_nlp(text, "sentiment_analysis")
            if openai_result and "sentiment" in openai_result:
                return {
                    "sentiment": openai_result.get("sentiment", "neutral"),
                    "score": openai_result.get("score", 0.5),
                    "model": "gpt-4o-mini"
                }
        
        # Fallback sentiment analysis
        positive_words = ["good", "great", "excellent", "profit", "gain", "up", "rise", "bullish"]
        negative_words = ["bad", "poor", "loss", "down", "fall", "crash", "decline", "bearish"]
        
        text_lower = text.lower()
        positive_count = sum(1 for word in positive_words if word in text_lower)
        negative_count = sum(1 for word in negative_words if word in text_lower)
        
        if positive_count > negative_count:
            sentiment = "positive"
            score = min(0.5 + (positive_count * 0.1), 0.95)
        elif negative_count > positive_count:
            sentiment = "negative"
            score = min(0.5 + (negative_count * 0.1), 0.95)
        else:
            sentiment = "neutral"
            score = 0.5
        
        return {
            "sentiment": sentiment,
            "score": score,
            "model": "rule-based"
        }
    
    def process_query(self, text: str, user_id: Optional[int] = None) -> Dict:
        """Complete NLP processing pipeline using GPT-4o-mini"""
        # Use OpenAI for comprehensive analysis
        if self.use_openai:
            openai_result = self._call_openai_nlp(text, "complete_analysis")
            if openai_result:
                # Extract results
                intent = openai_result.get("intent", {})
                entities = openai_result.get("entities", [])
                sentiment = openai_result.get("sentiment", {})
                
                # Generate context
                context = self._generate_context(
                    intent.get("intent", "general") if isinstance(intent, dict) else intent,
                    entities if isinstance(entities, list) else [],
                    sentiment if isinstance(sentiment, dict) else {"sentiment": "neutral", "score": 0.5}
                )
                
                return {
                    "intent": intent.get("intent", "general") if isinstance(intent, dict) else intent,
                    "confidence": intent.get("confidence", 0.8) if isinstance(intent, dict) else 0.8,
                    "entities": entities if isinstance(entities, list) else [],
                    "sentiment": sentiment if isinstance(sentiment, dict) else {"sentiment": "neutral", "score": 0.5, "model": "gpt-4o-mini"},
                    "context": context,
                    "timestamp": datetime.utcnow().isoformat()
                }
        
        # Fallback to individual methods
        intent_result = self.parse_intent(text)
        entities = self.extract_entities(text)
        sentiment = self.analyze_sentiment(text)
        
        # Generate context
        context = self._generate_context(intent_result["intent"], entities, sentiment)
        
        return {
            "intent": intent_result["intent"],
            "confidence": intent_result["confidence"],
            "entities": entities,
            "sentiment": sentiment,
            "context": context,
            "timestamp": datetime.utcnow().isoformat()
        }
    
    def _generate_context(self, intent: str, entities: List[Dict], sentiment: Dict) -> str:
        """Generate contextual understanding"""
        context_parts = []
        
        intent_descriptions = {
            "invest": "User is interested in making investment decisions",
            "expense": "User is tracking or discussing expenses",
            "budget": "User is planning or managing budget",
            "analysis": "User wants financial analysis or reports",
            "advice": "User is seeking financial advice or recommendations",
            "risk": "User is concerned about financial risk",
            "portfolio": "User is asking about their portfolio",
            "market": "User is asking about market conditions"
        }
        
        context_parts.append(intent_descriptions.get(intent, "General financial inquiry"))
        
        if entities:
            entity_values = []
            for e in entities[:3]:
                if isinstance(e, dict):
                    entity_values.append(str(e.get("value", "")))
                elif isinstance(e, (list, tuple)):
                    entity_values.append(str(e[0]) if len(e) > 0 else "")
                else:
                    entity_values.append(str(e))
            if entity_values:
                context_parts.append(f"with parameters: {', '.join(entity_values)}")
        
        if isinstance(sentiment, dict) and sentiment.get("sentiment") != "neutral":
            context_parts.append(f"Sentiment: {sentiment['sentiment']}")
        
        return ". ".join(context_parts) + "."

# Global NLP service instance
nlp_service = NLPService()
