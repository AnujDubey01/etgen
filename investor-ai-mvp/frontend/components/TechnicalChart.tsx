'use client'

import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface TechnicalChartProps {
  ticker: string
  data?: {
    pattern?: string
    confidence?: string
    resistance?: number
    support?: number
    ma_50?: number
    ma_200?: number
    momentum?: number
  }
}

export default function TechnicalChart({ ticker, data }: TechnicalChartProps) {
  if (!data) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
        <p className="text-gray-500 text-center py-8">No technical data available</p>
      </div>
    )
  }

  // Mock data for demonstration - in production, this would come from API
  const mockChartData = [
    { date: '1d ago', price: 100, volume: 1000000 },
    { date: '1w ago', price: 105, volume: 1100000 },
    { date: '2w ago', price: 103, volume: 950000 },
    { date: '3w ago', price: 108, volume: 1200000 },
    { date: 'today', price: 110, volume: 1500000 },
  ]

  return (
    <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Technical Analysis — {ticker}</h3>

      {/* Technical Indicators Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-50 dark:bg-slate-800 p-4 rounded">
          <p className="text-xs text-gray-600 dark:text-gray-400">Pattern</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">{data.pattern || 'N/A'}</p>
        </div>
        <div className="bg-gray-50 dark:bg-slate-800 p-4 rounded">
          <p className="text-xs text-gray-600 dark:text-gray-400">Confidence</p>
          <p className={`text-lg font-semibold ${
            data.confidence === 'HIGH' ? 'text-green-600' :
            data.confidence === 'MEDIUM' ? 'text-yellow-600' :
            'text-red-600'
          }`}>{data.confidence || 'N/A'}</p>
        </div>
        <div className="bg-gray-50 dark:bg-slate-800 p-4 rounded">
          <p className="text-xs text-gray-600 dark:text-gray-400">Resistance</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">₹{data.resistance?.toFixed(2) || 'N/A'}</p>
        </div>
        <div className="bg-gray-50 dark:bg-slate-800 p-4 rounded">
          <p className="text-xs text-gray-600 dark:text-gray-400">Support</p>
          <p className="text-lg font-semibold text-gray-900 dark:text-white">₹{data.support?.toFixed(2) || 'N/A'}</p>
        </div>
      </div>

      {/* Price Chart */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Price Movement</h4>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={mockChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="date" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1f2937',
                border: '1px solid #374151',
                borderRadius: '6px',
                color: '#fff'
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="price"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ fill: '#3b82f6', r: 4 }}
              activeDot={{ r: 6 }}
              name="Price (₹)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Volume Chart */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Volume</h4>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={mockChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="date" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1f2937',
                border: '1px solid #374151',
                borderRadius: '6px',
                color: '#fff'
              }}
            />
            <Legend />
            <Bar dataKey="volume" fill="#8b5cf6" name="Volume" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
