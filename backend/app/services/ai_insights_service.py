"""
AI Insights Service using OpenAI GPT-4o-mini
Provides contextual AI insights for different sections of the application
"""
import os
import json
from typing import Dict, List, Optional
from datetime import datetime
from openai import OpenAI
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize OpenAI client
openai_client = None
api_key = os.getenv("OPENAI_API_KEY")
if api_key:
    try:
        openai_client = OpenAI(api_key=api_key)
        print(f"✅ OpenAI client initialized for AI Insights Service")
    except Exception as e:
        print(f"⚠️  Could not initialize OpenAI: {e}")

class AIInsightsService:
    """Service for generating AI insights across different sections"""
    
    def __init__(self):
        # Reload env vars in case they weren't loaded at module import
        load_dotenv()
        api_key = os.getenv("OPENAI_API_KEY")
        
        if api_key and not openai_client:
            # Try to initialize if not already done
            try:
                self.openai_client = OpenAI(api_key=api_key)
                print(f"✅ OpenAI client initialized in AIInsightsService.__init__")
            except Exception as e:
                print(f"⚠️  Could not initialize OpenAI in __init__: {e}")
                self.openai_client = None
        else:
            self.openai_client = openai_client
        
        self.use_openai = self.openai_client is not None
        self.model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        
        if not self.use_openai:
            print(f"⚠️  AI Insights Service: OpenAI API key not found. Set OPENAI_API_KEY in .env file.")
    
    def generate_insights(
        self,
        section: str,
        data: Dict,
        context: Optional[str] = None
    ) -> Dict:
        """Generate AI insights for a specific section using OpenAI GPT-4.1-mini"""
        
        if not self.use_openai or not self.openai_client:
            raise Exception("OpenAI API key not configured. Please set OPENAI_API_KEY environment variable.")
        
        try:
            system_prompt = self._get_system_prompt(section)
            user_prompt = self._prepare_user_prompt(section, data, context)
            
            response = self.openai_client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                response_format={"type": "json_object"},
                temperature=0.7,
                max_tokens=2000
            )
            
            result_text = response.choices[0].message.content
            try:
                insights = json.loads(result_text)
                insights["generated_at"] = datetime.utcnow().isoformat()
                insights["model"] = "gpt-4o-mini"
                return insights
            except json.JSONDecodeError as e:
                # Try to extract JSON from markdown or fix it
                print(f"JSON parsing error: {e}")
                # Try to extract JSON from markdown code blocks
                if "```json" in result_text:
                    result_text = result_text.split("```json")[1].split("```")[0].strip()
                elif "```" in result_text:
                    result_text = result_text.split("```")[1].split("```")[0].strip()
                
                try:
                    insights = json.loads(result_text)
                    insights["generated_at"] = datetime.utcnow().isoformat()
                    insights["model"] = "gpt-4o-mini"
                    return insights
                except:
                    # If still fails, create structured response from text
                    return {
                        "summary": result_text[:800] if len(result_text) > 800 else result_text,
                        "key_points": self._extract_key_points(result_text),
                        "recommendations": self._extract_recommendations(result_text),
                        "risk_alerts": [],
                        "generated_at": datetime.utcnow().isoformat(),
                        "model": "gpt-4.1-mini-2025-04-14"
                    }
        except Exception as e:
            print(f"Error generating insights with OpenAI: {e}")
            raise Exception(f"Failed to generate AI insights: {str(e)}. Please ensure OPENAI_API_KEY is set correctly.")
    
    def _get_system_prompt(self, section: str) -> str:
        """Get system prompt based on section"""
        prompts = {
            "dashboard": """You are a financial AI analyst. Analyze the user's dashboard data and provide:
1. Overall financial health summary
2. Key trends and patterns
3. Actionable recommendations
4. Risk alerts if any
Provide insights in Indian Rupees (₹) context.
Return your response as a valid JSON object with this structure:
{
  "summary": "<comprehensive summary text>",
  "key_points": ["<point1>", "<point2>", "<point3>", ...],
  "recommendations": ["<recommendation1>", "<recommendation2>", ...],
  "risk_alerts": ["<alert1>", "<alert2>", ...] (optional, only if risks exist)
}""",
            
            "portfolio": """You are a portfolio analyst. Analyze the user's portfolio holdings and provide:
1. Performance analysis
2. Diversification assessment
3. Risk analysis
4. Optimization recommendations
Consider Indian stock market context.
Return your response as a valid JSON object with this structure:
{
  "summary": "<comprehensive analysis text>",
  "key_points": ["<point1>", "<point2>", "<point3>", ...],
  "recommendations": ["<recommendation1>", "<recommendation2>", ...],
  "risk_alerts": ["<alert1>", "<alert2>", ...] (optional)
}""",
            
            "expenses": """You are an expense analyst. Analyze the user's spending patterns and provide:
1. Spending trends
2. Category analysis
3. Budget recommendations
4. Savings opportunities
Provide insights in Indian Rupees (₹).
Return your response as a valid JSON object with this structure:
{
  "summary": "<comprehensive analysis text>",
  "key_points": ["<point1>", "<point2>", "<point3>", ...],
  "recommendations": ["<recommendation1>", "<recommendation2>", ...],
  "risk_alerts": ["<alert1>", "<alert2>", ...] (optional)
}""",
            
            "stock_basket": """You are a stock market analyst. Analyze the user's stock basket and provide:
1. Performance summary
2. Best/worst performers
3. Market outlook
4. Trading recommendations
Consider Indian stock market context.
Return your response as a valid JSON object with this structure:
{
  "summary": "<comprehensive analysis text>",
  "key_points": ["<point1>", "<point2>", "<point3>", ...],
  "recommendations": ["<recommendation1>", "<recommendation2>", ...],
  "risk_alerts": ["<alert1>", "<alert2>", ...] (optional)
}""",
            
            "analytics": """You are a financial data analyst. Analyze the comprehensive analytics data and provide:
1. Key insights from charts and trends
2. Performance metrics analysis
3. Predictive insights
4. Strategic recommendations
Return your response as a valid JSON object with this structure:
{
  "summary": "<comprehensive analysis text>",
  "key_points": ["<point1>", "<point2>", "<point3>", ...],
  "recommendations": ["<recommendation1>", "<recommendation2>", ...],
  "risk_alerts": ["<alert1>", "<alert2>", ...] (optional)
}""",
            
            "wealth_planning": """You are a wealth planning advisor. Analyze the user's complete financial profile and provide:
1. Comprehensive wealth assessment
2. Goal progress analysis
3. Strategic recommendations
4. Risk-adjusted planning
Consider Indian tax laws and investment opportunities.
Return your response as a valid JSON object with this structure:
{
  "summary": "<comprehensive analysis text>",
  "key_points": ["<point1>", "<point2>", "<point3>", ...],
  "recommendations": ["<recommendation1>", "<recommendation2>", ...],
  "risk_alerts": ["<alert1>", "<alert2>", ...] (optional)
}"""
        }
        return prompts.get(section, prompts["dashboard"])
    
    def _prepare_user_prompt(self, section: str, data: Dict, context: Optional[str]) -> str:
        """Prepare user prompt with data"""
        prompt = f"Analyze the following {section} data and provide comprehensive insights:\n\n"
        prompt += json.dumps(data, indent=2, default=str)
        if context:
            prompt += f"\n\nAdditional Context: {context}"
        prompt += "\n\nProvide detailed analysis. Return ONLY valid JSON (no markdown, no code blocks). Ensure all amounts are in Indian Rupees (₹)."
        return prompt
    
    def _extract_key_points(self, text: str) -> List[str]:
        """Extract key points from text"""
        # Simple extraction - look for bullet points or numbered lists
        lines = text.split('\n')
        points = []
        for line in lines:
            line = line.strip()
            if line.startswith(('•', '-', '*', '1.', '2.', '3.', '4.', '5.')):
                points.append(line.lstrip('•-*1234567890. '))
            elif len(line) > 20 and len(line) < 200:
                points.append(line)
        return points[:5] if points else ["Analysis completed successfully"]
    
    def _extract_recommendations(self, text: str) -> List[str]:
        """Extract recommendations from text"""
        # Look for recommendation keywords
        lines = text.split('\n')
        recommendations = []
        for line in lines:
            line = line.strip().lower()
            if any(keyword in line for keyword in ['recommend', 'suggest', 'should', 'consider', 'advise']):
                recommendations.append(line.capitalize())
        return recommendations[:5] if recommendations else ["Continue monitoring your financial data"]

# Global AI insights service instance
ai_insights_service = AIInsightsService()

