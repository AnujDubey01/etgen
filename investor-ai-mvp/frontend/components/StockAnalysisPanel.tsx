'use client'

interface AnalysisData {
  status: string
  ticker: string
  analysis?: {
    status: string
    analysis?: string
  }
}

export default function StockAnalysisPanel({ analysis, ticker }: { analysis: AnalysisData; ticker: string }) {
  const text = analysis?.analysis?.analysis ?? analysis?.analysis ?? null

  return (
    <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-2xl">🤖</span>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Full AI Analysis — {ticker}</h3>
        <span className={`ml-auto px-3 py-1 rounded-full text-xs font-semibold ${
          analysis.status === 'success'
            ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
            : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
        }`}>
          {analysis.status}
        </span>
      </div>

      {text ? (
        <div className="prose dark:prose-invert max-w-none text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
          {String(text)}
        </div>
      ) : (
        <p className="text-gray-500 text-sm">No analysis content returned.</p>
      )}
    </div>
  )
}
