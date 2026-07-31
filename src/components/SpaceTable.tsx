import React, { useState } from 'react'
import { Search, AlertCircle } from 'lucide-react'
import { useFilterStore } from '../store'
import {
  calculateRiskScore,
  getRiskLevel,
  formatPayout,
  getAlertBadges,
} from '../utils'

interface Space {
  [key: string]: any
}

interface SpaceTableProps {
  spaces: Space[]
}

export default function SpaceTable({ spaces }: SpaceTableProps) {
  const { setSelectedSpace, setDetailModalOpen, setSearchTerm, searchTerm, selectedPlans } =
    useFilterStore()
  const [sortBy, setSortBy] = useState<'payout' | 'name'>('payout')

  const selectedPlan = selectedPlans[0] ?? 'MA'
  const payoutKey = `payout_1yr_${selectedPlan.toLowerCase()}`
  const websitePriceKey = (year: number) =>
    `website_price_${year}yr_${selectedPlan.toLowerCase()}`

  // Sort spaces
  const sortedSpaces = [...spaces].sort((a, b) => {
    if (sortBy === 'payout') {
      const payoutA = Number(a[payoutKey]) || 0
      const payoutB = Number(b[payoutKey]) || 0
      return payoutB - payoutA
    } else {
      return a.brand_name.localeCompare(b.brand_name)
    }
  })

  const handleRowClick = (space: Space) => {
    setSelectedSpace(space)
    setDetailModalOpen(true)
  }

  const formatPrice = (value: any) => {
    if (value === null || value === undefined || value === 0) return 'NA'
    return `₹${value.toLocaleString()}`
  }

  return (
    <div className="space-y-4">
      {/* Search & Controls */}
      <div className="bg-gradient-to-br from-blue-100 to-blue-50 rounded-3xl border-2 border-blue-300 p-6 shadow-lg ring-2 ring-blue-200 ring-offset-2">
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-blue-600 font-bold" />
            <input
              type="text"
              placeholder="Search by space, location, or MA/GST/CR payout"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-14 pr-4 py-4 border-2 border-blue-300 bg-white text-slate-900 font-medium rounded-2xl shadow-md outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-300"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-5 py-4 border-2 border-blue-300 rounded-2xl bg-white text-slate-900 font-medium shadow-md outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-300"
          >
            <option value="payout">Sort by Payout</option>
            <option value="name">Sort by Name</option>
          </select>
        </div>
        <p className="text-sm font-semibold text-blue-700 mt-4">
          Showing {sortedSpaces.length} of {sortedSpaces.length + (spaces.length === 0 ? 1 : 0)} spaces
        </p>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto min-w-0">
          <table className="min-w-[1500px] text-sm border-separate border-spacing-0">
            <thead className="bg-slate-50 border-b border-border">
              <tr>
                <th className="sticky left-0 z-20 px-6 py-4 text-left font-semibold text-foreground bg-slate-50 border-r border-border">
                  Space Name
                </th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">
                  Location
                </th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">
                  Agreement Type
                </th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">
                  Status
                </th>
                <th colSpan={3} className="px-6 py-4 text-center font-semibold text-foreground bg-blue-50">
                  Payout (1 Year)
                </th>
                <th colSpan={3} className="px-6 py-4 text-center font-semibold text-foreground bg-emerald-50">
                  Website Price (1 Year)
                </th>
                <th colSpan={3} className="px-6 py-4 text-center font-semibold text-foreground bg-cyan-50">
                  Website Price (2 Years)
                </th>
                <th colSpan={3} className="px-6 py-4 text-center font-semibold text-foreground bg-lime-50">
                  Website Price (3 Years)
                </th>
                <th className="px-6 py-4 text-center font-semibold text-foreground">
                  Action
                </th>
              </tr>
              <tr>
                <th colSpan={4} className="px-6 py-2 text-left font-semibold text-foreground bg-gray-50"></th>
                <th className="px-6 py-2 text-center text-xs font-semibold text-slate-600 bg-blue-50">MA</th>
                <th className="px-6 py-2 text-center text-xs font-semibold text-slate-600 bg-blue-50">GST</th>
                <th className="px-6 py-2 text-center text-xs font-semibold text-slate-600 bg-blue-50">CR</th>
                <th className="px-6 py-2 text-center text-xs font-semibold text-slate-600 bg-emerald-50">MA</th>
                <th className="px-6 py-2 text-center text-xs font-semibold text-slate-600 bg-emerald-50">GST</th>
                <th className="px-6 py-2 text-center text-xs font-semibold text-slate-600 bg-emerald-50">CR</th>
                <th className="px-6 py-2 text-center text-xs font-semibold text-slate-600 bg-cyan-50">MA</th>
                <th className="px-6 py-2 text-center text-xs font-semibold text-slate-600 bg-cyan-50">GST</th>
                <th className="px-6 py-2 text-center text-xs font-semibold text-slate-600 bg-cyan-50">CR</th>
                <th className="px-6 py-2 text-center text-xs font-semibold text-slate-600 bg-lime-50">MA</th>
                <th className="px-6 py-2 text-center text-xs font-semibold text-slate-600 bg-lime-50">GST</th>
                <th className="px-6 py-2 text-center text-xs font-semibold text-slate-600 bg-lime-50">CR</th>
                <th className="px-6 py-2 text-center text-xs font-semibold text-foreground bg-gray-50"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {sortedSpaces.length === 0 ? (
                <tr>
                  <td colSpan={17} className="px-6 py-12 text-center text-muted">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No spaces found matching your filters.</p>
                  </td>
                </tr>
              ) : (
                sortedSpaces.map((space, idx) => {
                  const alerts = getAlertBadges(space)
                  const statusBg =
                    space.status === 'Live' ? 'bg-green-100' : 'bg-slate-100'
                  const statusColor =
                    space.status === 'Live' ? 'text-green-700' : 'text-slate-600'

                  return (
                    <tr
                      key={idx}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => handleRowClick(space)}
                    >
                      <td className="sticky left-0 z-10 bg-white px-6 py-4 font-medium text-foreground border-r border-border">
                        <div className="max-w-xs">
                          <p className="truncate">{space.brand_name}</p>
                          <p className="text-xs text-muted truncate">
                            {space.slug}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">
                        <p>{space.micromarket}</p>
                        <p className="text-xs text-muted">{space.city}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">
                        {space.agreement_type}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`${statusBg} ${statusColor} text-xs font-semibold px-3 py-1 rounded-full`}
                        >
                          {space.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center text-sm font-medium text-foreground bg-blue-50">
                        {formatPrice(space.payout_1yr_ma)}
                      </td>
                      <td className="px-6 py-4 text-center text-sm font-medium text-foreground bg-blue-50">
                        {formatPrice(space.payout_1yr_gst)}
                      </td>
                      <td className="px-6 py-4 text-center text-sm font-medium text-foreground bg-blue-50">
                        {formatPrice(space.payout_1yr_cr)}
                      </td>
                      <td className="px-6 py-4 text-center text-sm font-medium text-foreground bg-emerald-50">
                        {formatPrice(space.website_price_1yr_ma)}
                      </td>
                      <td className="px-6 py-4 text-center text-sm font-medium text-foreground bg-emerald-50">
                        {formatPrice(space.website_price_1yr_gst)}
                      </td>
                      <td className="px-6 py-4 text-center text-sm font-medium text-foreground bg-emerald-50">
                        {formatPrice(space.website_price_1yr_cr)}
                      </td>
                      <td className="px-6 py-4 text-center text-sm font-medium text-foreground bg-cyan-50">
                        {formatPrice(space.website_price_2yr_ma)}
                      </td>
                      <td className="px-6 py-4 text-center text-sm font-medium text-foreground bg-cyan-50">
                        {formatPrice(space.website_price_2yr_gst)}
                      </td>
                      <td className="px-6 py-4 text-center text-sm font-medium text-foreground bg-cyan-50">
                        {formatPrice(space.website_price_2yr_cr)}
                      </td>
                      <td className="px-6 py-4 text-center text-sm font-medium text-foreground bg-lime-50">
                        {formatPrice(space.website_price_3yr_ma)}
                      </td>
                      <td className="px-6 py-4 text-center text-sm font-medium text-foreground bg-lime-50">
                        {formatPrice(space.website_price_3yr_gst)}
                      </td>
                      <td className="px-6 py-4 text-center text-sm font-medium text-foreground bg-lime-50">
                        {formatPrice(space.website_price_3yr_cr)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleRowClick(space)
                          }}
                          className="text-blue-600 hover:text-blue-700 font-semibold text-sm"
                        >
                          View →
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
