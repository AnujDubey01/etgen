# 🚀 AI for Indian Investor - Complete Setup & Run Guide

## ⚠️ IMPORTANT SECURITY NOTE

**API keys are SENSITIVE!** Never commit `.env` files to git. Use `.env.example` as template only.

---

## 📋 Prerequisites

- **Node.js 18+** and npm ([Download](https://nodejs.org/))
- **Python 3.9+** ([Download](https://www.python.org/))
- **Git** ([Download](https://git-scm.com/))
- **API Keys** (get free credits from):
  - [OpenAI](https://platform.openai.com/account/api-keys) - Required
  - [Finnhub](https://finnhub.io/) - Optional
  - [NewsAPI](https://newsapi.org/) - Optional

---

## 🔧 Backend Setup (Python)

### Step 1: Create Virtual Environment

```bash
cd investor-ai-mvp/backend

# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### Step 2: Create `.env` File

Copy `.env.example` and fill in your API keys:

```bash
cp .env.example .env
# Edit .env with your actual API keys (use your text editor)
```

**IMPORTANT**: Never share or commit `.env` file!

### Step 3: Install Dependencies

```bash
# Install Python packages
pip install -r requirements.txt

# For TA-Lib on Windows (if needed)
pip install ta_lib-0.6.8-cp313-cp313-win_amd64.whl
```

### Step 4: Verify Installation

```bash
# Check if packages installed correctly
pip list | grep -E "fastapi|yfinance|crewai"
```

### Step 5: Run Backend Server

```bash
# Terminal from backend/ directory with venv activated
python main.py

# Or using uvicorn directly
uvicorn main:app --reload --port 8000
```

**Expected Output:**
```
INFO:     Uvicorn running on http://127.0.0.1:8000
✅ Environment variables validated successfully
```

**API Docs Available At:** http://localhost:8000/docs

---

## 🎨 Frontend Setup (Next.js)

### Step 1: Create `.env.local` File

```bash
cd investor-ai-mvp/frontend

# Copy example and fill in URLs
cp .env.example .env.local
```

**`.env.local` Content:**
```
NEXT_PUBLIC_API_URL=http://localhost:8000/api
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Run Frontend Development Server

```bash
npm run dev
```

**Expected Output:**
```
  ▲ Next.js 14.x.x
  - Local:        http://localhost:3000
```

**Frontend Available At:** http://localhost:3000

---

## ✅ Health Check

### Backend Health

```bash
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "service": "AI Investor Agent",
  "timestamp": "2024-03-29T10:00:00"
}
```

### Frontend Status

- Visit http://localhost:3000
- You should see **✅ Backend connected** message at top
- Search bar should be active

---

## 🧪 Test API Endpoints

### 1. Quick Stock Analysis

```bash
curl http://localhost:8000/api/stock/RELIANCE.NS/quick
```

### 2. Full AI Analysis (takes 30-60 seconds)

```bash
curl -X POST http://localhost:8000/api/analyze/stock \
  -H "Content-Type: application/json" \
  -d '{"ticker": "RELIANCE.NS"}'
```

### 3. Breakout Scanner

```bash
curl -X POST http://localhost:8000/api/scan/breakouts \
  -H "Content-Type: application/json" \
  -d '{"tickers": ["RELIANCE.NS", "HDFC.NS", "INFY.NS"]}'
```

### 4. List Watchlists

```bash
curl http://localhost:8000/api/watchlist
```

---

## 🐛 Troubleshooting

### Issue: "ModuleNotFoundError: No module named 'crewai'"

**Solution:**
```bash
# Make sure venv is activated, then reinstall
pip install crewai crewai-tools --upgrade
```

### Issue: "OPENAI_API_KEY not properly configured"

**Solution:**
1. Check `.env` file exists and is in `backend/` folder
2. Verify API key format: should start with `sk-`
3. Test key at https://platform.openai.com/account/api-keys

### Issue: "Backend connection error" on frontend

**Solution:**
1. Verify backend running: `http://localhost:8000/health`
2. Check backend logs for errors
3. Restart backend: `python main.py`

### Issue: Stock data not loading

**Solution:**
- Some stocks need `.NS` suffix (NSE): `RELIANCE.NS`
- Internet connection required for yfinance
- Rate limiting: Wait 60 seconds before searching again

### Issue: "Port 8000 already in use"

**Solution:**
```bash
# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :8000
kill -9 <PID>
```

---

## 📊 Project Structure

```
investor-ai-mvp/
├── backend/
│   ├── main.py                 # FastAPI app
│   ├── requirements.txt        # Python dependencies
│   ├── .env                    # 🔐 Your API keys (don't commit)
│   ├── .env.example           # Template only
│   ├── .gitignore             # Git ignore rules
│   ├── agents/
│   │   ├── config.py          # CrewAI agents setup
│   │   └── __init__.py
│   └── watchlists.json        # Saved watchlists (auto-created)
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx           # Home page
│   │   ├── layout.tsx         # Root layout
│   │   └── search/
│   │       └── page.tsx       # Stock search page
│   ├── components/
│   │   ├── TechnicalChart.tsx # NEW: Technical analysis charts
│   │   ├── StockAnalysisPanel.tsx
│   │   └── ...
│   ├── .env.local             # Frontend config (local only)
│   ├── .env.example           # Template only
│   ├── .gitignore             # Git ignore rules
│   └── package.json
│
├── .gitignore                 # Root git ignore
└── setup.md                   # Original setup guide
```

---

## 🔐 Security Best Practices

1. **Never commit `.env` files** - Use `.env.example` as template
2. **Rotate API keys regularly** - Especially if shared
3. **Use rate limiting** - Don't spam API endpoints
4. **Keep dependencies updated** - Run `pip install --upgrade`
5. **Use environment variables** - Never hardcode secrets

---

## 📈 Performance Tips

1. **Quick Analysis**: Use `/api/stock/{ticker}/quick` (2-5 seconds)
2. **Full Analysis**: Use `/api/analyze/stock` (30-60 seconds, uses CrewAI)
3. **Batch Operations**: Scan up to 50 tickers at once
4. **Cache Results**: Frontend stores data in memory
5. **Rate Limiting**: Wait between requests to avoid throttling

---

## 🚀 Production Deployment

For production, consider:

1. **Database**: Set up PostgreSQL instead of JSON files
2. **Docker**: Containerize both backend and frontend
3. **HTTPS**: Use SSL certificates
4. **Environment**: Use `.env` from secure vault (AWS Secrets, etc.)
5. **Monitoring**: Set up logging and error tracking
6. **Rate Limiting**: Implement API rate limiting middleware

---

## 📚 Documentation

- **Backend API**: http://localhost:8000/docs (Swagger UI)
- **Backend Redoc**: http://localhost:8000/redoc
- **Next.js Docs**: https://nextjs.org/docs
- **CrewAI Docs**: https://docs.crewai.com/

---

## ❓ FAQ

**Q: Can I use other stock data sources?**
A: Yes, modify `get_stock_data()` in `backend/agents/config.py` to use Polygon, Finnhub, etc.

**Q: How do I add more stocks?**
A: Update `popularStocks` array in `frontend/app/search/page.tsx`

**Q: Can I use different AI model?**
A: Yes, change model in `backend/agents/config.py` (gpt-4o, gpt-3.5-turbo, etc.)

**Q: How do I persist data?**
A: Enable PostgreSQL by setting real `DATABASE_URL` in `.env` and implementing ORM

---

## 📞 Support

If you encounter issues:

1. Check this troubleshooting section
2. Review error messages in console/logs
3. Verify API keys are valid
4. Check internet connection
5. Ask for help with error details

---

**Last Updated**: March 29, 2024
**Version**: 1.0.0
