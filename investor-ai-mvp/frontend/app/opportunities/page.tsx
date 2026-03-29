'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, RefreshCw, Loader } from 'lucide-react'
import axios from 'axios'
import toast, { Toaster } from 'react-hot-toast'
import StockCard from '@/components/StockCard'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000/api'

interface UndervaluedStock {
  ticker: string
  current_price: number
  '52_week_low': number
  potential_upside: string
}

export default function OpportunitiesPage() {
  const [trending, setTrending]         = useState<any[]>([])
  const [undervalued, setUndervalued]   = useState<UndervaluedStock[]>([])
  const [loading, setLoading]           = useState(false)

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [trendRes, underRes] = await Promise.all([
        axios.get(`${API_BASE}/opportunities/trending`),
        axios.get(`${API_BASE}/opportunities/undervalued`),
      ])
      setTrending(trendRes.data.trending_stocks || [])
      setUndervalued(underRes.data.undervalued_stocks || [])
      toast.success('Opportunities refreshed')
    } catch {
      toast.error('Failed to load opportunities')
    }
    setLoading(false)
  }

  return (
    <div className="p-6 bg-gray-50 dark:bg-slate-950 min-h-screen">
      <Toaster position="top-right" />

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Opportunities</h1>
          <p className="text-gray-600 dark:text-gray-400">Trending and undervalued NSE stocks</p>
        </div>
        <button
          onClick={fetchAll}
          disabled={loading}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? <Loader size={16} className="animate-spin" /> : <RefreshCw size={16} />}
          Refresh
        </button>
      </div>

      {/* Trending */}
      <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">🔥 Trending — Volume Surges</h2>
        {loading ? (
          <div className="flex items-center gap-2 text-gray-500"><Loader size={18} className="animate-spin" /> Loading...</div>
        ) : trending.length === 0 ? (
          <p className="text-gray-500 text-sm">No trending stocks found. Try refreshing.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {trending.map(stock => <StockCard key={stock.ticker} stock={stock} />)}
          </div>
        )}
      </div>

      {/* Undervalued */}
      <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">💎 Near 52-Week Lows</h2>
        {loading ? (
          <div className="flex items-center gap-2 text-gray-500"><Loader size={18} className="animate-spin" /> Loading...</div>
        ) : undervalued.length === 0 ? (
          <p className="text-gray-500 text-sm">No undervalued stocks found currently.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <tr>
                  {['Ticker', 'Current Price', '52W Low', 'Potential Upside'].map(h => (
                    <th key={h} className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {undervalued.map(s => (
                  <tr key={s.ticker} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-all">
                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">{s.ticker.split('.')[0]}</td>
                    <td className="px-6 py-4 text-gray-700 dark:text-gray-300">₹{s.current_price?.toFixed(2)}</td>
                    <td className="px-6 py-4 text-gray-700 dark:text-gray-300">₹{s['52_week_low']?.toFixed(2)}</td>
                    <td className="px-6 py-4 text-green-600 font-semibold">{s.potential_upside}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
