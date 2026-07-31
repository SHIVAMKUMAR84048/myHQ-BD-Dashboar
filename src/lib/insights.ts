// Lightweight insights utilities for dashboard widgets
export function parsePrice(val: any): number {
  if (val === null || val === undefined) return NaN
  const n = Number(String(val).replace(/[^0-9.-]+/g, ''))
  return Number.isFinite(n) ? n : NaN
}

export function daysUntil(dateStr: string | null): number | null {
  if (!dateStr) return null
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return null
  const today = new Date()
  const diff = Math.ceil((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  return diff
}

export function findMostUrgentLease(spaces: any[]) {
  let best: any = null
  spaces.forEach((s) => {
    const days = daysUntil(s.lease_expiry_date || null)
    if (days === null) return
    if (days < 0) return // expired - skip for "urgent" (could be added separately)
    if (!best || days < best.days) best = { space: s, days }
  })
  return best
}

export function detectRevenueLeaks(spaces: any[], thresholdPct = 0.25) {
  const leaks: any[] = []
  let totalMonthlyUpside = 0
  spaces.forEach((s) => {
    const website = parsePrice(s.website_price_1yr_ma)
    const payout = parsePrice(s.payout_1yr_ma)
    if (!Number.isFinite(website) || !Number.isFinite(payout) || website <= 0) return
    if (payout < website * (1 - thresholdPct)) {
      const annualUpside = website - payout
      totalMonthlyUpside += annualUpside / 12
      leaks.push({ space: s, website, payout, pctGap: (website - payout) / website })
    }
  })
  return { count: leaks.length, totalMonthlyUpside: Math.round(totalMonthlyUpside), leaks }
}

export function planConsistency(spaces: any[]) {
  const live = spaces.filter((s) => s.status === 'Live')
  const total = live.length
  if (total === 0) return { total: 0, consistent: 0, missing: [] }
  let consistent = 0
  const missing: any[] = []
  live.forEach((s) => {
    const one = parsePrice(s.website_price_1yr_ma)
    const two = parsePrice(s.website_price_2yr_ma)
    const three = parsePrice(s.website_price_3yr_ma)
    if (Number.isFinite(one) && one > 0 && Number.isFinite(two) && two > 0 && Number.isFinite(three) && three > 0) {
      consistent += 1
    } else {
      missing.push(s)
    }
  })
  return { total, consistent, percent: Math.round((consistent / total) * 100), missing }
}

export function missingPlansByCity(spaces: any[]) {
  const map: Record<string, { missing3yr: number; total: number }> = {}
  spaces.forEach((s) => {
    const city = s.city || 'Unknown'
    if (!map[city]) map[city] = { missing3yr: 0, total: 0 }
    map[city].total += 1
    const three = parsePrice(s.website_price_3yr_ma)
    if (!Number.isFinite(three) || three <= 0) map[city].missing3yr += 1
  })
  return map
}

export function detectSyncErrors(spaces: any[]) {
  const errors: any[] = []
  spaces.forEach((s) => {
    const gst = s.payout_1yr_gst
    const website = s.website_price_1yr_ma
    if (gst === 'NA' || gst === 'na' || gst === 'N/A' || gst === null) {
      errors.push({ space: s, issue: 'GST NA' })
    }
    if (!website || Number.isNaN(Number(website)) || Number(website) === 0) {
      errors.push({ space: s, issue: 'Website price missing' })
    }
  })
  return errors
}

export function brandDistribution(spaces: any[], topN = 6) {
  const map: Record<string, number> = {}
  spaces.forEach((s) => {
    const b = (s.brand_name || 'Unknown').trim() || 'Unknown'
    map[b] = (map[b] || 0) + 1
  })
  const items = Object.entries(map).sort((a, b) => b[1] - a[1])
  const top = items.slice(0, topN)
  const others = items.slice(topN).reduce((acc, [, v]) => acc + v, 0)
  const result = top.map(([k, v]) => ({ label: k, value: v }))
  if (others > 0) result.push({ label: 'Other', value: others })
  return result
}

export function brandBuckets(spaces: any[]) {
  // Map only to requested buckets; any unmatched brands are classified as 'Non Branded'
  const aliases: Record<string, string[]> = {
    Awfis: ['awfis', 'awfiis'],
    Altf: ['altf'],
    WeWork: ['wework'],
    Smartworks: ['smartworks'],
    Indiqube: ['indiqube'],
  }

  const buckets: Record<string, number> = {
    Awfis: 0,
    Altf: 0,
    WeWork: 0,
    Smartworks: 0,
    Indiqube: 0,
    'Non Branded': 0,
  }

  spaces.forEach((s) => {
    const brandText = (String((s as any).brand_name || '') + ' ' + String((s as any).space_source || ''))
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')

    let matched = false
    Object.entries(aliases).forEach(([key, vals]) => {
      if (matched) return
      vals.forEach((alias) => {
        if (brandText.includes(alias)) {
          buckets[key] += 1
          matched = true
        }
      })
    })

    if (!matched) {
      // Follow the app's filter logic: treat unmatched as Non Branded
      buckets['Non Branded'] += 1
    }
  })

  return Object.entries(buckets).map(([label, value]) => ({ label, value }))
}

export function agreementDistribution(spaces: any[]) {
  const map: Record<string, number> = {}
  spaces.forEach((s) => {
    const a = (s.agreement_type || 'Unknown').trim() || 'Unknown'
    map[a] = (map[a] || 0) + 1
  })
  return Object.entries(map).map(([label, value]) => ({ label, value }))
}

export function durationPlanBreakdown(spaces: any[]) {
  const two = { total: 0, plans: { MA: 0, GST: 0, CR: 0 } }
  const three = { total: 0, plans: { MA: 0, GST: 0, CR: 0 } }

  spaces.forEach((s) => {
    const two_ma = parsePrice(s.website_price_2yr_ma)
    const two_gst = parsePrice(s.website_price_2yr_gst)
    const two_cr = parsePrice(s.website_price_2yr_cr)
    const hasTwo = [two_ma, two_gst, two_cr].some((v) => Number.isFinite(v) && v > 0)
    if (hasTwo) {
      two.total += 1
      if (Number.isFinite(two_ma) && two_ma > 0) two.plans.MA += 1
      if (Number.isFinite(two_gst) && two_gst > 0) two.plans.GST += 1
      if (Number.isFinite(two_cr) && two_cr > 0) two.plans.CR += 1
    }

    const three_ma = parsePrice(s.website_price_3yr_ma)
    const three_gst = parsePrice(s.website_price_3yr_gst)
    const three_cr = parsePrice(s.website_price_3yr_cr)
    const hasThree = [three_ma, three_gst, three_cr].some((v) => Number.isFinite(v) && v > 0)
    if (hasThree) {
      three.total += 1
      if (Number.isFinite(three_ma) && three_ma > 0) three.plans.MA += 1
      if (Number.isFinite(three_gst) && three_gst > 0) three.plans.GST += 1
      if (Number.isFinite(three_cr) && three_cr > 0) three.plans.CR += 1
    }
  })

  return { two, three }
}
