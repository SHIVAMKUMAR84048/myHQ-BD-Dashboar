import React from 'react'

interface PriceRangeSliderProps {
  min: number
  max: number
  valueMin: number
  valueMax: number
  onChange: (min: number, max: number) => void
  title?: string
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)

export default function PriceRangeSlider({
  min,
  max,
  valueMin,
  valueMax,
  onChange,
  title = 'Payout range - 1 yr',
}: PriceRangeSliderProps) {
  const handleMinChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextMin = Number(event.target.value)
    onChange(Math.min(nextMin, valueMax), valueMax)
  }

  const handleMaxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextMax = Number(event.target.value)
    onChange(valueMin, Math.max(nextMax, valueMin))
  }

  return (
    <div className="rounded-3xl border border-slate-300/40 bg-slate-950/90 p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3 text-sm font-semibold text-slate-200">
        <span>{title}</span>
        <span className="text-slate-400">{formatCurrency(valueMin)} - {formatCurrency(valueMax)}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] items-center">
        <label className="text-xs uppercase tracking-[0.16em] text-slate-400">Minimum</label>
        <span className="hidden sm:block text-slate-500">-</span>
        <label className="text-xs uppercase tracking-[0.16em] text-slate-400">Maximum</label>

        <div className="sm:col-span-1">
          <div className="relative rounded-2xl border border-slate-700 bg-slate-900/90 px-3 py-2 text-slate-100">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">₹</span>
            <input
              type="number"
              min={min}
              max={valueMax}
              step={500}
              value={valueMin}
              onChange={handleMinChange}
              className="w-full bg-transparent pl-7 text-sm font-semibold outline-none"
            />
          </div>
        </div>

        <div className="text-center text-slate-400 text-sm">to</div>

        <div className="sm:col-span-1">
          <div className="relative rounded-2xl border border-slate-700 bg-slate-900/90 px-3 py-2 text-slate-100">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">₹</span>
            <input
              type="number"
              min={valueMin}
              max={max}
              step={500}
              value={valueMax}
              onChange={handleMaxChange}
              className="w-full bg-transparent pl-7 text-sm font-semibold outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
