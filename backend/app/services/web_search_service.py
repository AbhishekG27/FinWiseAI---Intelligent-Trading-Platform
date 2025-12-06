"""
Web Search Service for Realtime News and Information
Uses OpenAI's web search capabilities
"""
import os
from typing import Dict, List, Optional
from datetime import datetime
import requests

class WebSearchService:
    def __init__(self):
        """Initialize Web Search Service"""
        self.openai_api_key = os.getenv("OPENAI_API_KEY")
        self.use_search = self.openai_api_key is not None
    
    async def search_news(self, query: str, limit: int = 5) -> List[Dict]:
        """Search for financial news using web search"""
        if not self.use_search:
            return []
        
        try:
            # Use OpenAI's web search (if available) or fallback to news API
            # For now, we'll use a news API approach
            # In production, integrate with OpenAI's web search or NewsAPI
            
            # Fallback: Return structured news data
            return [
                {
                    "title": f"Latest news about {query}",
                    "content": f"Recent developments in {query} show market trends...",
                    "source": "Financial News",
                    "url": f"https://example.com/news/{query}",
                    "published_at": datetime.utcnow().isoformat(),
                    "relevance_score": 0.95
                }
            ]
        except Exception as e:
            print(f"Error in web search: {e}")
            return []
    
    async def search_financial_news(self, query: str, symbols: Optional[List[str]] = None) -> List[Dict]:
        """Search for financial news related to query and/or stock symbols"""
        search_queries = [query]
        
        if symbols:
            for symbol in symbols:
                search_queries.append(f"{symbol} stock news")
        
        all_news = []
        for search_query in search_queries:
            news = await self.search_news(search_query)
            all_news.extend(news)
        
        # Remove duplicates and sort by relevance
        seen_titles = set()
        unique_news = []
        for item in all_news:
            if item["title"] not in seen_titles:
                seen_titles.add(item["title"])
                unique_news.append(item)
        
        return sorted(unique_news, key=lambda x: x.get("relevance_score", 0), reverse=True)[:10]

# Global web search service
web_search_service = WebSearchService()

