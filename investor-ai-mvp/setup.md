# AI for Indian Investor - Complete Setup Guide

## Prerequisites
- Node.js 18+ and npm
- Python 3.9+
- OpenAI API Key (get free trial at openai.com)
- Finnhub API Key (free at finnhub.io)

---

## Backend Setup

### 1. Create Project Structure
```bash
mkdir investor-ai-mvp
cd investor-ai-mvp

mkdir backend
cd backend
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate
```

### 2. Install Dependencies
```bash
pip install crewai crewai-tools langchain openai python-dotenv
pip install yfinance pandas numpy requests beautifulsoup4 lxml
pip install fastapi uvicorn pydantic python-multipart
pip install pymupdf pandas-ta redis psycopg2-binary PyPDF2

# TA-Lib (Windows - download wheel first)
pip download TA-Lib --no-deps
pip install ta_lib-*.whl
```

### 3. Configure Environment Variables
Create `backend/.env`:
```
OPENAI_API_KEY=your_openai_key
FINNHUB_API_KEY=your_finnhub_key
POLYGON_API_KEY=your_polygon_key
NEWSAPI_KEY=your_newsapi_key

DATABASE_URL=postgresql://user:password@localhost/investor_ai

BACKEND_PORT=8000
FRONTEND_URL=http://localhost:3000
```

### 4. Create agents/__init__.py
```bash
# Inside backend/
mkdir agents   # if not exists
touch agents/__init__.py
```

### 5. Run the Backend
```bash
cd backend
venv\Scripts\activate   # Windows
uvicorn main:app --reload --port 8000
```

Backend will be available at: http://localhost:8000  
API docs at: http://localhost:8000/docs

---

## Frontend Setup

### 1. Create Frontend
```bash
# From investor-ai-mvp/
mkdir frontend
cd frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run the Frontend
```bash
npm run dev
```

Frontend will be available at: http://localhost:3000

---

## Project Structure
```
investor-ai-mvp/
├── backend/
│   ├── agents/
│   │   ├── __init__.py
│   │   └── config.py        # CrewAI agents, tools, crews
│   ├── venv/
│   ├── .env
│   └── main.py              # FastAPI app + all endpoints
└── frontend/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx          # Dashboard
    │   ├── search/page.tsx   # Stock Search
    │   ├── portfolio/page.tsx
    │   ├── scanner/page.tsx
    │   ├── opportunities/page.tsx
    │   ├── analytics/page.tsx
    │   ├── alerts/page.tsx
    │   └── settings/page.tsx
    ├── components/
    │   ├── Navbar.tsx
    │   ├── Sidebar.tsx
    │   ├── StockCard.tsx
    │   ├── StockAnalysisPanel.tsx
    │   └── PortfolioChart.tsx
    ├── package.json
    ├── tailwind.config.js
    └── tsconfig.json
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /health | Health check |
| POST | /api/analyze/stock | Full CrewAI stock analysis |
| GET | /api/stock/{ticker}/quick | Quick stock data |
| GET | /api/stock/{ticker}/technicals | Technical indicators |
| GET | /api/stock/{ticker}/sentiment | News & sentiment |
| POST | /api/scan/breakouts | Breakout scanner |
| POST | /api/portfolio/analyze | Portfolio analysis |
| POST | /api/portfolio/rebalance | Rebalancing suggestions |
| POST | /api/portfolio/upload-cams | Upload CAMS PDF |
| POST | /api/watchlist/create | Create watchlist |
| GET | /api/watchlist/{name} | Get watchlist |
| GET | /api/opportunities/trending | Trending stocks |
| GET | /api/opportunities/undervalued | Undervalued stocks |

---

## Free API Keys

| Service | URL | Free Tier |
|---------|-----|-----------|
| OpenAI | https://platform.openai.com | $5 free credit |
| Finnhub | https://finnhub.io | Unlimited free calls |
| Polygon.io | https://polygon.io | Limited free tier |
| NewsAPI | https://newsapi.org | 100 requests/day free |

---

## Common Issues

**Backend won't start**
- Ensure venv is activated before running uvicorn
- Check all keys in `.env` are set
- Ensure `agents/__init__.py` exists

**Frontend can't reach backend**
- Ensure backend is running on port 8000
- Check CORS is enabled in `main.py`

**TA-Lib install fails**
- On Windows, use `pip download TA-Lib --no-deps` then install the `.whl`
- On Linux: `sudo apt-get install ta-lib` then `pip install TA-Lib`
- On macOS: `brew install ta-lib` then `pip install TA-Lib`
