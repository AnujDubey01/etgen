from crewai import Agent, Task, Crew, Process, LLM
from crewai.tools import tool
from dotenv import load_dotenv
import os
import yfinance as yf
import requests
import pandas as pd
from datetime import datetime, timedelta
import json
import logging

load_dotenv()

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Validate environment variables
api_key = os.getenv("OPENAI_API_KEY")
if not api_key or api_key.startswith("sk-"):
    logger.warning("OpenAI API Key not properly configured. Some features may not work.")

# Initialize LLM using CrewAI's native LLM wrapper
# Using gpt-4o for better compatibility and cost efficiency
try:
    llm = LLM(
        model="gpt-4o",
        api_key=api_key,
        temperature=0.3
    )
except Exception as e:
    logger.error(f"Failed to initialize LLM: {e}")
    # Fallback to gpt-3.5-turbo if gpt-4o fails
    llm = LLM(
        model="gpt-3.5-turbo",
        api_key=api_key,
        temperature=0.3
    )

# ==================== CUSTOM TOOLS ====================

@tool("Get Stock Data")
def get_stock_data(ticker: str) -> dict:
    """Fetch real-time stock data, technicals, and 52-week range"""
    try:
        stock = yf.Ticker(ticker)
        hist = stock.history(period="1y")
        
        if len(hist) < 50:
            return {"error": "Insufficient data"}
        
        current_price = stock.info.get('currentPrice', hist['Close'].iloc[-1])
        fifty_two_week_high = hist['Close'].max()
        fifty_two_week_low = hist['Close'].min()
        ma_50 = hist['Close'].tail(50).mean()
        ma_200 = hist['Close'].tail(200).mean()
        
        # Volume analysis
        current_volume = hist['Volume'].iloc[-1]
        avg_volume = hist['Volume'].tail(20).mean()
        volume_surge = ((current_volume - avg_volume) / avg_volume) * 100 if avg_volume > 0 else 0
        
        return {
            "ticker": ticker,
            "current_price": float(current_price),
            "52_week_high": float(fifty_two_week_high),
            "52_week_low": float(fifty_two_week_low),
            "ma_50": float(ma_50),
            "ma_200": float(ma_200),
            "volume_surge_pct": float(volume_surge),
            "market_cap": stock.info.get('marketCap', 'N/A'),
            "pe_ratio": stock.info.get('trailingPE', 'N/A'),
            "dividend_yield": stock.info.get('dividendYield', 'N/A'),
            "timestamp": datetime.now().isoformat()
        }
    except Exception as e:
        return {"error": str(e), "ticker": ticker}

@tool("Detect Chart Patterns")
def detect_chart_patterns(ticker: str) -> dict:
    """Detect technical patterns: breakouts, reversals, support/resistance"""
    try:
        stock = yf.Ticker(ticker)
        hist = stock.history(period="6mo")
        close = hist['Close']
        
        if len(close) < 20:
            return {"error": "Insufficient data"}
        
        # Breakout detection
        high_20 = close.rolling(window=20).max()
        low_20 = close.rolling(window=20).min()
        current = close.iloc[-1]
        
        breakout_signal = "BREAKOUT" if current > high_20.iloc[-1] else "BREAKDOWN"
        resistance = float(high_20.iloc[-1])
        support = float(low_20.iloc[-1])
        
        # Distance from resistance
        distance_from_resistance = ((resistance - current) / resistance) * 100
        
        # Moving average crossover
        ma_50 = close.tail(50).mean()
        ma_200 = close.tail(200).mean()
        golden_cross = "BULLISH" if ma_50 > ma_200 else "BEARISH"
        
        # RSI-like momentum (simplified)
        recent_gains = sum(1 for i in range(1, min(14, len(close))) if close.iloc[-i] > close.iloc[-i-1])
        momentum = (recent_gains / 14) * 100
        
        # Confidence calculation
        if abs(distance_from_resistance) < 2 and momentum > 60:
            confidence = "HIGH"
        elif abs(distance_from_resistance) < 5 and momentum > 50:
            confidence = "MEDIUM"
        else:
            confidence = "LOW"
        
        return {
            "ticker": ticker,
            "pattern": breakout_signal,
            "resistance": resistance,
            "support": support,
            "distance_from_resistance_pct": float(distance_from_resistance),
            "ma_crossover": golden_cross,
            "momentum": float(momentum),
            "confidence": confidence,
            "analysis_date": datetime.now().isoformat()
        }
    except Exception as e:
        return {"error": str(e), "ticker": ticker}

@tool("Get Market News & Sentiment")
def get_market_sentiment(ticker: str) -> dict:
    """Fetch latest news and sentiment for a stock"""
    try:
        api_key = os.getenv("NEWSAPI_KEY")
        
        if not api_key:
            # Fallback: return generic response if no API key
            return {
                "ticker": ticker,
                "sentiment": "NEUTRAL",
                "message": "News API not configured"
            }
        
        url = f"https://newsapi.org/v2/everything?q={ticker} stock OR {ticker} share&sortBy=publishedAt&language=en&pageSize=10"
        
        headers = {"X-Api-Key": api_key}
        response = requests.get(url, headers=headers, timeout=10)
        
        if response.status_code != 200:
            return {"error": f"API Error: {response.status_code}"}
        
        articles = response.json().get("articles", [])
        
        # Sentiment analysis
        sentiment_keywords = {
            "positive": ["surge", "rally", "gain", "soar", "jump", "bullish", "beat", "strong", "upgrade"],
            "negative": ["crash", "fall", "plunge", "drop", "decline", "bearish", "miss", "weak", "downgrade"]
        }
        
        sentiment_score = 0
        for article in articles:
            title_lower = article.get("title", "").lower()
            description_lower = article.get("description", "").lower() if article.get("description") else ""
            text = title_lower + " " + description_lower
            
            for keyword in sentiment_keywords.get("positive", []):
                sentiment_score += text.count(keyword)
            for keyword in sentiment_keywords.get("negative", []):
                sentiment_score -= text.count(keyword)
        
        sentiment = "POSITIVE" if sentiment_score > 0 else "NEGATIVE" if sentiment_score < 0 else "NEUTRAL"
        
        return {
            "ticker": ticker,
            "articles": len(articles),
            "sentiment": sentiment,
            "sentiment_score": sentiment_score,
            "top_news": [
                {
                    "title": a.get("title", "")[:100],
                    "source": a.get("source", {}).get("name", "Unknown"),
                    "published_at": a.get("publishedAt", "")
                } 
                for a in articles[:3]
            ],
            "analysis_date": datetime.now().isoformat()
        }
    except Exception as e:
        return {"error": str(e), "ticker": ticker}

@tool("Analyze Portfolio")
def analyze_portfolio(holdings: dict) -> dict:
    """Analyze portfolio composition, overlap, and risk"""
    try:
        tickers = list(holdings.keys())
        total_value = sum(holdings.values())
        
        if total_value <= 0:
            return {"error": "Invalid portfolio value"}
        
        allocation = {ticker: (value/total_value)*100 
                     for ticker, value in holdings.items()}
        
        # Check sector overlap
        sectors = {}
        for ticker in tickers:
            try:
                stock = yf.Ticker(ticker)
                sector = stock.info.get('sector', 'Unknown')
                sectors[sector] = sectors.get(sector, 0) + allocation[ticker]
            except:
                sectors['Unknown'] = sectors.get('Unknown', 0) + allocation[ticker]
        
        # Check concentration risk
        concentration_risk = max(allocation.values()) if allocation else 0
        
        # Diversification score (0-100)
        max_score = min(len(tickers) * 10, 100)
        diversification_score = (len(tickers) / 10) * 100 if len(tickers) > 0 else 0
        diversification_score = min(diversification_score, 100)
        
        return {
            "total_portfolio_value": float(total_value),
            "allocation": {k: float(v) for k, v in allocation.items()},
            "sector_concentration": {k: float(v) for k, v in sectors.items()},
            "concentration_risk_pct": float(concentration_risk),
            "diversification_score": float(diversification_score),
            "num_holdings": len(tickers),
            "recommendations": generate_portfolio_recommendations(sectors, allocation),
            "analysis_date": datetime.now().isoformat()
        }
    except Exception as e:
        return {"error": str(e)}

def generate_portfolio_recommendations(sectors: dict, allocation: dict) -> list:
    """Generate diversification recommendations"""
    recommendations = []
    
    # Check concentration
    for sector, pct in sectors.items():
        if pct > 40:
            recommendations.append(f"⚠️ Reduce {sector} allocation (currently {pct:.1f}%). Target max 25-30%")
    
    # Check under-allocation
    if len(sectors) < 5:
        recommendations.append(f"📊 Diversify into 5+ sectors for better risk management. Currently: {len(sectors)}")
    
    # Check individual stock concentration
    for ticker, pct in allocation.items():
        if pct > 20:
            recommendations.append(f"🎯 Review {ticker} position ({pct:.1f}%). Single stock > 20% increases risk")
    
    if not recommendations:
        recommendations.append("✅ Portfolio is well-diversified. Continue monitoring quarterly.")
    
    return recommendations

@tool("Get Historical Returns")
def get_historical_returns(ticker: str, period: str = "1y") -> dict:
    """Calculate historical returns for a stock"""
    try:
        stock = yf.Ticker(ticker)
        hist = stock.history(period=period)
        
        if len(hist) < 2:
            return {"error": "Insufficient data"}
        
        start_price = hist['Close'].iloc[0]
        end_price = hist['Close'].iloc[-1]
        total_return = ((end_price - start_price) / start_price) * 100
        
        # Volatility (standard deviation of daily returns)
        daily_returns = hist['Close'].pct_change()
        volatility = daily_returns.std() * (252 ** 0.5) * 100  # Annualized
        
        # Sharpe ratio (assuming 6% risk-free rate)
        excess_returns = daily_returns - (0.06 / 252)
        sharpe_ratio = (excess_returns.mean() / excess_returns.std()) * (252 ** 0.5) if excess_returns.std() > 0 else 0
        
        return {
            "ticker": ticker,
            "period": period,
            "total_return_pct": float(total_return),
            "volatility_pct": float(volatility),
            "sharpe_ratio": float(sharpe_ratio),
            "start_price": float(start_price),
            "end_price": float(end_price),
            "analysis_date": datetime.now().isoformat()
        }
    except Exception as e:
        return {"error": str(e), "ticker": ticker}

# ==================== DEFINE AGENTS ====================

chart_pattern_agent = Agent(
    role="Technical Analysis Specialist",
    goal="Detect chart patterns, breakouts, support/resistance levels with high accuracy",
    backstory="Expert technical analyst with 15+ years experience in NSE/BSE. "
              "Specializes in identifying high-probability breakouts and reversals. "
              "Known for precise pattern recognition and timing accuracy.",
    tools=[detect_chart_patterns, get_stock_data, get_historical_returns],
    llm=llm,
    verbose=True,
    max_iter=3
)

fundamental_analyzer = Agent(
    role="Fundamental Research Analyst",
    goal="Analyze fundamentals, earnings, valuations to identify undervalued opportunities",
    backstory="CFA charterholder with expertise in financial statement analysis. "
              "Finds undervalued stocks by analyzing P/E, PEG, dividend yield, and growth rates. "
              "Deep understanding of Indian market dynamics.",
    tools=[get_stock_data, get_market_sentiment, get_historical_returns],
    llm=llm,
    verbose=True,
    max_iter=3
)

market_sentiment_agent = Agent(
    role="Market Sentiment & News Analyst",
    goal="Track market sentiment, news catalysts, and FII/DII flows",
    backstory="Veteran financial journalist with real-time market insights. "
              "Identifies sentiment shifts before they become mainstream. "
              "Expert in reading market psychology and news impact.",
    tools=[get_market_sentiment, get_stock_data],
    llm=llm,
    verbose=True,
    max_iter=3
)

portfolio_optimizer = Agent(
    role="Portfolio Manager & Optimizer",
    goal="Build institutional-quality portfolios with optimal risk-adjusted returns",
    backstory="Portfolio optimization expert with experience managing ₹100+ crore AUM. "
              "Specializes in sector rotation, risk management, and rebalancing strategies. "
              "Helps retail investors build professional-grade portfolios.",
    tools=[analyze_portfolio, get_stock_data, get_historical_returns],
    llm=llm,
    verbose=True,
    max_iter=3
)

opportunity_scout = Agent(
    role="Opportunity Scout & Deal Finder",
    goal="Identify emerging opportunities before they become widely known",
    backstory="Contrarian investor who finds undervalued opportunities through deep analysis. "
              "Monitors breakouts, sector rotations, and emerging trends. "
              "Expert at identifying inflection points.",
    tools=[get_stock_data, detect_chart_patterns, get_market_sentiment],
    llm=llm,
    verbose=True,
    max_iter=3
)

# ==================== DEFINE TASKS ====================

def create_stock_analysis_crew(ticker: str) -> dict:
    """Analyze a single stock using multi-agent system"""
    
    task1 = Task(
        description=f"Analyze technical patterns and price action for {ticker}. "
                   f"Look for breakouts, moving average crossovers, support/resistance levels. "
                   f"Identify recent trend strength and potential entry/exit points.",
        agent=chart_pattern_agent,
        expected_output="Detailed technical analysis with pattern identification, "
                       "confidence level, support/resistance prices, and actionable trade signals"
    )
    
    task2 = Task(
        description=f"Analyze market sentiment and recent news for {ticker}. "
                   f"Identify positive/negative catalysts, institutional moves, and sentiment shifts. "
                   f"Evaluate impact on stock price and future direction.",
        agent=market_sentiment_agent,
        expected_output="Sentiment analysis with article count, sentiment direction, "
                       "key catalysts, and potential price impact"
    )
    
    task3 = Task(
        description=f"Synthesize technical and sentiment analysis for {ticker}. "
                   f"Provide final investment thesis with risk/reward analysis. "
                   f"Include specific price targets and risk factors.",
        agent=fundamental_analyzer,
        expected_output="Final investment recommendation (BUY/HOLD/SELL) with "
                       "price targets, risk assessment, and investment thesis"
    )
    
    crew = Crew(
        agents=[chart_pattern_agent, market_sentiment_agent, fundamental_analyzer],
        tasks=[task1, task2, task3],
        process=Process.sequential,
        verbose=True
    )
    
    try:
        result = crew.kickoff()
        return {"status": "success", "analysis": str(result)}
    except Exception as e:
        return {"status": "error", "message": str(e)}


def create_portfolio_analysis_crew(holdings: dict) -> dict:
    """Analyze user's portfolio using multi-agent system"""
    
    task1 = Task(
        description=f"Analyze the user's portfolio holdings: {holdings}. "
                   f"Identify overlaps, sector concentration, diversification gaps, and risk factors.",
        agent=portfolio_optimizer,
        expected_output="Portfolio composition analysis with allocation percentages, "
                       "sector breakdown, risk metrics, and concentration alerts"
    )
    
    task2 = Task(
        description=f"For each major holding in the portfolio, run technical analysis. "
                   f"Identify which positions should be added to, reduced, or exited. "
                   f"Look for rebalancing opportunities based on current price action.",
        agent=chart_pattern_agent,
        expected_output="Individual stock analysis with rebalancing signals "
                       "for each position"
    )
    
    task3 = Task(
        description="Synthesize portfolio analysis and technical signals. "
                   "Create a comprehensive rebalancing plan with specific actions, "
                   "target allocations, and tax-efficient execution strategy.",
        agent=portfolio_optimizer,
        expected_output="Detailed rebalancing roadmap with step-by-step actions, "
                       "risk management strategy, and expected outcomes"
    )
    
    crew = Crew(
        agents=[portfolio_optimizer, chart_pattern_agent, fundamental_analyzer],
        tasks=[task1, task2, task3],
        process=Process.sequential,
        verbose=True
    )
    
    try:
        result = crew.kickoff()
        return {"status": "success", "rebalancing_plan": str(result)}
    except Exception as e:
        return {"status": "error", "message": str(e)}


def create_opportunity_finder_crew(tickers: list) -> dict:
    """Find trading opportunities across multiple stocks"""
    
    task1 = Task(
        description=f"Scan these tickers for breakout opportunities: {tickers}. "
                   f"Identify stocks breaking above 20-day highs with volume surge. "
                   f"Rank by probability and risk/reward ratio.",
        agent=opportunity_scout,
        expected_output="List of breakout opportunities ranked by confidence, "
                       "with entry prices, stop losses, and profit targets"
    )
    
    task2 = Task(
        description=f"For each breakout opportunity, analyze recent news and sentiment. "
                   f"Identify catalysts driving the move and assess sustainability.",
        agent=market_sentiment_agent,
        expected_output="Sentiment-based validation of technical breakouts with "
                       "fundamental reasons for moves"
    )
    
    task3 = Task(
        description="Create a prioritized watchlist of best opportunities for the next 3 months. "
                   "Include risk-reward analysis and diversification recommendations.",
        agent=opportunity_scout,
        expected_output="Top 5-10 trading opportunities with clear entry/exit strategies"
    )
    
    crew = Crew(
        agents=[opportunity_scout, market_sentiment_agent, chart_pattern_agent],
        tasks=[task1, task2, task3],
        process=Process.sequential,
        verbose=True
    )
    
    try:
        result = crew.kickoff()
        return {"status": "success", "opportunities": str(result)}
    except Exception as e:
        return {"status": "error", "message": str(e)}


def create_risk_assessment_crew(ticker: str) -> dict:
    """Comprehensive risk assessment for a stock"""
    
    task1 = Task(
        description=f"Analyze technical risk factors for {ticker}. "
                   f"Calculate volatility, maximum drawdown, and support levels. "
                   f"Identify stop-loss levels and risk zones.",
        agent=chart_pattern_agent,
        expected_output="Technical risk analysis with volatility metrics, "
                       "support levels, and recommended stop-loss placement"
    )
    
    task2 = Task(
        description=f"Analyze fundamental and business risks for {ticker}. "
                   f"Evaluate P/E ratio, debt levels, market position, and competition.",
        agent=fundamental_analyzer,
        expected_output="Fundamental risk assessment with valuation metrics "
                       "and business risk factors"
    )
    
    task3 = Task(
        description=f"Create a risk score (0-100) for {ticker} considering technical, "
                   f"fundamental, and sentiment factors. Recommend position sizing.",
        agent=portfolio_optimizer,
        expected_output="Overall risk score with position sizing recommendations "
                       "and portfolio allocation limits"
    )
    
    crew = Crew(
        agents=[chart_pattern_agent, fundamental_analyzer, portfolio_optimizer],
        tasks=[task1, task2, task3],
        process=Process.sequential,
        verbose=True
    )
    
    try:
        result = crew.kickoff()
        return {"status": "success", "risk_assessment": str(result)}
    except Exception as e:
        return {"status": "error", "message": str(e)}