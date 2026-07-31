import React, { useEffect, useRef, useState } from 'react'
import { daysUntil, detectRevenueLeaks } from '../lib/insights'

const ANNOUNCEMENT_EVENTS_KEY = 'myhq_announcement_events'
const SPACE_SNAPSHOT_KEY = 'myhq_space_snapshot'
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

type AnnouncementEvent = {
  type: string
  text: string
  timestamp: number
}

function getSpaceKey(space: any) {
  const slug = (space?.slug ?? '').toString().trim()
  if (slug) return `slug:${slug}`

  const brandName = (space?.brand_name ?? '').toString().trim()
  if (brandName) return `brand:${brandName}`

  return `index:${space?.id ?? ''}`
}

export default function SmartAlerts({ spaces, compact }: { spaces: any[]; compact?: boolean }) {
  const previousSpacesRef = useRef<any[] | null>(null)
  const initialLoadRef = useRef(true)
  const [newEntryAlerts, setNewEntryAlerts] = useState<AnnouncementEvent[]>([])

  useEffect(() => {
    if (typeof window === 'undefined') return

    const storedAlerts = localStorage.getItem(ANNOUNCEMENT_EVENTS_KEY)
    const parsedAlerts: AnnouncementEvent[] = storedAlerts ? JSON.parse(storedAlerts) : []
    const validAlerts = parsedAlerts.filter((alert) => Date.now() - alert.timestamp <= SEVEN_DAYS_MS)
    setNewEntryAlerts(validAlerts)

    const storedSnapshot = localStorage.getItem(SPACE_SNAPSHOT_KEY)
    if (storedSnapshot) {
      try {
        previousSpacesRef.current = JSON.parse(storedSnapshot)
      } catch {
        previousSpacesRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (!spaces) {
      previousSpacesRef.current = []
      setNewEntryAlerts([])
      return
    }

    if (initialLoadRef.current) {
      if (spaces.length === 0) {
        return
      }

      const hasStoredSnapshot = previousSpacesRef.current && previousSpacesRef.current.length > 0
      if (!hasStoredSnapshot) {
        previousSpacesRef.current = spaces
        localStorage.setItem(SPACE_SNAPSHOT_KEY, JSON.stringify(spaces))
        initialLoadRef.current = false
        return
      }

      const previousByKey = new Map((previousSpacesRef.current ?? []).map((space) => [getSpaceKey(space), space]))
      const nextMessages: AnnouncementEvent[] = []

      spaces.forEach((space) => {
        const key = getSpaceKey(space)
        const previousSpace = previousByKey.get(key)
        const name = space?.brand_name || space?.slug || 'A space'
        const status = (space?.status || 'Unknown').toString().trim() || 'Unknown'

        if (!previousSpace) {
          nextMessages.push({ type: 'new', text: `New space added: ${name} (${status})`, timestamp: Date.now() })
          return
        }

        const currentRow = JSON.stringify(space)
        const previousRow = JSON.stringify(previousSpace)
        if (currentRow !== previousRow) {
          nextMessages.push({ type: 'updated', text: `Updated space: ${name} (${status})`, timestamp: Date.now() })
        }
      })

      const mergedAlerts = [...newEntryAlerts, ...nextMessages]
        .filter((alert) => Date.now() - alert.timestamp <= SEVEN_DAYS_MS)
        .slice(-20)

      setNewEntryAlerts(mergedAlerts)
      localStorage.setItem(ANNOUNCEMENT_EVENTS_KEY, JSON.stringify(mergedAlerts))
      previousSpacesRef.current = spaces
      localStorage.setItem(SPACE_SNAPSHOT_KEY, JSON.stringify(spaces))
      initialLoadRef.current = false
      return
    }

    if (!previousSpacesRef.current) {
      previousSpacesRef.current = spaces
      localStorage.setItem(SPACE_SNAPSHOT_KEY, JSON.stringify(spaces))
      setNewEntryAlerts([])
      return
    }

    const previousByKey = new Map((previousSpacesRef.current ?? []).map((space) => [getSpaceKey(space), space]))
    const nextMessages: AnnouncementEvent[] = []

    spaces.forEach((space) => {
      const key = getSpaceKey(space)
      const previousSpace = previousByKey.get(key)
      const name = space?.brand_name || space?.slug || 'A space'
      const status = (space?.status || 'Unknown').toString().trim() || 'Unknown'

      if (!previousSpace) {
        nextMessages.push({ type: 'new', text: `New space added: ${name} (${status})`, timestamp: Date.now() })
        return
      }

      const currentRow = JSON.stringify(space)
      const previousRow = JSON.stringify(previousSpace)
      if (currentRow !== previousRow) {
        nextMessages.push({ type: 'updated', text: `Updated space: ${name} (${status})`, timestamp: Date.now() })
      }
    })

    const mergedAlerts = [...newEntryAlerts, ...nextMessages]
      .filter((alert) => Date.now() - alert.timestamp <= SEVEN_DAYS_MS)
      .slice(-20)

    setNewEntryAlerts(mergedAlerts)
    localStorage.setItem(ANNOUNCEMENT_EVENTS_KEY, JSON.stringify(mergedAlerts))
    previousSpacesRef.current = spaces
    localStorage.setItem(SPACE_SNAPSHOT_KEY, JSON.stringify(spaces))
  }, [spaces])

  const leaseAlerts = spaces
    .map((s) => ({ space: s, days: daysUntil(s.lease_expiry_date || null) }))
    .filter((x) => x.days !== null && x.days! >= 0 && x.days! <= 90)
    .sort((a, b) => (a.days! - b.days!))

  const revenue = detectRevenueLeaks(spaces, 0.25)

  const alerts: { type: string; text: string }[] = []
  newEntryAlerts.forEach((alert) => alerts.push(alert))
  leaseAlerts.slice(0, 5).forEach((l) => alerts.push({ type: 'churn', text: `Churn Warning: ${l.space.slug} lease expires in ${l.days} days` }))
  // Revenue leak detection remains computed, but revenue leak alerts are not shown in Smart Alerts.

  if (alerts.length === 0) {
    return compact ? (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-muted">Smart Alerts</p>
          <p className="text-xs text-foreground">0 active</p>
        </div>
        <p className="text-sm font-semibold">No critical alerts</p>
        <p className="text-xs text-muted">All systems nominal</p>
      </div>
    ) : (
      <div className="bg-white rounded-lg border border-border p-6">
        <p className="text-sm font-medium text-muted">Smart Alerts</p>
        <h3 className="text-lg font-semibold">No critical alerts</h3>
        <p className="text-xs text-muted">All systems nominal</p>
      </div>
    )
  }

  return compact ? (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted">Smart Alerts</p>
        <p className="text-sm font-semibold">{alerts.length} active</p>
      </div>

      <div className="space-y-2">
        {alerts.map((a, idx) => (
          <div key={idx} className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="text-sm leading-5">{a.text}</p>
          </div>
        ))}
      </div>
    </div>
  ) : (
    <div className="bg-white rounded-lg border border-border p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted">Smart Alerts</p>
          <h3 className="text-lg font-semibold">{alerts.length} active</h3>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {alerts.map((a, idx) => (
          <div key={idx} className="p-3 bg-slate-50 rounded flex items-start gap-3">
            <div className="w-2 h-8 bg-blue-400 rounded" />
            <div>
              <p className="text-sm">{a.text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
