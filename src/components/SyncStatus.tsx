import React, { useState } from 'react'
import { RefreshCw, CheckCircle, AlertCircle, Clock } from 'lucide-react'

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

  const syncStatusColor = status.syncError ? 'bg-red-50' : 'bg-green-50'
  const syncStatusIcon = status.syncError ? (
    <AlertCircle className="w-4 h-4 text-red-600" />
  ) : (
    <CheckCircle className="w-4 h-4 text-green-600" />
  )
  const syncStatusText = status.syncError ? (
    <span className="text-red-600 text-xs font-semibold">{status.syncError}</span>
  ) : (
    <span className="text-green-600 text-xs font-semibold">
      Synced {getTimeAgo(status.lastSyncTime)} • {status.dataCount} spaces
    </span>
  )

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <div
        className={`${syncStatusColor} border border-slate-200 rounded-lg p-3 shadow-lg w-80 transition-all`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {status.isSyncing ? (
              <RefreshCw className="w-4 h-4 text-blue-600 animate-spin flex-shrink-0" />
            ) : (
              syncStatusIcon
            )}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-700 mb-1">
                Real-time Data Sync
              </p>
              {syncStatusText}
            </div>
          </div>

          <button
            onClick={() => {
              onManualSync()
              setShowDetails(false)
            }}
            disabled={status.isSyncing}
            className="flex-shrink-0 p-2 hover:bg-slate-100 rounded-lg disabled:opacity-50 transition-colors"
            title="Refresh now"
          >
            <RefreshCw
              className={`w-4 h-4 text-slate-600 ${status.isSyncing ? 'animate-spin' : ''}`}
            />
          </button>
        </div>

        {/* Expandable details */}
        {showDetails && (
          <div className="mt-3 pt-3 border-t border-slate-200 space-y-2 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Poll Interval:</span>
              <span className="font-semibold">5 seconds</span>
            </div>
            <div className="flex justify-between">
              <span>Data Count:</span>
              <span className="font-semibold">{status.dataCount} spaces</span>
            </div>
            <div className="flex justify-between">
              <span>Last Sync:</span>
              <span className="font-semibold">
                {status.lastSyncTime
                  ? new Date(status.lastSyncTime).toLocaleTimeString()
                  : 'Never'}
              </span>
            </div>
            {status.syncError && (
              <div className="mt-2 p-2 bg-red-100 rounded border border-red-300">
                <p className="text-red-700">{status.syncError}</p>
              </div>
            )}
          </div>
        )}

        {/* Toggle details button */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="mt-2 w-full text-xs text-slate-600 hover:text-slate-800 font-medium"
        >
          {showDetails ? 'Hide Details' : 'Show Details'}
        </button>
      </div>

      {/* Sync indicator pulse */}
      {!status.isSyncing && !status.syncError && (
        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
      )}
    </div>
  )
}
