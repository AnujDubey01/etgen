'use client'

import { useState } from 'react'
import { Search as SearchIcon, TrendingUp, TrendingDown, Loader, Star, Share2, AlertCircle } from 'lucide-react'
import axios from 'axios'
import StockAnalysisPanel from '@/components/StockAnalysisPanel'
import TechnicalChart from '@/components/TechnicalChart'
import toast, { Toaster } from 'react-hot-toast'

const API_BASE = 'http://localhost:8000/api'

// ==================== TYPE DEFINITIONS ====================

interface StockDataResponse {
  ticker: string
  current_price: number
  '52_week_high': number
  '52_week_low': number
  ma_50: number
  ma_200: number
  volume_surge_pct: number
  market_cap: string | number
  pe_ratio: string | number
  dividend_yield: string | number
  timestamp: string
}

interface PatternData {
  ticker: string
  pattern: string
  resistance: number
  support: number
  distance_from_resistance_pct: number
  ma_crossover: string
  momentum: number
  confidence: string
  analysis_date: string
}

interface SentimentData {
  ticker: string
  articles: number
  sentiment: string
  sentiment_score: number
  top_news: Array<{
    title: string
    source: string
    published_at: string
  }>
  analysis_date: string
}

interface QuickAnalysisResponse {
  status: string
  ticker: string
  data: StockDataResponse
  patterns: PatternData
  sentiment: SentimentData
  timestamp: string
}

interface AnalysisResponse {
  status: string
  ticker: string
  analysis: {
    status: string
    analysis: string
  }
  timestamp: string
}

// ==================== COMPONENT ====================

export default function SearchPage() {
  const [search, setSearch] = useState<string>('')
  const [selectedStock, setSelectedStock] = useState<string | null>(null)
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [stockData, setStockData] = useState<QuickAnalysisResponse | null>(null)
  const [watchlist, setWatchlist] = useState<string[]>([])

  const popularStocks = [
    { ticker: 'RELIANCE.NS', name: 'Reliance Industries', price: '2,850' },
    { ticker: 'HDFC.NS', name: 'HDFC Bank', price: '1,625' },
    { ticker: 'INFY.NS', name: 'Infosys', price: '1,789' },
    { ticker: 'ITC.NS', name: 'ITC Limited', price: '468' },
    { ticker: 'LT.NS', name: 'Larsen & Toubro', price: '3,450' },
    { ticker: 'ASIANPAINT.NS', name: 'Asian Paints', price: '3,125' },
    { ticker: 'MARUTI.NS', name: 'Maruti Suzuki', price: '9,850' },
    { ticker: 'WIPRO.NS', name: 'Wipro', price: '582' },
  ]

  const handleSearch = async (ticker: string): Promise<void> => {
    setSelectedStock(ticker)
    setLoading(true)
    try {
      const response = await axios.get<QuickAnalysisResponse>(`${API_BASE}/stock/${ticker}/quick`)
      setStockData(response.data)
      setAnalysis(null)
      toast.success(`Loaded ${ticker}`)
    } catch (error) {
      console.error('Error fetching stock data:', error)
      toast.error('Failed to load stock data')
    }
    setLoading(false)
  }

  const handleFullAnalysis = async (): Promise<void> => {
    if (!selectedStock) {
      toast.error('Please select a stock first')
      return
    }
    
    setLoading(true)
    try {
      const response = await axios.post<AnalysisResponse>(`${API_BASE}/analyze/stock`, {
        ticker: selectedStock
      })
      setAnalysis(response.data)
      toast.success('Full analysis completed')
    } catch (error) {
      console.error('Error analyzing stock:', error)
      toast.error('Analysis failed')
    }
    setLoading(false)
  }

  const handleAddToWatchlist = (): void => {
    if (selectedStock && !watchlist.includes(selectedStock)) {
      setWatchlist([...watchlist, selectedStock])
      toast.success(`Added ${selectedStock} to watchlist`)
    }
  }

  const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value.toUpperCase()
    setSearch(value)
    
    // Auto-suggest
    if (value.length > 0) {
      const filtered = popularStocks.filter(s => 
        s.ticker.includes(value) || s.name.toUpperCase().includes(value)
      )
    }
  }

  return (
    <div className="p-6 bg-gray-50 dark:bg-slate-950 min-h-screen">
      <Toaster position="top-right" />
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Stock Search & Analysis</h1>
        <p className="text-gray-600 dark:text-gray-400">Search any NSE/BSE stock for comprehensive AI-powered analysis</p>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800 mb-8">
        <div className="relative">
          <SearchIcon className="absolute left-4 top-3 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search ticker or company name (e.g., RELIANCE, HDFC Bank)"
            value={search}
            onChange={handleSearchInput}
            className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Quick Select */}
        <div className="mt-4">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Popular Stocks</p>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-3">
            {popularStocks.map(stock => (
              <button
                key={stock.ticker}
                onClick={() => handleSearch(stock.ticker)}
                className={`p-3 rounded-lg border transition-all ${
                  selectedStock === stock.ticker
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900'
                    : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                }`}
              >
                <p className="font-semibold text-gray-900 dark:text-white text-sm">{stock.ticker.split('.')[0]}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{stock.name.split(' ')[0]}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stock Analysis Section */}
      {selectedStock && stockData && (
        <div className="space-y-6">
          {/* Stock Header */}
          <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{selectedStock}</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                  {popularStocks.find(s => s.ticker === selectedStock)?.name}
                </p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={handleAddToWatchlist}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
                >
                  <Star size={18} />
                  Watchlist
                </button>
                <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all">
                  <Share2 size={18} />
                  Share
                </button>
              </div>
            </div>

            {/* Price & Metrics */}
            {stockData.data && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Current Price</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    ₹{stockData.data.current_price?.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">52W High</p>
                  <p className="text-xl font-semibold text-gray-900 dark:text-white">
                    ₹{stockData.data['52_week_high']?.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">52W Low</p>
                  <p className="text-xl font-semibold text-gray-900 dark:text-white">
                    ₹{stockData.data['52_week_low']?.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Volume Surge</p>
                  <p className="text-xl font-semibold text-green-600">
                    {stockData.data.volume_surge_pct?.toFixed(1)}%
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Technical & Sentiment Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Technical Analysis Charts */}
            <div className="lg:col-span-2">
              <TechnicalChart 
                ticker={selectedStock} 
                data={stockData.patterns}
              />
              
              <button 
                onClick={handleFullAnalysis}
                disabled={loading}
                className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 font-semibold transition-all"
              >
                {loading ? <Loader size={18} className="animate-spin" /> : '🤖'}
                {loading ? 'Analyzing with AI...' : 'Run Full AI Analysis'}
              </button>
            </div>

            {/* Sentiment Analysis */}
            <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Market Sentiment</h3>
              
              {stockData.sentiment && (
                <div className="space-y-4">
                  <div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">Overall Sentiment</p>
                    <div className={`p-4 rounded-lg text-center font-semibold ${
                      stockData.sentiment.sentiment === 'POSITIVE' ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300' :
                      stockData.sentiment.sentiment === 'NEGATIVE' ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300' :
                      'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                    }`}>
                      {stockData.sentiment.sentiment}
                    </div>
                  </div>

                                    <div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">Recent News</p>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {stockData.sentiment?.top_news && stockData.sentiment.top_news.length > 0 ? (
                        stockData.sentiment.top_news.map((news, idx) => (
                          <div key={idx} className="p-2 bg-gray-50 dark:bg-gray-800 rounded text-sm border-l-2 border-blue-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all cursor-pointer">
                            <p className="font-medium text-gray-900 dark:text-white line-clamp-2">{news.title}</p>
                            <p className="text-xs text-gray-500 mt-1">{news.source}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-500 text-sm">No recent news available</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">Articles Found</p>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{stockData.sentiment?.articles || 0}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* AI Analysis Results */}
          {analysis && (
            <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">🤖 AI Analysis Report</h3>
              <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap text-sm">
                  {typeof analysis.analysis === 'string' 
                    ? analysis.analysis.substring(0, 2000) + '...'
                    : JSON.stringify(analysis.analysis, null, 2).substring(0, 2000) + '...'
                  }
                </p>
              </div>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-12">
              <div className="text-center">
                <Loader className="animate-spin mx-auto mb-4" size={40} />
                <p className="text-gray-600 dark:text-gray-400">Analyzing with AI agents...</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!selectedStock && (
        <div className="text-center py-20">
          <SearchIcon size={64} className="mx-auto text-gray-300 dark:text-gray-700 mb-4" />
          <p className="text-gray-500 dark:text-gray-400 text-lg">Select a stock to start analysis</p>
        </div>
      )}
    </div>
  )
}

