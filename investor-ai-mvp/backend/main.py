from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Dict, List, Optional
import json
from datetime import datetime
import asyncio
from dotenv import load_dotenv
import os
import io
import pypdf
import pandas as pd
import logging
from pathlib import Path
from agents.config import (
    create_stock_analysis_crew, 
    create_portfolio_analysis_crew,
    get_stock_data, 
    detect_chart_patterns, 
    get_market_sentiment
)

load_dotenv()

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== STARTUP VALIDATION ====================

def validate_environment():
    """Validate all required environment variables at startup"""
    required_vars = ["OPENAI_API_KEY"]
    optional_vars = ["FINNHUB_API_KEY", "POLYGON_API_KEY", "NEWSAPI_KEY"]
    
    missing_required = []
    missing_optional = []
    
    for var in required_vars:
        value = os.getenv(var, "").strip()
        if not value or value.startswith("sk-your-") or value.startswith("your_"):
            missing_required.append(var)
    
    for var in optional_vars:
        value = os.getenv(var, "").strip()
        if not value or value.startswith("your_"):
            missing_optional.append(var)
    
    if missing_required:
        logger.error(f"❌ MISSING REQUIRED ENV VARS: {', '.join(missing_required)}")
        logger.error("Please set these in your .env file. See .env.example for reference.")
        raise ValueError(f"Missing required environment variables: {', '.join(missing_required)}")
    
    if missing_optional:
        logger.warning(f"⚠️ MISSING OPTIONAL ENV VARS: {', '.join(missing_optional)}")
        logger.warning("Some features may be limited. See .env.example for reference.")
    
    logger.info("✅ Environment variables validated successfully")

# Validate on startup
try:
    validate_environment()
except ValueError as e:
    logger.error(f"Startup validation failed: {e}")
    # Continue anyway to allow development without all keys

app = FastAPI(
    title="AI for Indian Investors",
    description="Multi-agent AI system for smart stock analysis",
    version="1.0.0"
)

# CORS Configuration - More restrictive for security
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

# ==================== MODELS ====================

class StockAnalysisRequest(BaseModel):
    ticker: str
    period: Optional[str] = "6mo"
    
    def validate_ticker(self):
        """Validate ticker format"""
        if not self.ticker or len(self.ticker) > 10:
            raise ValueError("Ticker must be 1-10 characters")
        if not all(c.isalnum() or c == '.' for c in self.ticker):
            raise ValueError("Ticker can only contain alphanumeric characters and dots")
        return True

class PortfolioAnalysisRequest(BaseModel):
    holdings: Dict[str, float]
    
    def validate_holdings(self):
        """Validate portfolio holdings"""
        if not self.holdings:
            raise ValueError("Holdings cannot be empty")
        if len(self.holdings) > 100:
            raise ValueError("Portfolio cannot have more than 100 holdings")
        for ticker, value in self.holdings.items():
            if value < 0:
                raise ValueError(f"Invalid value for {ticker}: must be positive")
            if not (1 <= len(ticker) <= 10):
                raise ValueError(f"Invalid ticker length: {ticker}")
        return True

class BreakoutScannerRequest(BaseModel):
    tickers: List[str]
    min_volume_surge: float = 40.0
    max_days_ago: int = 5
    
    def validate_scan_request(self):
        """Validate scanner parameters"""
        if not self.tickers:
            raise ValueError("Must provide at least one ticker")
        if len(self.tickers) > 50:
            raise ValueError("Cannot scan more than 50 tickers at once")
        if not (0 < self.min_volume_surge < 1000):
            raise ValueError("Min volume surge must be between 0 and 1000")
        return True

class WatchlistRequest(BaseModel):
    name: str
    tickers: List[str]
    
    def validate_watchlist(self):
        """Validate watchlist"""
        if not self.name or len(self.name) > 50:
            raise ValueError("Watchlist name must be 1-50 characters")
        if not self.tickers or len(self.tickers) > 50:
            raise ValueError("Watchlist must have 1-50 tickers")
        return True

class ChartPatternResponse(BaseModel):
    ticker: str
    pattern: str
    confidence: str
    support: float
    resistance: float

# ==================== ROOT + HEALTH CHECK ====================

@app.get("/")
async def root():
    return {
        "service": "AI for Indian Investors",
        "status": "running",
        "docs": "http://localhost:8000/docs",
        "health": "http://localhost:8000/health"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "AI Investor Agent",
        "timestamp": datetime.now().isoformat()
    }

# ==================== STOCK ANALYSIS ENDPOINTS ====================

@app.post("/api/analyze/stock")
async def analyze_stock(request: StockAnalysisRequest):
    """Full multi-agent analysis using CrewAI"""
    try:
        request.validate_ticker()
        logger.info(f"Analyzing stock: {request.ticker}")
        
        result = create_stock_analysis_crew(request.ticker)
        
        if result.get("status") == "error":
            logger.error(f"Analysis failed for {request.ticker}: {result.get('message')}")
            raise HTTPException(status_code=400, detail=result.get('message', 'Analysis failed'))
        
        return {
            "status": "success",
            "ticker": request.ticker,
            "analysis": result,
            "timestamp": datetime.now().isoformat()
        }
    except ValueError as e:
        logger.warning(f"Validation error: {e}")
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Unexpected error in stock analysis: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Internal server error during analysis")

@app.get("/api/stock/{ticker}/quick")
async def quick_stock_analysis(ticker: str):
    """Quick analysis without CrewAI (returns in <2s)"""
    try:
        # Validate ticker
        if not ticker or len(ticker) > 10:
            raise HTTPException(status_code=422, detail="Invalid ticker format")
        
        logger.info(f"Quick analysis for: {ticker}")
        
        stock_data = get_stock_data(ticker)
        if stock_data.get("error"):
            raise HTTPException(status_code=400, detail=f"Failed to fetch stock data: {stock_data['error']}")
        
        patterns = detect_chart_patterns(ticker)
        if patterns.get("error"):
            logger.warning(f"Pattern detection failed for {ticker}")
            patterns = {"ticker": ticker, "error": "Pattern detection unavailable"}
        
        sentiment = get_market_sentiment(ticker)
        if sentiment.get("error"):
            logger.warning(f"Sentiment analysis failed for {ticker}")
            sentiment = {"ticker": ticker, "sentiment": "NEUTRAL"}
        
        return {
            "status": "success",
            "ticker": ticker,
            "data": stock_data,
            "patterns": patterns,
            "sentiment": sentiment,
            "timestamp": datetime.now().isoformat()
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in quick analysis: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Internal server error")

@app.get("/api/stock/{ticker}/technicals")
async def get_technicals(ticker: str):
    """Get technical indicators and patterns"""
    try:
        patterns = detect_chart_patterns(ticker)
        return {
            "status": "success",
            "ticker": ticker,
            "technical_analysis": patterns,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/stock/{ticker}/sentiment")
async def get_sentiment(ticker: str):
    """Get market sentiment and news"""
    try:
        sentiment = get_market_sentiment(ticker)
        return {
            "status": "success",
            "ticker": ticker,
            "sentiment": sentiment,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==================== BREAKOUT SCANNER ====================

@app.post("/api/scan/breakouts")
async def scan_breakouts(request: BreakoutScannerRequest):
    """Scan multiple stocks for breakout opportunities"""
    try:
        request.validate_scan_request()
        logger.info(f"Scanning {len(request.tickers)} tickers for breakouts")
        
        breakouts = []
        errors = []
        
        for ticker in request.tickers:
            try:
                patterns = detect_chart_patterns(ticker)
                if patterns.get("error"):
                    errors.append({"ticker": ticker, "error": patterns["error"]})
                    continue
                
                stock_data = get_stock_data(ticker)
                if stock_data.get("error"):
                    errors.append({"ticker": ticker, "error": stock_data["error"]})
                    continue
                
                if patterns.get("pattern") == "BREAKOUT" and \
                   stock_data.get("volume_surge_pct", 0) > request.min_volume_surge:
                    
                    breakouts.append({
                        "ticker": ticker,
                        "pattern": patterns.get("pattern"),
                        "confidence": patterns.get("confidence"),
                        "resistance": patterns.get("resistance"),
                        "volume_surge": stock_data.get("volume_surge_pct"),
                        "current_price": stock_data.get("current_price")
                    })
            except Exception as e:
                logger.warning(f"Error analyzing {ticker}: {e}")
                errors.append({"ticker": ticker, "error": str(e)})
                continue
        
        response = {
            "status": "success",
            "breakouts_found": len(breakouts),
            "breakouts": breakouts,
            "timestamp": datetime.now().isoformat()
        }
        
        if errors:
            response["errors"] = errors[:5]  # Limit error reporting
        
        return response
    except ValueError as e:
        logger.warning(f"Validation error in breakout scan: {e}")
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        logger.error(f"Error in breakout scan: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Internal server error")

# ==================== PORTFOLIO ANALYSIS ====================

@app.post("/api/portfolio/analyze")
async def analyze_portfolio(request: PortfolioAnalysisRequest):
    """Analyze user's portfolio using CrewAI"""
    try:
        result = create_portfolio_analysis_crew(request.holdings)
        return {
            "status": "success",
            "portfolio_analysis": result,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/portfolio/upload-cams")
async def upload_cams_statement(file: UploadFile = File(...)):
    """Parse CAMS portfolio statement (PDF)"""
    try:
        contents = await file.read()
        
        # Extract text from PDF
        pdf_reader = pypdf.PdfReader(io.BytesIO(contents))
        extracted_text = ""
        
        for page in pdf_reader.pages:
            extracted_text += page.extract_text() or ""
        
        # Simple parsing (can be enhanced with ML)
        lines = extracted_text.split('\n')
        holdings = {}
        
        for line in lines:
            if 'ISIN' in line or 'Qty' in line:
                # This is a simplified extraction
                # In production, use more robust PDF parsing
                parts = line.split()
                if len(parts) > 2:
                    try:
                        ticker = parts[0]
                        amount = float(parts[-1])
                        holdings[ticker] = amount
                    except:
                        pass
        
        return {
            "status": "success",
            "holdings_detected": holdings,
            "message": "Portfolio uploaded successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF parsing error: {str(e)}")

@app.post("/api/portfolio/rebalance")
async def suggest_rebalancing(request: PortfolioAnalysisRequest):
    """Generate rebalancing recommendations"""
    try:
        total = sum(request.holdings.values())
        allocation = {k: (v/total)*100 for k, v in request.holdings.items()}
        
        recommendations = []
        
        # Check concentration
        for ticker, pct in allocation.items():
            if pct > 20:
                recommendations.append({
                    "action": "REDUCE",
                    "ticker": ticker,
                    "current_allocation": f"{pct:.1f}%",
                    "reason": "Over-concentrated position"
                })
            elif pct < 5:
                recommendations.append({
                    "action": "REVIEW",
                    "ticker": ticker,
                    "current_allocation": f"{pct:.1f}%",
                    "reason": "Position too small to have impact"
                })
        
        # Diversification check
        if len(request.holdings) < 5:
            recommendations.append({
                "action": "DIVERSIFY",
                "reason": f"Only {len(request.holdings)} holdings. Target 8-12 for proper diversification"
            })
        
        return {
            "status": "success",
            "current_allocation": allocation,
            "recommendations": recommendations,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==================== WATCHLIST MANAGEMENT ====================

WATCHLIST_FILE = Path("watchlists.json")

def load_watchlists() -> dict:
    """Load watchlists from JSON file"""
    if WATCHLIST_FILE.exists():
        try:
            with open(WATCHLIST_FILE, 'r') as f:
                return json.load(f)
        except Exception as e:
            logger.error(f"Error loading watchlists: {e}")
            return {}
    return {}

def save_watchlists(watchlists: dict) -> bool:
    """Save watchlists to JSON file"""
    try:
        with open(WATCHLIST_FILE, 'w') as f:
            json.dump(watchlists, f, indent=2)
        return True
    except Exception as e:
        logger.error(f"Error saving watchlists: {e}")
        return False

# Load watchlists at startup
watchlists = load_watchlists()
logger.info(f"Loaded {len(watchlists)} watchlists from file")

@app.post("/api/watchlist/create")
async def create_watchlist(request: WatchlistRequest):
    """Create a custom watchlist"""
    try:
        request.validate_watchlist()
        
        if request.name in watchlists:
            raise HTTPException(status_code=409, detail="Watchlist already exists")
        
        watchlists[request.name] = request.tickers
        save_watchlists(watchlists)
        
        logger.info(f"Created watchlist: {request.name}")
        
        return {
            "status": "success",
            "watchlist": request.name,
            "tickers": request.tickers,
            "message": "Watchlist created successfully"
        }
    except ValueError as e:
        logger.warning(f"Validation error: {e}")
        raise HTTPException(status_code=422, detail=str(e))
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating watchlist: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Internal server error")

@app.get("/api/watchlist/{name}")
async def get_watchlist(name: str):
    """Get watchlist with analysis"""
    try:
        if name not in watchlists:
            raise HTTPException(status_code=404, detail=f"Watchlist '{name}' not found")
        
        tickers = watchlists[name]
        logger.info(f"Fetching watchlist: {name}")
        
        analysis = []
        errors = []
        
        for ticker in tickers:
            try:
                data = get_stock_data(ticker)
                if data.get("error"):
                    errors.append({"ticker": ticker, "error": data["error"]})
                    continue
                
                patterns = detect_chart_patterns(ticker)
                if patterns.get("error"):
                    logger.warning(f"Pattern detection failed for {ticker}")
                
                analysis.append({
                    "ticker": ticker,
                    "price": data.get("current_price"),
                    "pattern": patterns.get("pattern", "N/A"),
                    "confidence": patterns.get("confidence", "N/A")
                })
            except Exception as e:
                logger.warning(f"Error analyzing {ticker} in watchlist: {e}")
                errors.append({"ticker": ticker, "error": str(e)})
                continue
        
        response = {
            "status": "success",
            "watchlist": name,
            "stocks": analysis,
            "timestamp": datetime.now().isoformat()
        }
        
        if errors:
            response["errors"] = errors[:5]
        
        return response
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching watchlist: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Internal server error")

@app.get("/api/watchlist")
async def list_watchlists():
    """List all watchlists"""
    try:
        logger.info(f"Listing all watchlists ({len(watchlists)} total)")
        
        return {
            "status": "success",
            "watchlists": [
                {
                    "name": name,
                    "ticker_count": len(tickers)
                }
                for name, tickers in watchlists.items()
            ],
            "count": len(watchlists),
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        logger.error(f"Error listing watchlists: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Internal server error")

# ==================== OPPORTUNITY FINDER ====================

@app.get("/api/opportunities/trending")
async def get_trending_stocks():
    """Find trending stocks with volume surges"""
    try:
        # Popular NSE stocks to scan
        nse_stocks = [
            "RELIANCE.NS", "HDFC.NS", "INFY.NS", "ITC.NS", "LT.NS",
            "MARUTI.NS", "WIPRO.NS", "TATASTEEL.NS", "ADANIPORTS.NS",
            "SBIN.NS", "ASIANPAINT.NS", "BAJAJFINSV.NS"
        ]
        
        trending = []
        for ticker in nse_stocks:
            try:
                data = get_stock_data(ticker)
                if data.get("volume_surge_pct", 0) > 50:  # 50%+ volume surge
                    trending.append({
                        "ticker": ticker,
                        "price": data.get("current_price"),
                        "volume_surge": f"{data.get('volume_surge_pct', 0):.1f}%"
                    })
            except:
                pass
        
        return {
            "status": "success",
            "trending_stocks": trending,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/opportunities/undervalued")
async def find_undervalued_stocks():
    """Find potentially undervalued stocks"""
    try:
        undervalued = []
        
        # Check stocks below 52-week support
        nse_stocks = ["RELIANCE.NS", "HDFC.NS", "INFY.NS", "ITC.NS"]
        
        for ticker in nse_stocks:
            try:
                data = get_stock_data(ticker)
                price = data.get("current_price", 0)
                low_52w = data.get("52_week_low", 0)
                
                # Stock within 5% of 52-week low
                if low_52w > 0 and (price - low_52w) / low_52w < 0.05:
                    undervalued.append({
                        "ticker": ticker,
                        "current_price": price,
                        "52_week_low": low_52w,
                        "potential_upside": f"{((data.get('52_week_high', price) - price) / price * 100):.1f}%"
                    })
            except:
                pass
        
        return {
            "status": "success",
            "undervalued_stocks": undervalued,
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==================== ERROR HANDLERS ====================

@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={"status": "error", "detail": exc.detail}
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
