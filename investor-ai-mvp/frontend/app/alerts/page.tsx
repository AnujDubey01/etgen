'use client'

import { useState } from 'react'
import { Bell, Plus, Trash2 } from 'lucide-react'
import toast, { Toaster } from 'react-hot-toast'

interface Alert {
  id: number
  ticker: string
  condition: 'ABOVE' | 'BELOW'
  price: number
  active: boolean
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([
    { id: 1, ticker: 'RELIANCE.NS', condition: 'ABOVE', price: 3000, active: true },
    { id: 2, ticker: 'INFY.NS',     condition: 'BELOW', price: 1700, active: true },
  ])
  const [form, setForm] = useState({ ticker: '', condition: 'ABOVE' as 'ABOVE' | 'BELOW', price: 0 })

  const handleAdd = () => {
    if (!form.ticker || form.price <= 0) return toast.error('Please fill all fields')
    const ticker = form.ticker.includes('.') ? form.ticker : `${form.ticker}.NS`
    setAlerts(prev => [...prev, { id: Date.now(), ticker, condition: form.condition, price: form.price, active: true }])
    setForm({ ticker: '', condition: 'ABOVE', price: 0 })
    toast.success('Alert created')
  }

  const handleDelete = (id: number) => {
    setAlerts(prev => prev.filter(a => a.id !== id))
    toast.success('Alert removed')
  }

  const toggleAlert = (id: number) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, active: !a.active } : a))
  }

  return (
    <div className="p-6 bg-gray-50 dark:bg-slate-950 min-h-screen">
      <Toaster position="top-right" />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Price Alerts</h1>
        <p className="text-gray-600 dark:text-gray-400">Set price alerts for your watchlist stocks</p>
      </div>

      {/* Create Alert */}
      <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Create New Alert</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Ticker (e.g., RELIANCE)"
            value={form.ticker}
            onChange={e => setForm({ ...form, ticker: e.target.value.toUpperCase() })}
            className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={form.condition}
            onChange={e => setForm({ ...form, condition: e.target.value as 'ABOVE' | 'BELOW' })}
            className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ABOVE">Price Above</option>
            <option value="BELOW">Price Below</option>
          </select>
          <input
            type="number"
            placeholder="Target Price (₹)"
            value={form.price || ''}
            onChange={e => setForm({ ...form, price: parseFloat(e.target.value) })}
            className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleAdd}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2 font-semibold transition-colors"
          >
            <Plus size={18} />
            Add Alert
          </button>
        </div>
      </div>

      {/* Alerts List */}
      <div className="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800">
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Active Alerts ({alerts.filter(a => a.active).length})</h2>
        </div>

        {alerts.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <Bell size={32} className="mx-auto mb-2 opacity-30" />
            <p>No alerts set. Create one above.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {alerts.map(alert => (
              <div key={alert.id} className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all">
                <div className="flex items-center gap-4">
                  <Bell size={18} className={alert.active ? 'text-blue-600' : 'text-gray-400'} />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{alert.ticker.split('.')[0]}</p>
                    <p className="text-sm text-gray-500">
                      Alert when price is{' '}
                      <span className={alert.condition === 'ABOVE' ? 'text-green-600' : 'text-red-600'}>
                        {alert.condition.toLowerCase()}
                      </span>{' '}
                      ₹{alert.price.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleAlert(alert.id)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                      alert.active
                        ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                    }`}
                  >
                    {alert.active ? 'Active' : 'Paused'}
                  </button>
                  <button
                    onClick={() => handleDelete(alert.id)}
                    className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 dark:hover:bg-red-900 rounded transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
