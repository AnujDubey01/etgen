'use client'

import { useState } from 'react'
import toast, { Toaster } from 'react-hot-toast'

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    openaiKey:    '',
    finnhubKey:   '',
    polygonKey:   '',
    newsapiKey:   '',
    defaultPeriod: '6mo',
    minVolumeSurge: 40,
  })

  const handleSave = () => {
    localStorage.setItem('investor_ai_settings', JSON.stringify(settings))
    toast.success('Settings saved')
  }

  const inputClass = "w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"

  return (
    <div className="p-6 bg-gray-50 dark:bg-slate-950 min-h-screen">
      <Toaster position="top-right" />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Settings</h1>
        <p className="text-gray-600 dark:text-gray-400">Configure API keys and scanner preferences</p>
      </div>

      <div className="max-w-2xl space-y-6">
        {/* API Keys */}
        <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">API Keys</h2>
          <p className="text-sm text-gray-500 mb-4">These are stored locally in your browser only.</p>

          <div className="space-y-4">
            {[
              { label: 'OpenAI API Key',   key: 'openaiKey',  placeholder: 'sk-...' },
              { label: 'Finnhub API Key',  key: 'finnhubKey', placeholder: 'your_finnhub_key' },
              { label: 'Polygon API Key',  key: 'polygonKey', placeholder: 'your_polygon_key' },
              { label: 'NewsAPI Key',      key: 'newsapiKey', placeholder: 'your_newsapi_key' },
            ].map(({ label, key, placeholder }) => (
              <div key={key}>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">{label}</label>
                <input
                  type="password"
                  placeholder={placeholder}
                  value={settings[key as keyof typeof settings] as string}
                  onChange={e => setSettings({ ...settings, [key]: e.target.value })}
                  className={inputClass}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Scanner Preferences */}
        <div className="bg-white dark:bg-slate-900 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Scanner Preferences</h2>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">Default Analysis Period</label>
              <select
                value={settings.defaultPeriod}
                onChange={e => setSettings({ ...settings, defaultPeriod: e.target.value })}
                className={inputClass}
              >
                {['1mo', '3mo', '6mo', '1y', '2y'].map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 block mb-1">
                Min Volume Surge for Breakout Scanner (%)
              </label>
              <input
                type="number"
                value={settings.minVolumeSurge}
                onChange={e => setSettings({ ...settings, minVolumeSurge: parseFloat(e.target.value) })}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-semibold transition-colors"
        >
          Save Settings
        </button>
      </div>
    </div>
  )
}
