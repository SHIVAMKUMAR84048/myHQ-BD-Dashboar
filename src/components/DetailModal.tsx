import React from 'react'
import { X, Copy, CheckCircle, AlertCircle, MapPin, Globe, FileText } from 'lucide-react'
import { useFilterStore } from '../store'
import {
  formatPortalAddress,
  calculateDocTAT,
  checkLeaseCompliance,
  calculateRiskScore,
  getRiskLevel,
  buildPreVisitLink,
  isHttpUrl,
  resolveSpaceWebsiteUrl,
} from '../utils'

export default function DetailModal() {
  const { selectedSpace, detailModalOpen, setDetailModalOpen } = useFilterStore()
  const [copied, setCopied] = React.useState(false)

  if (!detailModalOpen || !selectedSpace) return null

  const portalAddress = formatPortalAddress(selectedSpace)
  const docTAT = calculateDocTAT(selectedSpace)
  const leaseCompliance = checkLeaseCompliance(selectedSpace)
  const riskScore = calculateRiskScore(selectedSpace)
  const riskLevel = getRiskLevel(riskScore)
  const preVisitLabel = (selectedSpace.pre_visit ?? '').toString().trim()
  const preVisitUrl = (selectedSpace.pre_visit_url ?? '').toString().trim()
  const preVisitLink = preVisitUrl && preVisitUrl !== 'NA' ? preVisitUrl : buildPreVisitLink(selectedSpace)
  const resolvedSpaceWebsiteUrl = resolveSpaceWebsiteUrl(selectedSpace)

  const stateJurisdiction =
    (selectedSpace as any).state_jurisdiction ||
    (selectedSpace as any).state_jurisdiciton ||
    (selectedSpace as any).state_jurisdicton ||
    null
  const centreJurisdiction =
    (selectedSpace as any).centre_jurisdiction ||
    (selectedSpace as any).centre_jurisdiciton ||
    (selectedSpace as any).centre_jurisdicton ||
    (selectedSpace as any).center_jurisdiction ||
    (selectedSpace as any).center_jurisdiciton ||
    (selectedSpace as any).center_jurisdicton ||
    null
  const policeStationField =
    (selectedSpace as any).police_station ||
    (selectedSpace as any).policeStation ||
    null
  const summaryJurisdiction = stateJurisdiction

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(portalAddress)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center md:justify-center"
      onClick={() => setDetailModalOpen(false)}
    >
      <div
        className="bg-white w-full md:w-2xl md:rounded-lg rounded-t-2xl max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-6 flex items-start justify-between gap-4">
          <div className="flex-1">
            <h2 className="text-2xl font-bold">{selectedSpace.brand_name}</h2>
            <p className="text-blue-100 text-sm mt-1">{selectedSpace.micromarket}</p>
          </div>
          <button
            onClick={() => setDetailModalOpen(false)}
            className="p-2 hover:bg-blue-500 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Risk Score */}
          <div className={`${riskLevel.bgColor} p-4 rounded-lg border border-border mb-6`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-foreground">Compliance Risk Score</h3>
                <p className={`text-sm mt-1 ${riskLevel.color} font-bold`}>
                  {(riskScore * 100).toFixed(0)}% - {riskLevel.level} Risk
                </p>
              </div>
              <div
                className={`${riskLevel.color} text-2xl font-bold`}
              >
                {(riskScore * 100).toFixed(0)}%
              </div>
            </div>
          </div>

          {/* Portal Address */}
          <div className="mb-6">
            <h3 className="font-semibold text-foreground mb-3">
              Portal-Formatted Address
            </h3>
            <div className="bg-slate-50 p-4 rounded-lg border border-border flex items-center justify-between gap-4">
              <code className="text-sm text-foreground flex-1">{portalAddress}</code>
              <button
                onClick={handleCopyAddress}
                className={`p-2 rounded-lg transition-colors flex-shrink-0 ${
                  copied
                    ? 'bg-green-100 text-green-600'
                    : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                }`}
                title="Copy to clipboard"
              >
                {copied ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <Copy className="w-5 h-5" />
                )}
              </button>
            </div>
            {copied && (
              <p className="text-sm text-green-600 mt-2">✓ Copied to clipboard</p>
            )}
          </div>

          {/* Documentation TAT */}
          <div className="mb-6">
            <h3 className="font-semibold text-foreground mb-3">Documentation TAT</h3>
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              {selectedSpace.documentation_tat && selectedSpace.documentation_tat !== 'NA' ? (
                <>
                  <p className="text-lg font-semibold text-blue-600 whitespace-pre-wrap">
                    {selectedSpace.documentation_tat}
                  </p>
                  <p className="text-sm text-blue-900 mt-2">
                    Estimated turnaround time for document delivery
                  </p>
                </>
              ) : (
                <>
                  <p className="text-2xl font-bold text-blue-600">{docTAT} days</p>
                  <p className="text-sm text-blue-900 mt-1">
                    Calculated turnaround time based on requirements
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Key Details */}
          <div className="mb-6">
            <h3 className="font-semibold text-foreground mb-3">Key Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted mb-1">Agreement Type</p>
                <p className="font-semibold text-foreground">
                  {selectedSpace.agreement_type}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted mb-1">Space Type</p>
                <p className="font-semibold text-foreground">
                  {selectedSpace.space_type}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted mb-1">Actual Duration</p>
                <p className="font-semibold text-foreground">
                  {selectedSpace.agreement_duration}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted mb-1">Website Duration</p>
                <p className="font-semibold text-foreground">
                  {selectedSpace.website_duration || 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted mb-1">Lease Expiry</p>
                <p className="font-semibold text-foreground">
                  {selectedSpace.lease_expiry_date || 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted mb-1">Activation Status</p>
                <p className="font-semibold text-foreground">
                  {selectedSpace.activation_status || 'N/A'}
                </p>
              </div>
            </div>
          </div>

          {/* Permanent Signage */}
          <div>
            <h3 className="font-semibold text-foreground mb-3">Permanent Signage</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted mb-1">Signboard Payout</p>
                <p className="font-semibold text-foreground">
                  ₹{selectedSpace.signboard_payout || 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted mb-1">Signboard Selling Price</p>
                <p className="font-semibold text-foreground">
                  ₹{selectedSpace.signboard_selling_price || 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted mb-1">Signage Material</p>
                <p className="font-semibold text-foreground">
                  {selectedSpace.material || 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg flex flex-col gap-2">
                <div>
                  <p className="text-xs text-muted mb-1">Signage Location</p>
                  <p className="font-semibold text-foreground">
                    {selectedSpace.signage_location || 'N/A'}
                  </p>
                </div>
                <a
                  href={isHttpUrl(String(selectedSpace.sample_image || '')) ? String(selectedSpace.sample_image) : undefined}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                    isHttpUrl(String(selectedSpace.sample_image || ''))
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  }`}
                  {...(!isHttpUrl(String(selectedSpace.sample_image || '')) && { 'aria-disabled': 'true' })}
                >
                  View sample image
                </a>
              </div>
            </div>
          </div>

          {/* Payout details removed from modal as requested */}

          {/* Allowed Services */}
          <div className="mb-6">
            <h3 className="font-semibold text-foreground mb-3">Allowed Services</h3>
            <div className="flex flex-wrap gap-2">
              {selectedSpace.allowed_services
                ?.split(',')
                .map((service: string, idx: number) => (
                  <span
                    key={idx}
                    className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium"
                  >
                    ✓ {service.trim()}
                  </span>
                ))}
            </div>
          </div>

          {/* Not Allowed Services */}
          <div className="mb-6">
            <h3 className="font-semibold text-foreground mb-3">Not Allowed Services</h3>
            <div className="flex flex-wrap gap-2">
              {selectedSpace.not_allowed_services
                ?.split(',')
                .map((service: string, idx: number) => (
                  <span
                    key={idx}
                    className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-full font-medium"
                  >
                    ✕ {service.trim()}
                  </span>
                )) || (
                  <span className="text-xs text-slate-500">None</span>
                )}
            </div>
          </div>

          {/* Stamp Paper & Documentation */}
          <div>
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Stamp Paper & Documentation
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted mb-1">Stamp Paper Required</p>
                <p className="font-semibold text-foreground">
                  {selectedSpace.stamp_paper_required || 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted mb-1">Stamp Paper Cost</p>
                <p className="text-lg font-bold text-foreground">
                  ₹{selectedSpace.stamp_paper_cost || 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted mb-1">Redocumentation Charge</p>
                <p className="text-lg font-bold text-foreground">
                  ₹{selectedSpace.redocumentation_charges || 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xs text-muted mb-1">Notarised Agreement</p>
                <p className="font-semibold text-foreground">
                  {selectedSpace.notarised_agreement || 'N/A'}
                </p>
              </div>
            </div>
          </div>

          
          {/* Full jurisdiction blocks from sheet */}
          <div className="mt-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-muted mb-2 font-semibold">State Jurisdiction</p>
                <pre className="whitespace-pre-wrap bg-slate-50 p-3 rounded-lg border border-slate-200 text-sm">
{stateJurisdiction || 'Not found'}
                </pre>
              </div>
              <div>
                <p className="text-xs text-muted mb-2 font-semibold">Centre Jurisdiction</p>
                <pre className="whitespace-pre-wrap bg-slate-50 p-3 rounded-lg border border-slate-200 text-sm">
{centreJurisdiction || 'Not found'}
                </pre>
              </div>
              <div>
                <p className="text-xs text-muted mb-2 font-semibold">Police Station Details</p>
                <pre className="whitespace-pre-wrap bg-slate-50 p-3 rounded-lg border border-slate-200 text-sm">
{policeStationField || 'Not found'}
                </pre>
              </div>
            </div>
          </div>

          {/* Links Section */}
          <div>
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Quick Links
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {/* myHQ Website Button */}
              {resolvedSpaceWebsiteUrl ? (
                <a
                  href={resolvedSpaceWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center justify-center gap-2 p-4 bg-blue-50 hover:bg-blue-100 rounded-xl border border-blue-200 transition-colors"
                >
                  <Globe className="w-6 h-6 text-blue-600" />
                  <span className="text-xs font-semibold text-blue-700 text-center">myHQ Website</span>
                </a>
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 p-4 bg-slate-100 rounded-xl border border-slate-200 opacity-50">
                  <Globe className="w-6 h-6 text-slate-400" />
                  <span className="text-xs font-semibold text-slate-500 text-center">myHQ Website</span>
                </div>
              )}

              {/* Pre Purchase Schedule Button */}
              {preVisitLabel && preVisitLabel !== 'NA' ? (
                /* Only render an anchor when the resolved link is an absolute http(s) URL. */
                preVisitLink && isHttpUrl(preVisitLink) ? (
                  <a
                    href={preVisitLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center justify-center gap-2 p-4 bg-indigo-50 hover:bg-indigo-100 rounded-xl border border-indigo-200 transition-colors"
                  >
                    <FileText className="w-6 h-6 text-indigo-600" />
                    <span className="text-xs font-semibold text-indigo-700 text-center">Pre Purchase Schedule</span>
                  </a>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 p-4 bg-indigo-50 rounded-xl border border-indigo-200">
                    <FileText className="w-6 h-6 text-indigo-600" />
                    <span className="text-xs font-semibold text-indigo-700 text-center">Pre Purchase Schedule</span>
                    <span className="text-[10px] text-slate-500 text-center">No schedule URL found in data</span>
                    <span className="text-[10px] text-slate-400 text-center">Raw value: {preVisitLabel}</span>
                  </div>
                )
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 p-4 bg-slate-100 rounded-xl border border-slate-200 opacity-50">
                  <FileText className="w-6 h-6 text-slate-400" />
                  <span className="text-xs font-semibold text-slate-500 text-center">Pre Purchase Schedule</span>
                </div>
              )}

              {/* View on Map Button */}
              <a
                href={`https://www.google.com/maps/search/${selectedSpace.brand_name}+${selectedSpace.city}+${selectedSpace.state}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center gap-2 p-4 bg-green-50 hover:bg-green-100 rounded-xl border border-green-200 transition-colors"
              >
                <MapPin className="w-6 h-6 text-green-600" />
                <span className="text-xs font-semibold text-green-700 text-center">View on Map</span>
              </a>
            </div>
          </div>

          {/* Close Button */}
          <button
            onClick={() => setDetailModalOpen(false)}
            className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-foreground font-semibold rounded-lg transition-colors mt-6"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
