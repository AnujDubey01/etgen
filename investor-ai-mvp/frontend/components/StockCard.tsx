'use client'

import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react'
import Link from 'next/link'

interface StockCardProps {
  stock: {
    ticker: string
    price?: number | string
    change?: number
    volume_surge?: string
  }
}

export default function StockCard({ stock }: StockCardProps) {
  const change = parseFloat(stock.change?.toString() || '0')
  const isPositive = change >= 0

  return (
    <div className="bg-white dark:bg-slate-900 rounded-lg p-4 shadow-sm border border-gray-200 dark:border-gray-800 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all cursor-pointer group">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">{stock.ticker.split('.')[0]}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400">{stock.ticker}</p>
        </div>
        {isPositive ? (
          <TrendingUp className="text-green-600" size={20} />
        ) : (
          <TrendingDown className="text-red-600" size={20} />
        )}
      </div>

      <div className="flex justify-between items-end">
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-400">Price</p>
          <p className="text-lg font-bold text-gray-900 dark:text-white">₹{stock.price}</p>
        </div>
        <div className="text-right">
          <p className={`text-sm font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? '+' : ''}{change}%
          </p>
          {stock.volume_surge && (
            <p className="text-xs text-orange-600">Vol: {stock.volume_surge}</p>
          )}
        </div>
      </div>

      <button className="w-full mt-4 flex items-center justify-center gap-2 bg-blue-50 dark:bg-blue-900 text-blue-600 dark:text-blue-400 py-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-800 transition-all text-sm font-medium group-hover:translate-x-1">
        Analyze <ArrowRight size={16} />
      </button>
    </div>
  )
}
