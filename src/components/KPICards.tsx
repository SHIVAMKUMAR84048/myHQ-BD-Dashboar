import React from 'react'
import { TrendingUp, Zap, AlertTriangle } from 'lucide-react'

interface KPICardsProps {
  monthlyTarget: number
  liveSpaces: number
  totalSpaces: number
  highRiskSpaces: number
}

export default function KPICards({
  monthlyTarget,
  liveSpaces,
  totalSpaces,
  highRiskSpaces,
}: KPICardsProps) {
  const targetProgress = (liveSpaces / totalSpaces) * 100

  const kpis = [
    {
      title: 'Monthly Sales Target',
      value: `${Math.round(targetProgress)}%`,
      subtitle: `${liveSpaces}/${totalSpaces} spaces live`,
      icon: TrendingUp,
      color: 'bg-blue-50 text-blue-600',
      progress: targetProgress,
    },
    {
      title: 'Total Live Spaces',
      value: liveSpaces.toString(),
      subtitle: `${totalSpaces} total spaces`,
      icon: Zap,
      color: 'bg-green-50 text-green-600',
      progress: null,
    },
    {
      title: 'High-Risk Hubs',
      value: highRiskSpaces.toString(),
      subtitle: 'Lease expiry < 180 days',
      icon: AlertTriangle,
      color: 'bg-red-50 text-red-600',
      progress: null,
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi, idx) => {
        const Icon = kpi.icon
        return (
          <div key={idx} className="bg-white rounded-lg border border-border p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm font-medium text-muted mb-1">{kpi.title}</p>
                <h3 className="text-3xl font-bold text-foreground">{kpi.value}</h3>
              </div>
              <div className={`${kpi.color} p-3 rounded-lg`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
            <p className="text-sm text-muted mb-3">{kpi.subtitle}</p>
            {kpi.progress !== null && (
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${kpi.progress}%` }}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
