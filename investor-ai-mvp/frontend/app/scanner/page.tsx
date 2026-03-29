'use client'

import { useState } from 'react'
import { ScanLine, Loader, Plus, X } from 'lucide-react'
import axios from 'axios'
import toast, { Toaster } from 'react-hot-toast'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000/api'

const defaultTickers = [
  'RELIANCE.NS', 'HDFC.NS', 'INFY.NS', 'ITC.NS', 'LT.NS',
  'MARUTI.NS', 'WIPRO.NS', 'TATASTEEL.NS', 'SBIN.NS', 'ADANIPORTS.NS',
]

interface Breakout {
  ticker: string
  pattern: string
  confidence: string
  resistance: number
  volume_surge: number
  current_price: number
}

export default function ScannerPage() {
  const [tickers, setTickers]           = useState<string[]>(defaultTickers)
  const [newTicker, setNewTicker]       = useState('')
  const [minVolume, setMinVolume]       = useState(40)
  const [loading, setLoading]           = useState(false)
  const [breakouts, setBreakouts]       = useState<Breakout[]>([])
  const [scanned, setScanned]           = useState(false)

  const handleScan = async () => {
    setLoading(true)
    setScanned(false)
    try {
      const res = await axios.post(`${API_BASE}/scan/breakouts`, {
        tickers,
        min_volume_surge: minVolume,
      })
      setBreakouts(res.data.breakouts || [])
      setScanned(true)
      toast.success(`Scan complete — ${res.data.breakouts_found} breakouts found`)
    } catch {
      toast.error('Scan failed')
    }
    setLoading(false)
  }

  const addTicker = () => {
    const t = newTicker.trim().toUpperCase()
    if (!t) return
    const ticker = t.includes('.') ? t : `${t}.NS`
    if (!tickers.includes(ticker)) {
      setTickers(prev => [...prev, ticker])
    }
    setNewTicker('')
  }

  const removeTicker = (t: string) => setTickers(prev => prev.filter(x => x !== t))

  const confidenceColor = (c: string) => {
    if (c === 'HIGH')   return 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
    if (c === 'MEDIUM') return 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300'
    return 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
  }

  return (
    <div className="p-6 bg-gray-50 dark:bg-slate-950 min-h-screen">
      <Toaster position="top-right" />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Breakout Scanner</h1>
        <p className="text-gray-600 dark:text-gray-400">Scan multiple stocks for volume surges and breakout patterns</p>
      </div>

      {/* Config */}
      <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Scanner Settings</h2>

        <div className="flex items-center gap-4 mb-4">
          <label className="text-sm text-gray-700 dark:text-gray-300 w-48">Min Volume Surge (%)</label>
          <input
            type="number"
            value={minVolume}
            onChange={e => setMinVolume(parseFloat(e.target.value))}
            className="w-32 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-2 mb-4">
          <input
            type="text"
            placeholder="Add ticker (e.g., BAJAJ-AUTO)"
            value={newTicker}
            onChange={e => setNewTicker(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && addTicker()}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button onClick={addTicker} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            <Plus size={18} />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {tickers.map(t => (
            <span key={t} className="flex items-center gap-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-sm">
              {t.split('.')[0]}
              <button onClick={() => removeTicker(t)} className="hover:text-red-500 transition-colors">
                <X size={14} />
              </button>
            </span>
          ))}
        </div>

        <button
          onClick={handleScan}
          disabled={loading || tickers.length === 0}
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 font-semibold transition-all"
        >
          {loading ? <Loader size={18} className="animate-spin" /> : <ScanLine size={18} />}
          {loading ? `Scanning ${tickers.length} stocks...` : 'Run Breakout Scan'}
        </button>
      </div>

      {/* Results */}
      {scanned && (
        <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Scan Results — {breakouts.length} breakout{breakouts.length !== 1 ? 's' : ''} found
          </h2>

          {breakouts.length === 0 ? (
            <p className="text-gray-500 text-sm">No breakouts found with current settings. Try lowering the minimum volume surge.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    {['Ticker', 'Pattern', 'Confidence', 'Resistance', 'Volume Surge', 'Current Price'].map(h => (
                      <th key={h} className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {breakouts.map(b => (
                    <tr key={b.ticker} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-all">
                      <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">{b.ticker.split('.')[0]}</td>
                      <td className="px-6 py-4 text-gray-700 dark:text-gray-300">{b.pattern}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${confidenceColor(b.confidence)}`}>{b.confidence}</span>
                      </td>
                      <td className="px-6 py-4 text-gray-700 dark:text-gray-300">₹{b.resistance?.toFixed(2)}</td>
                      <td className="px-6 py-4 text-green-600 font-semibold">{b.volume_surge?.toFixed(1)}%</td>
                      <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white">₹{b.current_price?.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
