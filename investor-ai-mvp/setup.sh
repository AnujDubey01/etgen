#!/bin/bash
# Quick setup script for macOS/Linux users
# This script sets up both backend and frontend

echo ""
echo "========================================"
echo "AI for Indian Investor - Quick Setup"
echo "========================================"
echo ""

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 not found. Please install Python 3.9+"
    echo "   Download from: https://www.python.org/"
    exit 1
fi

echo "✅ Python found"
echo ""

# Check Node
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Please install Node 18+"
    echo "   Download from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js found"
echo ""

# Setup Backend
echo "📦 Installing backend dependencies..."
cd backend

if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate

echo "Installing Python packages..."
pip install -r requirements.txt -q

if [ ! -f ".env" ]; then
    echo ""
    echo "⚠️  !IMPORTANT! Environment setup required:"
    echo ""
    echo "1. Open backend/.env"
    echo "2. Replace 'sk-your-openai-key-here' with your OpenAI API key"
    echo "3. Replace other API keys if you have them (optional)"
    echo ""
    echo "Get free API keys from:"
    echo "  - OpenAI: https://platform.openai.com/account/api-keys"
    echo "  - Finnhub: https://finnhub.io/"
    echo "  - NewsAPI: https://newsapi.org/"
    echo ""
    echo "Press Enter once you've updated .env..."
    read
fi

echo ""
echo "✅ Backend setup complete!"
echo ""
echo "🚀 Starting backend server..."
echo "   Backend will run on: http://localhost:8000"
echo "   API docs: http://localhost:8000/docs"
echo ""
echo "Keep this window open!"
echo ""

# Start Python server
python main.py
