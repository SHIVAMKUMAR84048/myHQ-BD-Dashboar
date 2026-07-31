import React from 'react'
import LeaseCliffTile from './LeaseCliffTile'
import PlanHeatmap from './PlanHeatmap'
import PieChart from './PieChart'
import { brandDistribution, agreementDistribution, brandBuckets } from '../lib/insights'
import SalesVelocity from './SalesVelocity'

interface InsightsPanelProps {
  spaces: any[]
}

export default function InsightsPanel({ spaces }: InsightsPanelProps) {
  const brands = brandBuckets(spaces)
  const agreements = agreementDistribution(spaces)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="col-span-1">
        <LeaseCliffTile spaces={spaces} />
      </div>

      <div className="col-span-2">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <PlanHeatmap spaces={spaces} />
          <div />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <div className="bg-white rounded-lg border border-border p-4">
            <p className="text-sm font-medium text-muted">Brand Distribution</p>
            <PieChart data={brands} size={140} />
          </div>

          <div className="bg-white rounded-lg border border-border p-4">
            <p className="text-sm font-medium text-muted">Agreement Types</p>
            <PieChart data={agreements} size={140} />
          </div>
        </div>
      </div>
    </div>
  )
}
