import React from 'react'
import { findMostUrgentLease, daysUntil } from '../lib/insights'

export default function LeaseCliffTile({ spaces }: { spaces: any[] }) {
  const urgent = findMostUrgentLease(spaces)

  if (!urgent) {
    return (
      <div className="bg-white rounded-lg border border-border p-6 mb-4">
        <p className="text-sm font-medium text-muted">Lease Cliff</p>
        <h3 className="text-lg font-semibold">No upcoming lease expiries found</h3>
      </div>
    )
  }

  const { space, days } = urgent
  const daysText = days <= 0 ? 'Expired' : `${days} day${days === 1 ? '' : 's'}`
  const urgentFlag = days <= 30

  return (
    <div className={`bg-white rounded-lg border border-border p-6 mb-4 ${urgentFlag ? 'ring-2 ring-red-200' : ''}`}>
      <p className="text-sm font-medium text-muted">Lease Cliff</p>
      <h3 className="text-2xl font-bold">{space.brand_name} — {space.micromarket || space.city}</h3>
      <p className="mt-2 text-sm">⚠️ Urgent: <strong>{space.slug}</strong> expires in <strong>{daysText}</strong></p>
      <p className="text-xs text-muted mt-2">Agreement: {space.agreement_type || 'Unknown'} | Expiry: {space.lease_expiry_date || 'N/A'}</p>
    </div>
  )
}
