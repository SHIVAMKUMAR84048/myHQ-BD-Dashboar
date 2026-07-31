import React from 'react'

export default function SalesVelocity({ spaces, monthlyTarget = 100 }: { spaces: any[]; monthlyTarget?: number }) {
  const liveSpaces = spaces.filter((s) => s.status === 'Live').length
  // naive velocity: average activations per day over 30 days
  const avgPerDay = Math.max(0.1, liveSpaces / 30)
  const target = monthlyTarget
  const progress = Math.round((liveSpaces / target) * 100)
  const remaining = Math.max(0, target - liveSpaces)
  const daysToTarget = Math.ceil(remaining / avgPerDay)

  return (
    <div className="bg-white rounded-lg border border-border p-6 mb-4">
      <p className="text-sm font-medium text-muted">Sales Velocity</p>
      <h3 className="text-lg font-semibold">{progress}% of target</h3>
      <p className="text-sm text-muted">At current pace, hit target in {daysToTarget} days</p>
      <p className="text-xs text-muted">Avg activations/day (est): {avgPerDay.toFixed(2)}</p>
    </div>
  )
}
