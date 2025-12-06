# FinWiseAI - Intelligent Trading Platform

<div align="center">

![FinWiseAI](https://img.shields.io/badge/FinWiseAI-Intelligent%20Trading-blue?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.9+-green?style=for-the-badge&logo=python)
![React](https://img.shields.io/badge/React-18+-blue?style=for-the-badge&logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-Latest-green?style=for-the-badge&logo=fastapi)

**An AI-powered financial advisory platform with real-time stock tracking, portfolio management, and intelligent chat assistant.**

[Features](#-features) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [API Reference](#-api-reference) • [Contributing](#-contributing)

</div>

---

## 🚀 Features

### 💼 Portfolio Management
- **Stock Basket**: Track Indian stocks (NSE/BSE) with real-time P&L
- **Portfolio Analysis**: AI-powered insights and recommendations
- **Risk Assessment**: Automated risk scoring and diversification analysis
- **Performance Tracking**: Real-time value updates and gain/loss calculations

### 🤖 AI-Powered Assistant
- **ChatGPT-like Interface**: Natural language financial queries
- **GPT-4o-mini Integration**: Advanced financial advice and analysis
- **Realtime Chat**: WebSocket-based real-time conversations
- **Context-Aware**: Uses your portfolio data for personalized advice

### 📊 Analytics & Insights
- **Dashboard**: Comprehensive financial overview
- **Expense Tracking**: ML-based categorization and analysis
- **Wealth Planning**: Long-term financial goal planning
- **Market Data**: Real-time Indian stock market data

### 🎨 Modern UI
- **TradingView-inspired Design**: Professional financial interface
- **Real-time Updates**: Live data refresh every 30 seconds
- **Responsive Design**: Works on desktop and mobile
- **Dark Theme**: Eye-friendly dark mode

---

## 📋 Prerequisites

- **Python 3.9+**
- **Node.js 18+** and npm
- **OpenAI API Key** (optional, for AI features)

---

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/finwiseai.git
cd finwiseai
```

### 2. Backend Setup

```bash
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Install spaCy model (optional, for NLP)
python -m spacy download en_core_web_sm

# Create environment file
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY (optional)
```

**Environment Variables** (`.env`):
```env
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini
SECRET_KEY=your_secret_key_here
```

### 3. Frontend Setup

```bash
cd frontend-react

# Install dependencies
npm install --legacy-peer-deps

# Start development server
npm run dev
```

### 4. Run Backend

```bash
cd backend
python main.py
```

The backend will start on `http://localhost:8000`  
The frontend will start on `http://localhost:5173`

---

## 📁 Project Structure

```
finwiseai/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── routers/        # API endpoints
│   │   ├── services/      # Business logic
│   │   └── database.py    # Database models
│   ├── main.py            # FastAPI app entry
│   └── requirements.txt   # Python dependencies
│
├── frontend-react/         # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── config/        # Configuration
│   │   └── theme/         # UI themes
│   ├── package.json       # Node dependencies
│   └── vite.config.ts     # Vite configuration
│
└── README.md              # This file
```

---

## 🔧 Configuration

### Backend Configuration

Edit `backend/.env`:
- `OPENAI_API_KEY`: Your OpenAI API key (required for AI features)
- `OPENAI_MODEL`: Model to use (default: `gpt-4o-mini`)
- `SECRET_KEY`: JWT secret key for authentication

### Frontend Configuration

Edit `frontend-react/src/config/api.ts`:
- `API_BASE`: Backend API URL (default: `http://localhost:8000/api`)
- `WS_BASE`: WebSocket URL (default: `ws://localhost:8000`)

---

## 📚 API Documentation

Once the backend is running, visit:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

### Key Endpoints

#### Chat
- `POST /api/chat/message` - Send message to AI assistant
- `POST /api/chat/realtime/create` - Create realtime chat session
- `WebSocket /api/chat/realtime/{session_id}` - Realtime chat connection

#### Stock Basket
- `GET /api/stock-basket/user/{user_id}` - Get user's stock baskets
- `POST /api/stock-basket/create` - Create new basket
- `POST /api/stock-basket/{basket_id}/analyze` - Analyze basket with market data

#### Portfolio
- `GET /api/portfolio/user/{user_id}` - Get user portfolios
- `POST /api/portfolio/create` - Create portfolio
- `POST /api/portfolio/analyze` - Analyze portfolio

#### Expenses
- `POST /api/expenses/create` - Add expense (auto-categorized)
- `GET /api/expenses/user/{user_id}` - Get user expenses

#### Market Data
- `GET /api/indian-stocks/search?query={symbol}` - Search Indian stocks
- `GET /api/market/stock/{symbol}` - Get stock price

---

## 🎯 Usage Examples

### Stock Basket

1. Navigate to **Stock Basket** page
2. Click **Add Stock**
3. Search for Indian stock (e.g., "RELIANCE", "TCS", "INFY")
4. Enter quantity, purchase price, and date
5. View real-time P&L and analysis

### AI Chat

1. Navigate to **AI Chat** page
2. Type your financial question (e.g., "Which stocks should I invest in?")
3. Get personalized advice based on your portfolio
4. Enable **Realtime Chat** for voice/audio support

### Portfolio Analysis

1. Add stocks to your basket
2. View **Dashboard** for overview
3. Check **Analytics** for detailed insights
4. Use **Wealth Planning** for long-term goals

---

## 🛠️ Development

### Backend Development

```bash
cd backend
python main.py  # Development server with auto-reload
```

### Frontend Development

```bash
cd frontend-react
npm run dev     # Development server with hot reload
npm run build   # Production build
npm run preview # Preview production build
```

### Database

The app uses SQLite by default. Database is automatically created on first run.

For production, use PostgreSQL:
```env
DATABASE_URL=postgresql://user:password@localhost/finwiseai
```

---

## 🧪 Testing

### Backend Tests

```bash
cd backend
pytest
```

### Frontend Tests

```bash
cd frontend-react
npm test
```

---

## 📦 Deployment

### Backend Deployment

1. Set production environment variables
2. Use production database (PostgreSQL recommended)
3. Deploy with gunicorn/uvicorn:
   ```bash
   gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
   ```

### Frontend Deployment

1. Build production bundle:
   ```bash
   npm run build
   ```
2. Deploy `dist/` folder to static hosting (Vercel, Netlify, etc.)

---

## 🔒 Security Notes

- **Never commit** `.env` files or API keys
- Use environment variables for sensitive data
- Change `SECRET_KEY` in production
- Enable CORS properly for production
- Use HTTPS in production

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🙏 Acknowledgments

- **OpenAI** for GPT-4o-mini API
- **FastAPI** for the excellent web framework
- **React** and **Material-UI** for the frontend
- **yfinance** for stock market data

---

## 📞 Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Check the documentation in `/docs`
- Review API documentation at `/docs` when server is running

---

## 🎉 Features Roadmap

- [ ] Multi-user support with authentication
- [ ] Advanced charting and technical analysis
- [ ] Options trading support
- [ ] Tax calculation and optimization
- [ ] Mobile app (React Native)
- [ ] Broker integration (Zerodha, Groww, etc.)
- [ ] Automated trading strategies
- [ ] Social trading features

---

<div align="center">

**Made with ❤️ for intelligent financial management**

⭐ Star this repo if you find it helpful!

</div>

