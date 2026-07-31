import React from 'react'
import { TrendingUp, Zap, AlertTriangle } from 'lucide-react'

interface KPICardsProps {
  monthlyTarget: number
  liveSpaces: number
  totalSpaces: number
  highRiskSpaces: number
  onToggleInsights?: () => void
}

export default function KPICards({
  monthlyTarget,
  liveSpaces,
  totalSpaces,
  highRiskSpaces,
  onToggleInsights,
}: KPICardsProps) {
  const targetProgress = (liveSpaces / totalSpaces) * 100

  const metrics = [
    {
      title: 'Total Live Spaces',
      value: liveSpaces.toString(),
      subtitle: `${totalSpaces} total spaces`,
      icon: Zap,
      color: 'bg-green-50 text-green-600',
    },
    {
      title: 'High-Risk Hubs',
      value: highRiskSpaces.toString(),
      subtitle: 'Lease expiry < 180 days',
      icon: AlertTriangle,
      color: 'bg-red-50 text-red-600',
    },
  ]

  return (
    <section className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-6 shadow-md transition-shadow hover:shadow-lg">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-500 via-blue-500 to-indigo-600" />
      <div className="grid grid-cols-1 items-center gap-4 divide-y divide-slate-100 md:grid-cols-3 md:divide-y-0 md:divide-x">
        <div className="flex items-center justify-between pt-2 md:pt-0 md:pr-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Analytics Hub</span>
            <div className="mt-1 text-sm font-semibold text-slate-800">Performance Insights</div>
          </div>
          {onToggleInsights ? (
            <button
              onClick={(e) => { e.stopPropagation(); onToggleInsights() }}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-indigo-700 active:scale-95"
              aria-label="Open insights"
            >
              <svg className="h-4 w-4 text-indigo-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span>Insights</span>
            </button>
          ) : null}
        </div>

        {metrics.map((metric, idx) => {
          const Icon = metric.icon
          return (
            <div key={idx} className="pt-2 md:pt-0 md:px-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{metric.title}</span>
              <div className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 font-mono">{metric.value}</div>
              <p className="text-sm text-muted mt-2">{metric.subtitle}</p>
              {metric.title === 'High-Risk Hubs' && (
                <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 border border-amber-200">
                  Attention Required
                </div>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
