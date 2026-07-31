import React from 'react'
import { planConsistency, durationPlanBreakdown } from '../lib/insights'

function PlanRangeBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const width = total > 0 ? Math.max(6, Math.round((count / total) * 100)) : 0
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm font-medium">
        <span>{label}</span>
        <span>{count}</span>
      </div>
      <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
        <div className="h-3 rounded-full" style={{ width: `${width}%`, backgroundColor: color }} />
      </div>
    </div>
  )
}

export default function PlanHeatmap({ spaces }: { spaces: any[] }) {
  const consistency = planConsistency(spaces)
  const breakdown = durationPlanBreakdown(spaces)

  return (
    <div className="bg-white rounded-lg border border-border p-6 mb-4">
      <div className="mb-4">
        <p className="text-xl font-bold text-slate-900">Overall Plan Insights</p>
      </div>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <p className="text-sm font-medium text-muted">Plan Availability</p>
          <p className="text-xs text-muted">{consistency.consistent}/{consistency.total} live spaces have 1Y/2Y/3Y</p>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm text-slate-600">
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="font-semibold">2-Year spaces</p>
            <p className="text-xs text-muted">{breakdown.two.total}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="font-semibold">3-Year spaces</p>
            <p className="text-xs text-muted">{breakdown.three.total}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="bg-slate-50 rounded-xl p-4">
          <p className="text-sm font-semibold mb-4">2-Year plans</p>
          <PlanRangeBar label="MA" count={breakdown.two.plans.MA} total={breakdown.two.total} color="#3b82f6" />
          <PlanRangeBar label="GST" count={breakdown.two.plans.GST} total={breakdown.two.total} color="#14b8a6" />
          <PlanRangeBar label="CR" count={breakdown.two.plans.CR} total={breakdown.two.total} color="#f97316" />
        </div>

        <div className="bg-slate-50 rounded-xl p-4">
          <p className="text-sm font-semibold mb-4">3-Year plans</p>
          <PlanRangeBar label="MA" count={breakdown.three.plans.MA} total={breakdown.three.total} color="#3b82f6" />
          <PlanRangeBar label="GST" count={breakdown.three.plans.GST} total={breakdown.three.total} color="#14b8a6" />
          <PlanRangeBar label="CR" count={breakdown.three.plans.CR} total={breakdown.three.total} color="#f97316" />
        </div>
      </div>
    </div>
  )
}
