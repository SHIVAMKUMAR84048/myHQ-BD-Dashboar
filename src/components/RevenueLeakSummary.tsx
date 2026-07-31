import React from 'react'
import { detectRevenueLeaks } from '../lib/insights'

export default function RevenueLeakSummary({ spaces }: { spaces: any[] }) {
  const { count, totalMonthlyUpside, leaks } = detectRevenueLeaks(spaces, 0.25)

  return (
    <div className="bg-white rounded-lg border border-border p-6 mb-4">
      <p className="text-sm font-medium text-muted">Revenue Leak</p>
      <h3 className="text-lg font-semibold">{count} spaces priced below market</h3>
      <p className="text-sm text-muted">Potential Upside: ₹{totalMonthlyUpside}/month</p>

      {leaks.slice(0, 5).map((l, idx) => (
        <div key={idx} className="mt-3 border-t pt-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">{l.space.brand_name} — {l.space.micromarket || l.space.city}</p>
              <p className="text-xs text-muted">Website: ₹{l.website} • Payout: ₹{l.payout} • Gap: {Math.round(l.pctGap * 100)}%</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
