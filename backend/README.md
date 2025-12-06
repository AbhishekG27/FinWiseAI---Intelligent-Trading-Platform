# FinWiseAI Backend

Advanced AI-powered Financial Advisory Platform Backend

## Features

- **Advanced NLP**: Intent recognition, entity extraction, sentiment analysis
- **LLM Integration**: OpenAI GPT models for conversational AI
- **RAG System**: Retrieval-Augmented Generation for real-time financial insights
- **Portfolio Management**: Analysis and optimization algorithms
- **Expense Tracking**: ML-based categorization
- **Trip Mode**: Group expense splitting
- **Market Data**: Real-time stock prices and market data
- **Agentic Workflows**: Automated financial tasks

## Setup

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Install spaCy Model

```bash
python -m spacy download en_core_web_sm
```

### 3. Environment Variables

Copy `.env.example` to `.env` and fill in your API keys:

```bash
cp .env.example .env
```

Edit `.env` and add:
- `OPENAI_API_KEY`: Your OpenAI API key (optional, for LLM features)
- `SECRET_KEY`: JWT secret key (change in production)

### 4. Run the Server

```bash
python main.py
```

Or with uvicorn directly:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`

## API Documentation

Once the server is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get token

### NLP
- `POST /api/nlp/parse` - Parse intent and extract entities
- `GET /api/nlp/analyses` - Get analysis history

### Chat
- `POST /api/chat/message` - Send message to AI assistant
- `GET /api/chat/sessions/{user_id}` - Get chat sessions
- `GET /api/chat/session/{session_id}` - Get specific session

### Portfolio
- `POST /api/portfolio/create` - Create portfolio
- `POST /api/portfolio/analyze` - Analyze portfolio
- `POST /api/portfolio/optimize` - Optimize portfolio
- `GET /api/portfolio/user/{user_id}` - Get user portfolios

### Expenses
- `POST /api/expenses/create` - Create expense (auto-categorization)
- `GET /api/expenses/user/{user_id}` - Get user expenses
- `GET /api/expenses/analyze/{user_id}` - Analyze spending patterns

### Trips
- `POST /api/trips/create` - Create trip
- `GET /api/trips/user/{user_id}` - Get user trips
- `POST /api/trips/{trip_id}/expense` - Add trip expense
- `POST /api/trips/split` - Split expense

### Market Data
- `GET /api/market/stock/{symbol}` - Get stock price
- `GET /api/market/summary` - Get market summary
- `GET /api/market/historical/{symbol}` - Get historical data

### Analytics
- `GET /api/analytics/dashboard/{user_id}` - Get dashboard analytics

### Agents
- `POST /api/agents/execute` - Execute agentic workflow

## Database

The application uses SQLite by default (can be changed to PostgreSQL via `DATABASE_URL`).

Database is automatically initialized on first run.

## Development

### Project Structure

```
backend/
├── main.py                 # FastAPI application entry point
├── app/
│   ├── database.py         # Database models and configuration
│   ├── routers/            # API route handlers
│   │   ├── auth.py
│   │   ├── nlp.py
│   │   ├── chat.py
│   │   ├── portfolio.py
│   │   ├── expenses.py
│   │   ├── trips.py
│   │   ├── market_data.py
│   │   ├── analytics.py
│   │   └── agents.py
│   └── services/           # Business logic services
│       ├── nlp_service.py
│       ├── llm_service.py
│       ├── rag_service.py
│       ├── market_data_service.py
│       ├── portfolio_service.py
│       ├── expense_service.py
│       └── websocket_manager.py
├── requirements.txt
└── README.md
```

## Notes

- OpenAI API key is optional. Without it, the system uses rule-based fallbacks.
- For production, use PostgreSQL and set proper environment variables.
- Install spaCy model for better NLP entity extraction.
- Market data uses yfinance library (free, no API key needed).

