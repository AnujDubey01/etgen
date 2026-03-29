'use client'

import { useState } from 'react'
import { Upload, Plus, Trash2, Download, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react'
import axios from 'axios'
import toast, { Toaster } from 'react-hot-toast'

const API_BASE = 'http://localhost:8000/api'

interface Holding {
  ticker: string
  quantity: number
  buyPrice: number
  currentPrice: number
}

export default function PortfolioPage() {
  const [holdings, setHoldings] = useState<Holding[]>([
    { ticker: 'RELIANCE.NS', quantity: 10, buyPrice: 2600, currentPrice: 2850 },
    { ticker: 'HDFC.NS', quantity: 20, buyPrice: 1500, currentPrice: 1625 },
    { ticker: 'INFY.NS', quantity: 15, buyPrice: 1600, currentPrice: 1789 },
  ])

  const [newHolding, setNewHolding] = useState({ ticker: '', quantity: 0, buyPrice: 0 })
  const [loading, setLoading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [recommendations, setRecommendations] = useState<any>(null)

  // Calculate totals
  const totalValue = holdings.reduce((sum, h) => sum + (h.quantity * h.currentPrice), 0)
  const totalCost = holdings.reduce((sum, h) => sum + (h.quantity * h.buyPrice), 0)
  const totalReturn = totalValue - totalCost
  const returnPercentage = totalCost > 0 ? ((totalReturn / totalCost) * 100).toFixed(2) : '0.00'

  const handleAddHolding = () => {
    if (!newHolding.ticker || newHolding.quantity <= 0 || newHolding.buyPrice <= 0) {
      toast.error('Please fill all fields')
      return
    }

    setHoldings([...holdings, {
      ...newHolding,
      currentPrice: newHolding.buyPrice
    }])
    setNewHolding({ ticker: '', quantity: 0, buyPrice: 0 })
    toast.success('Holding added')
  }

  const handleRemoveHolding = (ticker: string) => {
    setHoldings(holdings.filter(h => h.ticker !== ticker))
    toast.success('Holding removed')
  }

  const handleAnalyzePortfolio = async () => {
    if (holdings.length === 0) {
      toast.error('Add holdings to analyze')
      return
    }

    setAnalyzing(true)
    try {
      const holdingsDict = holdings.reduce((acc, h) => {
        acc[h.ticker] = h.quantity * h.currentPrice
        return acc
      }, {} as Record<string, number>)

      const response = await axios.post(`${API_BASE}/portfolio/analyze`, {
        holdings: holdingsDict
      })

      setRecommendations(response.data)
      toast.success('Portfolio analysis complete')
    } catch (error) {
      console.error('Error analyzing portfolio:', error)
      toast.error('Analysis failed')
    }
    setAnalyzing(false)
  }

  const handleGetRebalancingSuggestions = async () => {
    if (holdings.length === 0) {
      toast.error('Add holdings first')
      return
    }

    setAnalyzing(true)
    try {
      const holdingsDict = holdings.reduce((acc, h) => {
        acc[h.ticker] = h.quantity * h.currentPrice
        return acc
      }, {} as Record<string, number>)

      const response = await axios.post(`${API_BASE}/portfolio/rebalance`, {
        holdings: holdingsDict
      })

      setRecommendations(response.data)
      toast.success('Rebalancing suggestions generated')
    } catch (error) {
      console.error('Error getting suggestions:', error)
      toast.error('Failed to get suggestions')
    }
    setAnalyzing(false)
  }

  return (
    <div className="p-6 bg-gray-50 dark:bg-slate-950 min-h-screen">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Portfolio</h1>
        <p className="text-gray-600 dark:text-gray-400">Track and optimize your stock holdings</p>
      </div>

      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
          <p className="text-gray-600 dark:text-gray-400 text-sm">Total Holdings</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{holdings.length}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
          <p className="text-gray-600 dark:text-gray-400 text-sm">Portfolio Value</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">₹{(totalValue / 100000).toFixed(2)}L</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
          <p className="text-gray-600 dark:text-gray-400 text-sm">Total Invested</p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">₹{(totalCost / 100000).toFixed(2)}L</p>
        </div>

        <div className={`rounded-lg p-6 shadow-sm border ${
          parseFloat(returnPercentage) >= 0
            ? 'bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-800'
            : 'bg-red-50 dark:bg-red-900 border-red-200 dark:border-red-800'
        }`}>
          <p className={`text-sm ${parseFloat(returnPercentage) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            Total Returns
          </p>
          <p className={`text-3xl font-bold mt-2 ${parseFloat(returnPercentage) >= 0 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
            {parseFloat(returnPercentage) >= 0 ? '+' : ''}{returnPercentage}%
          </p>
          <p className={`text-sm mt-1 ${parseFloat(returnPercentage) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            ₹{(totalReturn / 100000).toFixed(2)}L
          </p>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 mb-8">
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Current Holdings</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Ticker</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Qty</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Buy Price</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Current Price</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Value</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Return</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {holdings.map(h => {
                const holdingValue = h.quantity * h.currentPrice
                const holdingCost = h.quantity * h.buyPrice
                const holdingReturn = holdingValue - holdingCost
                const holdingReturnPct = ((holdingReturn / holdingCost) * 100).toFixed(2)

                return (
                  <tr key={h.ticker} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-all">
                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">{h.ticker.split('.')[0]}</td>
                    <td className="px-6 py-4 text-gray-700 dark:text-gray-300">{h.quantity}</td>
                    <td className="px-6 py-4 text-gray-700 dark:text-gray-300">₹{h.buyPrice.toFixed(2)}</td>
                    <td className="px-6 py-4 text-gray-700 dark:text-gray-300">₹{h.currentPrice.toFixed(2)}</td>
                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">₹{holdingValue.toFixed(0)}</td>
                    <td className={`px-6 py-4 font-semibold ${parseFloat(holdingReturnPct) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {parseFloat(holdingReturnPct) >= 0 ? '+' : ''}{holdingReturnPct}%
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleRemoveHolding(h.ticker)}
                        className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 dark:hover:bg-red-900 rounded transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Holding */}
      <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Add New Holding</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <input
            type="text"
            placeholder="Ticker (e.g., RELIANCE.NS)"
            value={newHolding.ticker}
            onChange={(e) => setNewHolding({...newHolding, ticker: e.target.value.toUpperCase()})}
            className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <input
            type="number"
            placeholder="Quantity"
            value={newHolding.quantity}
            onChange={(e) => setNewHolding({...newHolding, quantity: parseFloat(e.target.value)})}
            className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <input
            type="number"
            placeholder="Buy Price"
            value={newHolding.buyPrice}
            onChange={(e) => setNewHolding({...newHolding, buyPrice: parseFloat(e.target.value)})}
            className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          <button
            onClick={handleAddHolding}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2 font-semibold transition-all"
          >
            <Plus size={18} />
            Add
          </button>
        </div>
      </div>

      {/* Analysis Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <button
          onClick={handleAnalyzePortfolio}
          disabled={analyzing}
          className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-lg hover:shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-3 font-semibold"
        >
          {analyzing ? '🤖 Analyzing...' : '🤖 Full Portfolio Analysis'}
        </button>

        <button
          onClick={handleGetRebalancingSuggestions}
          disabled={analyzing}
          className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6 rounded-lg hover:shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-3 font-semibold"
        >
          {analyzing ? '⚡ Generating...' : '⚡ Get Rebalancing Suggestions'}
        </button>
      </div>

      {/* Recommendations Section */}
      {recommendations && (
        <div className="space-y-6">
          {/* Current Allocation */}
          {recommendations.current_allocation && (
            <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">📊 Current Allocation</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(recommendations.current_allocation).map(([ticker, pct]: [string, any]) => (
                  <div key={ticker} className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 rounded-lg">
                    <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">{ticker.split('.')[0]}</p>
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-300 mt-2">{pct.toFixed(1)}%</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations List */}
          {recommendations.recommendations && recommendations.recommendations.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">💡 Recommendations</h3>
              <div className="space-y-3">
                {recommendations.recommendations.map((rec: any, idx: number) => (
                  <div key={idx} className={`p-4 rounded-lg border-l-4 ${
                    rec.action === 'REDUCE' ? 'bg-red-50 dark:bg-red-900 border-red-500' :
                    rec.action === 'DIVERSIFY' ? 'bg-yellow-50 dark:bg-yellow-900 border-yellow-500' :
                    'bg-blue-50 dark:bg-blue-900 border-blue-500'
                  }`}>
                    <div className="flex items-start gap-3">
                      <div className={`mt-1 p-2 rounded ${
                        rec.action === 'REDUCE' ? 'bg-red-100 dark:bg-red-800' :
                        rec.action === 'DIVERSIFY' ? 'bg-yellow-100 dark:bg-yellow-800' :
                        'bg-blue-100 dark:bg-blue-800'
                      }`}>
                        {rec.action === 'REDUCE' && '🔴'}
                        {rec.action === 'DIVERSIFY' && '🟡'}
                        {rec.action === 'REVIEW' && '🔵'}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900 dark:text-white">{rec.action}</p>
                        {rec.ticker && <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{rec.ticker}</p>}
                        {rec.current_allocation && <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">Current: {rec.current_allocation}</p>}
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">{rec.reason}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Rebalancing Plan */}
          {recommendations.rebalancing_plan && (
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900 dark:to-emerald-900 rounded-lg p-6 border border-green-200 dark:border-green-800">
              <div className="flex items-start gap-3">
                <CheckCircle className="text-green-600 dark:text-green-400 flex-shrink-0 mt-1" size={24} />
                <div>
                  <h4 className="font-semibold text-green-900 dark:text-green-300">Rebalancing Plan Generated</h4>
                  <p className="text-sm text-green-700 dark:text-green-400 mt-2 whitespace-pre-wrap">
                    {typeof recommendations.rebalancing_plan === 'string' 
                      ? recommendations.rebalancing_plan.substring(0, 500) + '...'
                      : JSON.stringify(recommendations.rebalancing_plan, null, 2).substring(0, 500) + '...'
                    }
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!recommendations && holdings.length > 0 && (
        <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-gray-800">
          <AlertCircle size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Click "Full Portfolio Analysis" or "Get Rebalancing Suggestions" to analyze your portfolio</p>
        </div>
      )}
    </div>
  )
}
