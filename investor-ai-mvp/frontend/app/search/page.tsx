'use client'

import { useState } from 'react'
import { Search as SearchIcon, Loader, Star, Share2 } from 'lucide-react'
import axios from 'axios'
import StockAnalysisPanel from '@/components/StockAnalysisPanel'
import toast, { Toaster } from 'react-hot-toast'

const API_BASE = 'http://localhost:8000/api'

const popularStocks = [
  { ticker: 'RELIANCE.NS',   name: 'Reliance Industries' },
  { ticker: 'HDFC.NS',       name: 'HDFC Bank'           },
  { ticker: 'INFY.NS',       name: 'Infosys'             },
  { ticker: 'ITC.NS',        name: 'ITC Limited'         },
  { ticker: 'LT.NS',         name: 'Larsen & Toubro'     },
  { ticker: 'ASIANPAINT.NS', name: 'Asian Paints'        },
  { ticker: 'MARUTI.NS',     name: 'Maruti Suzuki'       },
  { ticker: 'WIPRO.NS',      name: 'Wipro'               },
]

interface NewsArticle { title: string; source: string }

interface StockData {
  data?: {
    current_price?: number
    '52_week_high'?: number
    '52_week_low'?: number
    volume_surge_pct?: number
  }
  patterns?: {
    pattern?: string
    confidence?: string
    support?: number
    resistance?: number
    ma_crossover?: string
  }
  sentiment?: {
    sentiment?: string
    sentiment_score?: number
    articles?: number
    top_news?: NewsArticle[]
  }
}

const confidenceClass = (c?: string) => {
  if (c === 'HIGH')   return 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
  if (c === 'MEDIUM') return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300'
  return 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
}

const sentimentClass = (s?: string) => {
  if (s === 'POSITIVE') return 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
  if (s === 'NEGATIVE') return 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
  return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
}

export default function SearchPage() {
  const [search, setSearch]               = useState('')
  const [selectedStock, setSelectedStock] = useState<string | null>(null)
  const [stockData, setStockData]         = useState<StockData | null>(null)
  const [analysis, setAnalysis]           = useState<any>(null)
  const [loading, setLoading]             = useState(false)
  const [watchlist, setWatchlist]         = useState<string[]>([])
  const [backendStatus, setBackendStatus] = useState<'connecting' | 'connected' | 'error'>('connecting')

  // Check backend connection on mount
  React.useEffect(() => {
    const checkBackendHealth = async () => {
      try {
        const response = await axios.get(`${API_BASE}/../health`, { timeout: 5000 })
        if (response.status === 200) {
          setBackendStatus('connected')
          toast.success('✅ Backend connected')
        }
      } catch (error) {
        setBackendStatus('error')
        toast.error('⚠️ Backend server is not running on http://localhost:8000')
      }
    }
    checkBackendHealth()
  }, [])

  const handleSearch = async (ticker: string) => {
    if (backendStatus !== 'connected') {
      toast.error('Backend server is not available')
      return
    }

    setSelectedStock(ticker)
    setAnalysis(null)
    setStockData(null)
    setLoading(true)
    
    try {
      const res = await axios.get(`${API_BASE}/stock/${ticker}/quick`, { timeout: 10000 })
      if (res.data.status === 'success') {
        setStockData(res.data)
        toast.success(`✅ Loaded ${ticker}`)
      } else {
        toast.error(`❌ Failed to load ${ticker}`)
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || error.message || 'Network error'
      toast.error(`Failed to load stock data: ${errorMsg}`)
      console.error('Stock search error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFullAnalysis = async () => {
    if (!selectedStock) {
      toast.error('Please select a stock first')
      return
    }

    if (backendStatus !== 'connected') {
      toast.error('Backend server is not available')
      return
    }

    setLoading(true)
    try {
      const res = await axios.post(`${API_BASE}/analyze/stock`, { ticker: selectedStock }, { timeout: 60000 })
      if (res.data.status === 'success') {
        setAnalysis(res.data)
        toast.success('✅ Analysis completed')
      } else {
        toast.error(`❌ Analysis failed`)
      }
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || error.message || 'Analysis timeout'
      toast.error(`Analysis failed: ${errorMsg}`)
      console.error('Analysis error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToWatchlist = () => {
    if (selectedStock && !watchlist.includes(selectedStock)) {
      setWatchlist(prev => [...prev, selectedStock!])
      toast.success(`✅ Added ${selectedStock} to watchlist`)
    } else if (watchlist.includes(selectedStock!)) {
      toast.error('Already in watchlist')
    }
  }

  const filtered = search.length > 0
    ? popularStocks.filter(s =>
        s.ticker.includes(search) || s.name.toUpperCase().includes(search)
      )
    : popularStocks

  return (
    <div className="p-6 bg-gray-50 dark:bg-slate-950 min-h-screen">
      <Toaster position="top-right" />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Stock Search & Analysis</h1>
        <p className="text-gray-600 dark:text-gray-400">Search any NSE/BSE stock for comprehensive AI-powered analysis</p>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800 mb-8">
        <div className="relative">
          <SearchIcon className="absolute left-4 top-3.5 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search ticker or company name (e.g., RELIANCE, HDFC Bank)"
            value={search}
            onChange={e => setSearch(e.target.value.toUpperCase())}
            onKeyDown={e => {
              if (e.key === 'Enter' && search)
                handleSearch(search.includes('.') ? search : `${search}.NS`)
            }}
            className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="mt-4">
          <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Popular Stocks</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {filtered.map(stock => (
              <button
                key={stock.ticker}
                onClick={() => handleSearch(stock.ticker)}
                className={`p-3 rounded-lg border text-left transition-all ${
                  selectedStock === stock.ticker
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900'
                    : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                }`}
              >
                <p className="font-semibold text-gray-900 dark:text-white text-sm">{stock.ticker.split('.')[0]}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{stock.name}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader size={32} className="animate-spin text-blue-600" />
          <span className="ml-3 text-gray-600 dark:text-gray-400">Loading stock data...</span>
        </div>
      )}

      {/* Results */}
      {!loading && selectedStock && stockData && (
        <div className="space-y-6">
          {/* Stock Header */}
          <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{selectedStock}</h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                  {popularStocks.find(s => s.ticker === selectedStock)?.name ?? selectedStock}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleAddToWatchlist}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all text-sm ${
                    watchlist.includes(selectedStock)
                      ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  <Star size={16} fill={watchlist.includes(selectedStock) ? 'currentColor' : 'none'} />
                  {watchlist.includes(selectedStock) ? 'Saved' : 'Watchlist'}
                </button>
                <button
                  onClick={() => navigator.clipboard.writeText(selectedStock).then(() => toast.success('Copied!'))}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all text-sm"
                >
                  <Share2 size={16} />
                  Share
                </button>
              </div>
            </div>

            {stockData.data && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Current Price', value: `₹${stockData.data.current_price?.toFixed(2) ?? '—'}`,        green: false },
                  { label: '52W High',      value: `₹${stockData.data['52_week_high']?.toFixed(2) ?? '—'}`,      green: false },
                  { label: '52W Low',       value: `₹${stockData.data['52_week_low']?.toFixed(2) ?? '—'}`,       green: false },
                  { label: 'Volume Surge',  value: `${stockData.data.volume_surge_pct?.toFixed(1) ?? '—'}%`,     green: true  },
                ].map(({ label, value, green }) => (
                  <div key={label} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <p className="text-gray-600 dark:text-gray-400 text-xs mb-1">{label}</p>
                    <p className={`text-xl font-bold ${green ? 'text-green-600' : 'text-gray-900 dark:text-white'}`}>{value}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Technical + Sentiment */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Technical Analysis</h3>

              {stockData.patterns && (
                <div className="space-y-3">
                  {[
                    { label: 'Pattern',          value: stockData.patterns.pattern },
                    { label: 'Support Level',    value: `₹${stockData.patterns.support?.toFixed(2)}` },
                    { label: 'Resistance Level', value: `₹${stockData.patterns.resistance?.toFixed(2)}` },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <span className="text-gray-700 dark:text-gray-300 text-sm">{label}</span>
                      <span className="font-semibold text-gray-900 dark:text-white text-sm">{value}</span>
                    </div>
                  ))}

                  <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <span className="text-gray-700 dark:text-gray-300 text-sm">Confidence</span>
                    <span className={`font-semibold px-3 py-1 rounded text-sm ${confidenceClass(stockData.patterns.confidence)}`}>
                      {stockData.patterns.confidence}
                    </span>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <span className="text-gray-700 dark:text-gray-300 text-sm">MA Crossover (50/200)</span>
                    <span className={`font-semibold px-3 py-1 rounded text-sm ${
                      stockData.patterns.ma_crossover === 'BULLISH'
                        ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
                        : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                    }`}>
                      {stockData.patterns.ma_crossover}
                    </span>
                  </div>
                </div>
              )}

              <button
                onClick={handleFullAnalysis}
                disabled={loading}
                className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 font-semibold transition-all"
              >
                {loading ? <Loader size={18} className="animate-spin" /> : '🤖'}
                {loading ? 'Analyzing with AI...' : 'Run Full AI Analysis'}
              </button>
            </div>

            {/* Sentiment */}
            <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Market Sentiment</h3>

              {stockData.sentiment && (
                <div className="space-y-4">
                  <div className={`p-4 rounded-lg text-center font-semibold ${sentimentClass(stockData.sentiment.sentiment)}`}>
                    {stockData.sentiment.sentiment}
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Score</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{stockData.sentiment.sentiment_score}</span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Articles Scanned</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{stockData.sentiment.articles}</span>
                  </div>

                  {(stockData.sentiment.top_news ?? []).length > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Recent News</p>
                      <div className="space-y-2">
                        {stockData.sentiment.top_news!.map((article, i) => (
                          <div key={i} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <p className="text-xs text-gray-700 dark:text-gray-300 line-clamp-2">{article.title}</p>
                            <p className="text-xs text-blue-500 mt-1">{article.source}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Full AI Analysis Result */}
          {analysis && <StockAnalysisPanel analysis={analysis} ticker={selectedStock} />}
        </div>
      )}
    </div>
  )
}
