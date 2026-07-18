import { useEffect, useState, useCallback, useRef } from 'react'
import { fetchCSVData, hasDataChanged } from '../utils/csvParser'
import { SHEETS_CONFIG } from '../utils/sheetsConfig'

export interface SyncStatus {
  isSyncing: boolean
  lastSyncTime: number | null
  syncError: string | null
  dataCount: number
}

interface UseDataSyncOptions {
  filePath: string
  pollInterval: number // milliseconds
  onDataUpdate?: (data: any[]) => void
  enabled?: boolean
}

/**
 * Custom hook for polling CSV data in real-time
 */
export function useDataSync({
  filePath,
  pollInterval = SHEETS_CONFIG.POLL_INTERVAL,
  onDataUpdate,
  enabled = true,
}: UseDataSyncOptions) {
  const [status, setStatus] = useState<SyncStatus>({
    isSyncing: false,
    lastSyncTime: null,
    syncError: null,
    dataCount: 0,
  })

  const [currentData, setCurrentData] = useState<any[]>([])
  const [lastSuccessfulData, setLastSuccessfulData] = useState<any[]>([])
  const currentDataRef = useRef<any[]>([])
  const retryTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    currentDataRef.current = currentData
  }, [currentData])

  const syncData = useCallback(async (attempt = 0) => {
    if (!enabled) return

    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current)
      retryTimeoutRef.current = null
    }

    setStatus((prev) => ({ ...prev, isSyncing: true, syncError: null }))

    try {
      const result = await fetchCSVData(filePath)
      const hasChanged = hasDataChanged(currentDataRef.current, result.spaces)

      setCurrentData(result.spaces)
      setLastSuccessfulData(result.spaces)

      if (hasChanged || currentDataRef.current.length === 0) {
        onDataUpdate?.(result.spaces)
      }

      console.log(`[v0] Data synced: ${result.rowCount} rows at ${new Date(result.timestamp).toLocaleTimeString()}`)

      setStatus({
        isSyncing: false,
        lastSyncTime: result.timestamp,
        syncError: null,
        dataCount: result.rowCount,
      })
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error'
      console.error('[v0] Sync failed:', errorMsg)

      if (attempt < SHEETS_CONFIG.MAX_RETRIES - 1) {
        retryTimeoutRef.current = setTimeout(() => {
          void syncData(attempt + 1)
        }, SHEETS_CONFIG.RETRY_DELAY)
        return
      }

      setStatus((prev) => ({
        ...prev,
        isSyncing: false,
        syncError: errorMsg,
      }))
    }
  }, [filePath, onDataUpdate, enabled])

  // Initial sync on mount
  useEffect(() => {
    if (!enabled) return

    void syncData()

    return () => {
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current)
      }
    }
  }, [syncData, enabled])

  // Set up polling interval
  useEffect(() => {
    if (!enabled) return

    const interval = window.setInterval(() => {
      void syncData()
    }, pollInterval)

    return () => window.clearInterval(interval)
  }, [pollInterval, syncData, enabled])

  return {
    status,
    currentData,
    lastSuccessfulData,
    syncNow: syncData,
  }
}
