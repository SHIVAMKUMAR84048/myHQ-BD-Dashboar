import React, { useState } from 'react'
import { RefreshCw, CheckCircle, AlertCircle } from 'lucide-react'

interface SyncStatusProps {
  status: {
    isSyncing: boolean
    lastSyncTime: number | null
    syncError: string | null
    dataCount: number
  }
  onManualSync: () => void
}

export default function SyncStatus({ status, onManualSync }: SyncStatusProps) {
  const [showDetails, setShowDetails] = useState(false)

  const getTimeAgo = (timestamp: number | null) => {
    if (!timestamp) return 'Never'
    const seconds = Math.floor((Date.now() - timestamp) / 1000)
    if (seconds < 60) return `${seconds}s ago`
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    return `${Math.floor(seconds / 3600)}h ago`
  }

  const statusVariant = status.syncError
    ? 'error'
    : status.isSyncing
    ? 'syncing'
    : 'synced'

  const pillBg = statusVariant === 'error' ? 'bg-amber-50 border-amber-100' : 'bg-slate-50 border-slate-200'
  const textColor = statusVariant === 'error' ? 'text-amber-700' : 'text-slate-700'
  const statusDot = statusVariant === 'synced' ? (
    <span className="relative flex h-2 w-2">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
    </span>
  ) : statusVariant === 'syncing' ? (
    <span className="relative flex h-2 w-2">
      <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-blue-300 opacity-75" />
      <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
    </span>
  ) : (
    <span className="relative flex h-2 w-2">
      <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-75" />
      <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
    </span>
  )

  const statusText = status.syncError
    ? 'Disconnected'
    : status.isSyncing
    ? 'Syncing'
    : 'Synced'

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setShowDetails((prev) => !prev)}
        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${pillBg} ${textColor} hover:border-slate-300`}
      >
        {statusDot}
        <span>{statusText}</span>
        <span className="text-slate-300">•</span>
        <span className="text-slate-500 font-mono tabular-nums">{getTimeAgo(status.lastSyncTime)}</span>
        <span className="text-slate-300">•</span>
        <span className="text-slate-500">{status.dataCount} spaces</span>
        <RefreshCw className="w-3.5 h-3.5 text-slate-400 transition-colors hover:text-slate-600" />
      </button>

      {showDetails && (
        <div className="absolute right-0 z-50 mt-2 w-72 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-lg">
          <div className="flex items-center justify-between text-sm font-semibold text-slate-800 mb-3">
            <span>Data Sync Status</span>
            <span className={statusVariant === 'error' ? 'text-amber-600' : 'text-emerald-600'}>
              {statusVariant === 'error' ? 'Live' : statusText}
            </span>
          </div>
          <div className="space-y-2 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Last synced:</span>
              <span className="font-semibold text-slate-700">
                {status.lastSyncTime ? `${new Date(status.lastSyncTime).toLocaleTimeString()}` : 'Never'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Total Spaces Tracked:</span>
              <span className="font-semibold text-slate-700">{status.dataCount}</span>
            </div>
            <div className="flex justify-between">
              <span>Active Data Source:</span>
              <span className="font-semibold text-slate-700">myHQ Internal API</span>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onManualSync()
                setShowDetails(false)
              }}
              disabled={status.isSyncing}
              className="flex-1 rounded-full bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              🔄 Sync Now
            </button>
            <button
              type="button"
              className="flex-1 rounded-full bg-white border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300"
            >
              View Logs →
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
