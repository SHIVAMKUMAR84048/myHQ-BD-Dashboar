#!/usr/bin/env node
// Usage:
// node scripts/import_jurisdiction.js path/to/sheet.csv --col AM --idSlug slug

const fs = require('fs')
const path = require('path')
const Papa = require('papaparse')

const args = process.argv.slice(2)
if (args.length < 1) {
  console.error('Usage: node scripts/import_jurisdiction.js <csv-file> [--col AM] [--idKey slug|brand_name]')
  process.exit(1)
}

const csvPath = args[0]
const getArg = (name, fallback) => {
  const i = args.indexOf(name)
  if (i === -1) return fallback
  return args[i + 1]
}

const colLetter = getArg('--col', getArg('-c', null)) || 'AM'
const idKey = getArg('--idKey', getArg('-i', 'slug')) || 'slug'

// calculate zero-based index for Excel-like column letter
function colLetterToIndex(letter) {
  letter = letter.toUpperCase().replace(/[^A-Z]/g, '')
  let index = 0
  for (let i = 0; i < letter.length; i++) {
    index = index * 26 + (letter.charCodeAt(i) - 64)
  }
  return index - 1
}

const colIndex = colLetterToIndex(colLetter)

const raw = fs.readFileSync(csvPath, 'utf8')
const parsed = Papa.parse(raw, { skipEmptyLines: true })
if (parsed.errors && parsed.errors.length) {
  console.warn('CSV parse warnings/errors:', parsed.errors.slice(0,5))
}

const rows = parsed.data
if (!rows || rows.length === 0) {
  console.error('No rows parsed from CSV')
  process.exit(1)
}

// Determine header row: if first row contains the idKey header or known identifiers
let header = null
let dataStart = 1
const firstRow = rows[0]
if (firstRow.some(cell => String(cell).toLowerCase() === idKey.toLowerCase())) {
  header = firstRow
  dataStart = 1
} else {
  // No header detected; we'll treat every row as data and rely on column indexes
  header = null
  dataStart = 0
}

// Build map by idKey -> centreJurisdiction value from column index
const map = new Map()
for (let r = dataStart; r < rows.length; r++) {
  const row = rows[r]
  let idVal = ''
  if (header) {
    // find index of idKey in header
    const idIdx = header.findIndex(h => String(h).toLowerCase() === idKey.toLowerCase())
    if (idIdx !== -1) idVal = String(row[idIdx] || '').trim()
  } else {
    // try common slug column positions: 1st or 2nd
    idVal = String(row[0] || row[1] || '').trim()
  }
  const centreVal = String(row[colIndex] || '').trim()
  if (idVal) {
    map.set(idVal, centreVal)
  }
}

const spacesPath = path.join(__dirname, '..', 'src', 'data', 'spaces.json')
const spacesRaw = fs.readFileSync(spacesPath, 'utf8')
const spaces = JSON.parse(spacesRaw)

let updated = 0
for (const s of spaces) {
  const slug = s[idKey] || s['slug'] || s['brand_name']
  if (!slug) continue
  const match = map.get(String(slug)) || map.get(String(slug).trim())
  if (match) {
    s.centre_jurisdiction = match
    updated++
  }
}

const backupPath = spacesPath + '.bak'
fs.writeFileSync(backupPath, spacesRaw, 'utf8')
fs.writeFileSync(spacesPath, JSON.stringify(spaces, null, 2), 'utf8')

console.log(`Updated ${updated} spaces.centre_jurisdiction entries. Backup written to ${backupPath}`)
