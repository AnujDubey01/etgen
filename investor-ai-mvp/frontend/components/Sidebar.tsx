'use client'

import { Home, TrendingUp, PieChart, Search, Settings, LogOut, Zap, BarChart3, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

const menuItems = [
  { icon: Home,         label: 'Dashboard',       href: '/'            },
  { icon: Search,       label: 'Stock Search',     href: '/search'      },
  { icon: TrendingUp,   label: 'Breakout Scanner', href: '/scanner'     },
  { icon: PieChart,     label: 'Portfolio',        href: '/portfolio'   },
  { icon: Zap,          label: 'Opportunities',    href: '/opportunities'},
  { icon: BarChart3,    label: 'Analytics',        href: '/analytics'   },
  { icon: AlertCircle,  label: 'Alerts',           href: '/alerts'      },
  { icon: Settings,     label: 'Settings',         href: '/settings'    },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside className={`${collapsed ? 'w-20' : 'w-64'} border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-slate-900 p-4 overflow-y-auto transition-all duration-300 flex flex-col`}>
      {/* Logo */}
      <div className="mb-8 flex items-center justify-between">
        {!collapsed && (
          <div>
            <h2 className="text-lg font-bold text-blue-600">🤖</h2>
            <p className="text-xs text-gray-500">AI Investor</p>
          </div>
        )}
      </div>

      {/* Navigation Menu */}
      <nav className="space-y-2 mb-8 flex-1">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all whitespace-nowrap ${
                collapsed ? 'justify-center' : ''
              } ${
                isActive
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 font-semibold'
                  : 'text-gray-700 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <Icon size={20} className="flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Bottom Section */}
      <div className="border-t border-gray-200 dark:border-gray-800 pt-4 space-y-2">
        <button className={`flex items-center gap-3 px-4 py-3 text-gray-700 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg w-full transition-all ${collapsed ? 'justify-center' : ''}`}>
          <LogOut size={20} />
          {!collapsed && <span>Logout</span>}
        </button>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`flex items-center gap-3 px-4 py-3 text-gray-700 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg w-full transition-all ${collapsed ? 'justify-center' : ''}`}
        >
          <span>{collapsed ? '→' : '←'}</span>
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>

      {/* Quick Stats */}
      {!collapsed && (
        <div className="mt-4 p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 rounded-lg">
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-300">Quick Stats</p>
          <div className="mt-2 space-y-1 text-sm">
            <p className="text-gray-700 dark:text-gray-300">📊 Portfolio: ₹5.2L</p>
            <p className="text-green-600 dark:text-green-400 font-semibold">↑ +12.5% YTD</p>
          </div>
        </div>
      )}
    </aside>
  )
}
