import React from 'react'

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const angleRad = ((angleDeg - 90) * Math.PI) / 180.0
  return { x: cx + r * Math.cos(angleRad), y: cy + r * Math.sin(angleRad) }
}

function arcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle)
  const end = polarToCartesian(cx, cy, r, startAngle)
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1'
  return [`M ${cx} ${cy}`, `L ${start.x} ${start.y}`, `A ${r} ${r} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`, 'Z'].join(' ')
}

export default function PieChart({ data, size = 160 }: { data: { label: string; value: number }[]; size?: number }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1
  let angle = 0
  const cx = size / 2
  const cy = size / 2
  const r = size / 2 - 4

  const colors = ['#4f46e5', '#06b6d4', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#64748b']

  return (
    <div className="flex items-center gap-4">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {data.map((d, i) => {
          const start = angle
          const sliceAngle = (d.value / total) * 360
          const end = start + sliceAngle
          const path = arcPath(cx, cy, r, start, end)
          angle = end
          return <path key={i} d={path} fill={colors[i % colors.length]} stroke="#fff" strokeWidth={1} />
        })}
      </svg>
      <div className="flex flex-col text-sm">
        {data.map((d, i) => (
          <div key={i} className="flex items-center gap-2">
            <span style={{ background: colors[i % colors.length] }} className="w-3 h-3 inline-block rounded-sm" />
            <span className="text-xs text-muted">{d.label} ({d.value})</span>
          </div>
        ))}
      </div>
    </div>
  )
}
