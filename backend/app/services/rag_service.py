"""
RAG (Retrieval-Augmented Generation) Service
For real-time financial insights and news
"""
import os
from typing import List, Dict, Optional
from datetime import datetime, timedelta
import requests

# Try to import vector database libraries
try:
    # Try new langchain import paths (v0.1.0+)
    try:
        from langchain_openai import OpenAIEmbeddings
        from langchain_community.vectorstores import Chroma, FAISS
        from langchain.text_splitter import RecursiveCharacterTextSplitter
        from langchain.chains import RetrievalQA
        RAG_AVAILABLE = True
    except ImportError:
        # Fallback to old import paths
        try:
            from langchain.embeddings import OpenAIEmbeddings
            from langchain.vectorstores import Chroma, FAISS
            from langchain.text_splitter import RecursiveCharacterTextSplitter
            from langchain.chains import RetrievalQA
            RAG_AVAILABLE = True
        except ImportError:
            RAG_AVAILABLE = False
            print("⚠️  LangChain RAG components not available. Install with: pip install langchain langchain-openai langchain-community")
except Exception as e:
    RAG_AVAILABLE = False
    print(f"⚠️  LangChain RAG components not available: {e}. Install with: pip install langchain langchain-openai langchain-community")

class RAGService:
    def __init__(self):
        """Initialize RAG service"""
        self.embeddings = None
        self.vector_store = None
        self.qa_chain = None
        self._initialize_rag()
    
    def _initialize_rag(self):
        """Initialize RAG components"""
        if not RAG_AVAILABLE:
            return
        
        try:
            # Initialize embeddings
            if os.getenv("OPENAI_API_KEY"):
                self.embeddings = OpenAIEmbeddings(openai_api_key=os.getenv("OPENAI_API_KEY"))
            else:
                # Use sentence transformers as fallback
                try:
                    # Try new import path
                    try:
                        from langchain_community.embeddings import HuggingFaceEmbeddings
                    except ImportError:
                        from langchain.embeddings import HuggingFaceEmbeddings
                    self.embeddings = HuggingFaceEmbeddings()
                except Exception as e:
                    print(f"⚠️  No embedding model available: {e}")
                    return
            
            # Initialize vector store (in-memory for now)
            # In production, use Pinecone, Weaviate, or ChromaDB
            self.vector_store = None  # Will be populated with financial data
            
        except Exception as e:
            print(f"⚠️  Error initializing RAG: {e}")
    
    def fetch_financial_news(self, query: str, limit: int = 5) -> List[Dict]:
        """Fetch relevant financial news"""
        # In production, use NewsAPI, Alpha Vantage, or similar
        # For now, return mock data
        return [
            {
                "title": f"Market Update: {query}",
                "content": f"Recent developments in {query} show positive trends...",
                "source": "Financial Times",
                "date": datetime.utcnow().isoformat(),
                "sentiment": "positive"
            }
        ]
    
    def fetch_market_insights(self, symbol: Optional[str] = None) -> Dict:
        """Fetch market insights and analysis"""
        # In production, integrate with financial data APIs
        return {
            "market_sentiment": "bullish",
            "key_insights": [
                "Technology sector showing strong performance",
                "Interest rates remain stable",
                "Inflation concerns easing"
            ],
            "timestamp": datetime.utcnow().isoformat()
        }
    
    def retrieve_context(self, query: str, top_k: int = 3) -> List[Dict]:
        """Retrieve relevant context for RAG"""
        context_items = []
        
        # Fetch financial news
        news = self.fetch_financial_news(query, limit=top_k)
        context_items.extend(news)
        
        # Fetch market insights
        insights = self.fetch_market_insights()
        context_items.append(insights)
        
        return context_items
    
    def generate_rag_response(
        self,
        query: str,
        user_context: Optional[Dict] = None
    ) -> Dict:
        """Generate response using RAG"""
        # Detect if this is a financial query or casual
        text_lower = (query or "").lower().strip()
        casual_patterns = ["hi", "hello", "hey", "hii", "hiii", "what can you do", "how are you", "thanks", "thank you"]
        is_casual = any(pattern in text_lower for pattern in casual_patterns) or len(text_lower.split()) <= 3
        
        financial_keywords = ["portfolio", "investment", "stock", "expense", "budget", "finance", "money", "invest", "saving", "spending"]
        is_financial = any(keyword in text_lower for keyword in financial_keywords) and not is_casual
        
        # For casual queries, just use LLM directly without RAG
        if is_casual:
            from app.services.llm_service import llm_service
            response = llm_service.generate_response(query, user_context)
            return {
                "response": response["response"],
                "sources": [],
                "context_used": 0,
                "timestamp": datetime.utcnow().isoformat()
            }
        
        # For financial queries, use RAG with context
        if is_financial:
            # Retrieve relevant context
            retrieved_context = self.retrieve_context(query)
            
            # Build context string
            context_str = "\n\n".join([
                f"Source: {item.get('source', 'Market Data')}\n{item.get('content', item.get('title', ''))}"
                for item in retrieved_context[:3]
            ])
            
            # Generate response with context
            from app.services.llm_service import llm_service
            
            enhanced_query = f"""
            Based on the following financial context:
            
            {context_str}
            
            User Query: {query}
            
            Provide a comprehensive answer that incorporates the latest market information.
            """
            
            response = llm_service.generate_response(enhanced_query, user_context)
            
            return {
                "response": response["response"],
                "sources": [item.get("source", "Market Data") for item in retrieved_context],
                "context_used": len(retrieved_context),
                "timestamp": datetime.utcnow().isoformat()
            }
        else:
            # General non-financial query - use LLM directly
            from app.services.llm_service import llm_service
            response = llm_service.generate_response(query, user_context)
            return {
                "response": response["response"],
                "sources": [],
                "context_used": 0,
                "timestamp": datetime.utcnow().isoformat()
            }

# Global RAG service instance
rag_service = RAGService()

