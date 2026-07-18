/**
 * CSV Parser Utility for real-time data synchronization
 */

export interface ParsedCSVData {
  spaces: any[]
  timestamp: number
  rowCount: number
}

function normalizeCellValue(value: unknown): unknown {
  if (typeof value !== 'string') return value

  const trimmed = value.trim()
  if (!trimmed) return value

  const hyperlinkMatch = trimmed.match(/^=\s*HYPERLINK\s*\(\s*["']([^"']+)["']\s*(?:,\s*["']([^"']*)["'])?\s*\)\s*$/i)
  if (hyperlinkMatch) {
    return hyperlinkMatch[1]
  }

  return value
}

function parseCSVRows(csvText: string): string[][] {
  const rows: string[][] = []
  let currentRow: string[] = []
  let currentField = ''
  let inQuotes = false

  for (let index = 0; index < csvText.length; index += 1) {
    const char = csvText[index]
    const nextChar = csvText[index + 1]

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentField += '"'
        index += 1
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === ',' && !inQuotes) {
      currentRow.push(currentField)
      currentField = ''
      continue
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        index += 1
      }
      currentRow.push(currentField)
      if (currentRow.some((value) => value.length > 0)) {
        rows.push(currentRow)
      }
      currentRow = []
      currentField = ''
      continue
    }

    currentField += char
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField)
    if (currentRow.some((value) => value.length > 0)) {
      rows.push(currentRow)
    }
  }

  return rows
}

const canonicalHeaderMap: Record<string, string> = {
  state_jurisdiction: 'state_jurisdiction',
  state_jurisdiciton: 'state_jurisdiction',
  state_jurisdicton: 'state_jurisdiction',
  centre_jurisdiction: 'centre_jurisdiction',
  centre_jurisdiciton: 'centre_jurisdiction',
  centre_jurisdicton: 'centre_jurisdiction',
  center_jurisdiction: 'centre_jurisdiction',
  center_jurisdiciton: 'centre_jurisdiction',
  center_jurisdicton: 'centre_jurisdiction',
  police_station: 'police_station',
  signage_loacation: 'signage_location',
  policestation: 'police_station',
  'police station': 'police_station',
}

export function parseCSV(csvText: string): any[] {
  const rows = parseCSVRows(csvText)
  if (!rows.length) return []

  const headers = rows[0].map((header) => {
    const normalizedHeader = header
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')

    return canonicalHeaderMap[normalizedHeader] || normalizedHeader || 'field'
  })

  return rows.slice(1).map((row) => {
    const normalizedRow: Record<string, unknown> = {}
    headers.forEach((header, index) => {
      const value = row[index] ?? ''
      const normalizedValue = normalizeCellValue(value)
      normalizedRow[header] = normalizedValue === undefined || normalizedValue === null || normalizedValue === '' ? 'NA' : normalizedValue
    })
    return normalizedRow
  })
}

function normalizeGoogleSheetUrl(filePath: string): string {
  try {
    if (filePath.includes('/pub?') || filePath.includes('&output=csv')) {
      return filePath
    }

    const url = new URL(filePath)
    if (url.hostname.endsWith('docs.google.com') && url.pathname.includes('/spreadsheets/')) {
      const pathSegments = url.pathname.split('/').filter(Boolean)
      const idIndex = pathSegments.indexOf('d')
      const spreadsheetId = idIndex >= 0 ? pathSegments[idIndex + 1] : null
      const gidFromQuery = url.searchParams.get('gid')
      const gidFromHash = url.hash.match(/gid=(\d+)/)?.[1]
      const gid = gidFromQuery || gidFromHash || '0'
      if (spreadsheetId) {
        return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${gid}`
      }
    }
  } catch (error) {
    console.warn('[v0] Failed to normalize Google Sheet URL:', error)
  }

  return filePath
}

function buildRequestUrl(filePath: string): string {
  const normalizedPath = normalizeGoogleSheetUrl(filePath)
  const isGoogleSheetsUrl = /docs\.google\.com\/spreadsheets/i.test(normalizedPath)

  if (!isGoogleSheetsUrl) {
    return normalizedPath
  }

  const separator = normalizedPath.includes('?') ? '&' : '?'
  return `${normalizedPath}${separator}cachebust=${Date.now()}`
}

export async function fetchCSVData(filePath: string): Promise<ParsedCSVData> {
  const requestUrl = buildRequestUrl(filePath)

  try {
    console.log('[v0] Fetching CSV from', requestUrl)
    const response = await fetch(requestUrl, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch CSV: ${response.statusText}`)
    }

    const csvText = await response.text()
    let spaces = parseCSV(csvText)
    spaces = spaces.filter((row) => !Object.values(row).every((val) => val === 'NA'))

    console.log(`[v0] Fetched and normalized ${spaces.length} data rows from CSV`)

    return {
      spaces,
      timestamp: Date.now(),
      rowCount: spaces.length,
    }
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('CORS error: Make sure the Google Sheet is published to web (File → Share → Publish to web → CSV)')
    }

    console.error('[v0] CSV fetch error:', error)
    throw error
  }
}

export function hasDataChanged(oldData: any[], newData: any[]): boolean {
  if (oldData.length !== newData.length) return true

  for (let i = 0; i < oldData.length; i++) {
    const oldItem = JSON.stringify(oldData[i])
    const newItem = JSON.stringify(newData[i])
    if (oldItem !== newItem) return true
  }

  return false
}
