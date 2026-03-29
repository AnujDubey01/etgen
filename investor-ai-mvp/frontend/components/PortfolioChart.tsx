'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'

const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316']

interface Holdings {
  ticker: string
  value: number
  change: number
}

interface PortfolioChartProps {
  holdings: Holdings[]
}

export default function PortfolioChart({ holdings }: PortfolioChartProps) {
  const total = holdings.reduce((sum, h) => sum + h.value, 0)
  const data = holdings.map(h => ({
    name: h.ticker.split('.')[0],
    value: h.value,
    percentage: ((h.value / total) * 100).toFixed(1)
  }))

  return (
    <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
      <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Portfolio Allocation</h3>
      
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percentage }) => `${name} ${percentage}%`}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
        </PieChart>
      </ResponsiveContainer>

      <div className="mt-6 grid grid-cols-2 gap-4">
        {holdings.map(h => (
          <div key={h.ticker} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{h.ticker.split('.')[0]}</p>
            <p className="text-lg font-bold text-gray-900 dark:text-white">₹{(h.value / 100000).toFixed(2)}L</p>
            <p className={`text-xs ${h.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {h.change > 0 ? '+' : ''}{h.change}%
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
