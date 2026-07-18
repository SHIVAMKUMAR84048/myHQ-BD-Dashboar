/**
 * Calculate Compliance Risk Score (Ri) based on space attributes
 * Returns a score between 0 (Low) and 1 (High Risk)
 */
export function calculateRiskScore(space: any): number {
  let score = 0.3; // Base score

  // Check lease expiry - if expired or within 3 months, high risk
  if (space.lease_expiry_date) {
    const expiryDate = new Date(space.lease_expiry_date)
    const today = new Date()
    const daysUntilExpiry = (expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    
    if (daysUntilExpiry < 0) {
      score += 0.4 // Expired lease = high risk
    } else if (daysUntilExpiry < 90) {
      score += 0.3 // 3 months warning
    }
  }

  // Check for offline activation status
  if (space.special_note && space.special_note.toLowerCase().includes('offline')) {
    score += 0.2
  }

  // Check for restricted verticals - if many are restricted
  if (space.not_allowed_services) {
    const restrictedCount = (space.not_allowed_services.match(/,/g) || []).length
    if (restrictedCount > 8) {
      score += 0.15
    }
  }

  // Check agreement type - Service Agreements have more risk
  if (space.agreement_type === 'Service Agreement') {
    score += 0.1
  }

  return Math.min(score, 1) // Cap at 1
}

/**
 * Get risk level and color based on risk score
 */
export function getRiskLevel(score: number): {
  level: 'Low' | 'Medium' | 'High'
  color: string
  bgColor: string
} {
  if (score < 0.4) {
    return { level: 'Low', color: 'text-green-600', bgColor: 'bg-green-50' }
  } else if (score < 0.7) {
    return { level: 'Medium', color: 'text-amber-600', bgColor: 'bg-amber-50' }
  } else {
    return { level: 'High', color: 'text-red-600', bgColor: 'bg-red-50' }
  }
}

/**
 * Format payout value - handles branded spaces with variable payout
 */
export function formatPayout(payoutValue: any, brandName: string): string {
  if (!payoutValue) return 'N/A'
  
  // Handle string values like "30% of 18k i.e 12600"
  if (typeof payoutValue === 'string') {
    if (payoutValue.includes('Offline')) {
      return '⚠️ Offline Activation'
    }
    if (payoutValue.includes('%')) {
      return payoutValue
    }
  }

  // Branded spaces with variable payout
  if (brandName && ['WeWork', 'Regus', 'Awfis'].some(b => brandName.includes(b))) {
    return '70% Variable'
  }

  return `₹${payoutValue}` || 'N/A'
}

/**
 * Parse address for GST portal format
 */
export function formatPortalAddress(space: any): string {
  const parts = [
    space.brand_name,
    space.micromarket,
    space.city,
    space.state,
  ].filter(Boolean)
  
  return parts.join(', ')
}

/**
 * Calculate documentation TAT (Turnaround Time)
 */
export function calculateDocTAT(space: any): number {
  // Base TAT = 7 days
  let tat = 7

  // Add days for stamp paper requirement
  if (space.stamp_paper_required === 'Yes') {
    tat += 3
  }

  // Add days if notarization needed
  if (space.notarised_agreement === 'Yes') {
    tat += 2
  }

  // Add redocumentation charges time
  if (space.redocumentation_charges > 0) {
    tat += Math.ceil(space.redocumentation_charges / 1000) // 1 day per 1000 in charges
  }

  return tat
}

function buildGmailWebComposeLink(to: string, cc: string, subject: string, body: string): string {
  const params = new URLSearchParams()
  params.set('view', 'cm')
  params.set('fs', '1')
  params.set('to', to)
  if (cc) params.set('cc', cc)
  if (subject) params.set('su', subject)
  if (body) params.set('body', body)
  return `https://mail.google.com/mail/?${params.toString()}`
}
export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}
function buildVirtualOfficeSlug(space: any): string | null {
  const slugFromData = (space?.slug ?? '').toString().trim()
  if (slugFromData) {
    return slugFromData.replace(/^\/+|\/+$/g, '').replace(/\s+/g, '-')
  }

  const brandName = (space?.brand_name ?? '').toString().trim()
  if (!brandName) return null

  const normalized = brandName
    .toLowerCase()
    .replace(/&/g, '--')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]+/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')

  return normalized || null
}

export function resolveSpaceWebsiteUrl(space: any): string | null {
  const rawValue = [space?.space_url, space?.website_url, space?.url]
    .find((value) => typeof value === 'string' && value.trim())

  if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim()
    if (!trimmed || trimmed === 'NA') return null

    const hyperlinkMatch = trimmed.match(/^=\s*HYPERLINK\s*\(\s*["']([^"']+)["']\s*(?:,\s*["']([^"']*)["'])?\s*\)\s*$/i)
    if (hyperlinkMatch) return hyperlinkMatch[1]

    if (isHttpUrl(trimmed)) return trimmed

    if (!['myhq website', 'myhq space website'].includes(trimmed.toLowerCase())) {
      return trimmed
    }
  }

  const sanitizedSlug = buildVirtualOfficeSlug(space)
  if (!sanitizedSlug) return null

  return `https://myhq.in/virtual-office/${sanitizedSlug}`
}

export function buildPreVisitLink(space: any): string | null {
  const rawValue = (space.pre_visit ?? '').toString().trim()
  if (!rawValue || rawValue === 'NA') return null

  const directUrlField = (space.pre_visit_url ?? '').toString().trim()
  if (directUrlField && directUrlField !== 'NA') {
    try {
      const url = new URL(directUrlField)
      if (url.protocol === 'http:' || url.protocol === 'https:') {
        return url.href
      }
    } catch {
      // If pre_visit_url is not a valid URL, fall back to rawValue handling
    }
  }

  // If the stored value is already a full URL, use it directly.
  try {
    const url = new URL(rawValue)
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return url.href
    }
  } catch {
    // Not a raw URL, fall back to building one from row fields
  }

  const to = (space.space_email ?? '').toString().trim()
  if (!to) return null

  const searchFields = [space.space_source, space.brand_name, space.slug]
    .map((value) => (value ?? '').toString().toLowerCase())
    .join(' ')
  const cc = searchFields.includes('wework')
    ? 'contactwwvo@myhqin.zohodesk.com'
    : 'supportvo@myhq.in'

  const subject = `Pre-Visit Inquiry #8-328${space.brand_name || space.slug || ''}`.trim()
  const bodyLines = [
    'Hi Team,',
    '',
    'I hope you\'re doing well.',
    '',
    'Please find the pre-visit schedule below:',
    '',
    '**Pre-Visit Schedule**',
    '',
    '**Visit Details**',
    'Date: [Date]',
    'Time: [Time]',
    '',
    '**Client Details**',
    'Client Name: [Client Name]',
    'Company Name: [Company Name]',
    'Number of Visitors: [No. of Visitors]',
    'Point of Contact: [Name & Phone Number]',
    'Purpose of Visit: [Purpose]',
    '',
    'Kindly confirm if the above schedule works for your team.',
    '',
    'Looking forward to your confirmation.',
    '',
    'Best regards,',
  ]

  return buildGmailWebComposeLink(to, cc, subject, bodyLines.join('\r\n'))
}

/**
 * Check lease compliance - is agreement duration safe?
 */
export function checkLeaseCompliance(space: any): {
  compliant: boolean
  message: string
} {
  if (!space.lease_expiry_date || !space.agreement_duration) {
    return { compliant: true, message: 'No lease data' }
  }

  const expiryDate = new Date(space.lease_expiry_date)
  const today = new Date()
  
  // Extract months from agreement_duration (e.g., "11 months 29 days")
  const monthMatch = space.agreement_duration.match(/(\d+)\s*months?/)
  const months = monthMatch ? parseInt(monthMatch[1]) : 12

  const agreementEndDate = new Date(today)
  agreementEndDate.setMonth(agreementEndDate.getMonth() + months)

  if (agreementEndDate > expiryDate) {
    return {
      compliant: false,
      message: `Agreement extends beyond lease expiry (${expiryDate.toLocaleDateString()})`,
    }
  }

  return { compliant: true, message: 'Lease compliant for agreement duration' }
}

/**
 * Get alert badges for a space
 */
export function getAlertBadges(space: any): string[] {
  const alerts: string[] = []

  // KYC alerts
  if (space.stamp_paper_required === 'Yes' && space.notarised_agreement === 'Yes') {
    alerts.push('Manual KYC Required')
  }

  // Offline activation
  if (space.activation_status?.toLowerCase() === 'offline' || 
      space.special_note?.toLowerCase().includes('offline')) {
    alerts.push('Offline Activation')
  }

  // Lease expiry warnings
  if (space.lease_expiry_date) {
    const expiryDate = new Date(space.lease_expiry_date)
    const today = new Date()
    const daysUntilExpiry = (expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)

    if (daysUntilExpiry < 0) {
      alerts.push('Lease Expired')
    } else if (daysUntilExpiry < 90) {
      alerts.push('Lease Expires Soon')
    }
  }

  // Restricted verticals
  if (space.not_allowed_services) {
    const restrictedCount = (space.not_allowed_services.match(/,/g) || []).length
    if (restrictedCount > 8) {
      alerts.push('Many Restricted Services')
    }
  }

  return alerts
}
