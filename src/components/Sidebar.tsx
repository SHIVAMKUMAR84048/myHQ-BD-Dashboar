import React from 'react'
import { BarChart3, Search, ChevronDown } from 'lucide-react'
import { useFilterStore } from '../store'
import PriceRangeSlider from './PriceRangeSlider'

interface SidebarProps {
  spaces: any[]
}

export default function Sidebar({ spaces }: SidebarProps) {
  const {
    selectedCity,
    setSelectedCity,
    selectedMicromarket,
    setSelectedMicromarket,
    selectedAgreementType,
    setSelectedAgreementType,
    selectedStatus,
    setSelectedStatus,
    selectedPlans,
    setSelectedPlans,
    priceRangeMin,
    priceRangeMax,
    setPriceRange,
    websitePriceRangeMin,
    websitePriceRangeMax,
    setWebsitePriceRange,
    selectedDuration,
    setSelectedDuration,
    selectedBrand,
    setSelectedBrand,
    clearFilters,
  } = useFilterStore()
  const sidebarRef = React.useRef<HTMLDivElement | null>(null)
  const [openDropdown, setOpenDropdown] = React.useState<string | null>(null)
  const [brandAlpha, setBrandAlpha] = React.useState<string>('')
  const [cityAlpha, setCityAlpha] = React.useState<string>('')
  const [microAlpha, setMicroAlpha] = React.useState<string>('')

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        setOpenDropdown(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])
  const planOptions: Array<'MA' | 'GST' | 'CR'> = ['MA', 'GST', 'CR']
  const tenureOptions = [
    { value: '11', label: '11 months' },
    { value: '12', label: '12 months' },
    { value: '24', label: '24 months' },
    { value: '36', label: '36 months' },
  ]

  // Get unique values for filters
  const cities = Array.from(
    new Set(spaces.map((s) => s.city).filter((city) => city && city !== 'NA'))
  )
  const micromarkets = Array.from(
    new Set(
      spaces
        .filter((s) => selectedCity.length === 0 || selectedCity.includes(s.city))
        .map((s) => s.micromarket)
        .filter((market) => market && market !== 'NA')
    )
  )
  const agreementTypes = Array.from(
    new Set(
      spaces
        .map((s) => s.agreement_type)
        .filter((type) => type && type !== 'NA')
    )
  )
  const statuses = Array.from(
    new Set(spaces.map((s) => s.status).filter((status) => status && status !== 'NA'))
  )
  const brandOptions = ['ALL', 'wework', 'awfiis', 'innov8', 'AltF', 'Smartworks', 'Indiqube', 'Non Branded']

  const alphaChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

  return (
    <div ref={sidebarRef} className="w-[360px] h-full bg-slate-900 text-white overflow-y-auto">
      {/* Header */}

      {/* Navigation */}
      <nav className="px-5 py-6 space-y-3">
        <button className="w-full flex items-center gap-3 px-4 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors">
          <BarChart3 className="w-5 h-5" />
          <span className="font-medium">Overview</span>
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-800 rounded-xl transition-colors">
          <Search className="w-5 h-5" />
          <span className="font-medium">Space Search</span>
        </button>
      </nav>

      {/* Filters */}
      <div className="px-5 py-5 border-t border-slate-800 space-y-5">
        

        {/* Price Range Filter */}
        <div>
          <PriceRangeSlider
            min={0}
            max={60000}
            valueMin={priceRangeMin}
            valueMax={priceRangeMax}
            onChange={(min, max) => setPriceRange(min, max)}
          />
        </div>

        {/* Website Price Range Filter */}
        <div>
          <PriceRangeSlider
            min={0}
            max={60000}
            valueMin={websitePriceRangeMin}
            valueMax={websitePriceRangeMax}
            onChange={(min, max) => setWebsitePriceRange(min, max)}
            title="Website Price - 1 yr"
          />
        </div>

        {/* Plan Filter */}
        <div className="relative">
          <label className="block text-sm font-semibold text-slate-300 mb-2.5">
            Plan Type
          </label>
          <button
            type="button"
            onClick={() => setOpenDropdown(openDropdown === 'plan' ? null : 'plan')}
            className="w-full flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
            aria-expanded={openDropdown === 'plan'}
            aria-haspopup="listbox"
          >
            <span>
              {selectedPlans.length > 0 ? selectedPlans.join(', ') : 'Plan Type'}
            </span>
            <ChevronDown className="w-4 h-4 text-slate-300" />
          </button>
          {openDropdown === 'plan' && (
            <div className="absolute left-0 right-0 z-20 mt-2 overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-xl">
              {planOptions.map((plan) => {
                const checked = selectedPlans.includes(plan)
                return (
                  <button
                    key={plan}
                    type="button"
                    onClick={() => {
                      const nextPlans = checked
                        ? selectedPlans.filter((selected) => selected !== plan)
                        : [...selectedPlans, plan]
                      setSelectedPlans(nextPlans)
                    }}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm text-slate-100 transition-colors hover:bg-slate-900"
                  >
                    <span>{plan}</span>
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded border ${
                        checked ? 'border-blue-500 bg-blue-500' : 'border-slate-600 bg-transparent'
                      }`}
                    >
                      {checked ? <span className="h-2.5 w-2.5 rounded bg-white" /> : null}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Status is not exposed in UI; live spaces are always shown by default */}

        {/* Brand Filter */}
        <div className="relative">
          <label className="block text-sm font-semibold text-slate-300 mb-2.5">Brand</label>
          <button
            type="button"
            onClick={() => setOpenDropdown(openDropdown === 'brand' ? null : 'brand')}
            className="w-full flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
            aria-expanded={openDropdown === 'brand'}
            aria-haspopup="listbox"
          >
            <span>{selectedBrand.length > 0 ? selectedBrand.join(', ') : 'All brands'}</span>
            <ChevronDown className="w-4 h-4 text-slate-300" />
          </button>
          {openDropdown === 'brand' && (
            <div className="absolute left-0 right-0 z-20 mt-2 overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-xl">
              <div className="px-3 py-2 border-b border-slate-800 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setBrandAlpha('')}
                  className={`text-xs px-2 py-1 rounded ${brandAlpha === '' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-300'}`}>
                  All
                </button>
                {alphaChars.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setBrandAlpha(ch)}
                    className={`text-xs px-2 py-1 rounded ${brandAlpha === ch ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-300'}`}>
                    {ch}
                  </button>
                ))}
              </div>
              {brandOptions.map((brand) => {
                const checked = selectedBrand.includes(brand)
                if (brandAlpha) {
                  const label = String(brand === 'ALL' ? 'All brands' : brand)
                  if (!label.toUpperCase().startsWith(brandAlpha)) return null
                }
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => {
                      let next: string[] = []
                      if (brand === 'ALL') {
                        next = ['ALL']
                      } else {
                        // Toggle brand; if selecting a brand remove 'ALL' if present
                        if (checked) next = selectedBrand.filter((s) => s !== brand && s !== 'ALL')
                        else next = [...selectedBrand.filter(s => s !== 'ALL'), brand]
                      }
                      setSelectedBrand(next)
                    }}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm text-slate-100 transition-colors hover:bg-slate-900"
                  >
                    <span>{brand === 'ALL' ? 'All brands' : brand}</span>
                    <span className={`flex h-4 w-4 items-center justify-center rounded border ${checked ? 'border-blue-500 bg-blue-500' : 'border-slate-600 bg-transparent'}`}>
                      {checked ? <span className="h-2.5 w-2.5 rounded bg-white" /> : null}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* City Filter */}
        <div className="relative">
          <label className="block text-sm font-semibold text-slate-300 mb-2.5">City</label>
          <button
            type="button"
            onClick={() => setOpenDropdown(openDropdown === 'city' ? null : 'city')}
            className="w-full flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
            aria-expanded={openDropdown === 'city'}
            aria-haspopup="listbox"
          >
            <span>{selectedCity.length > 0 ? selectedCity.join(', ') : 'All cities'}</span>
            <ChevronDown className="w-4 h-4 text-slate-300" />
          </button>
          {openDropdown === 'city' && (
            <div className="absolute left-0 right-0 z-20 mt-2 max-h-56 overflow-auto rounded-2xl border border-slate-700 bg-slate-950 shadow-xl">
              <div className="px-3 py-2 border-b border-slate-800 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCityAlpha('')}
                  className={`text-xs px-2 py-1 rounded ${cityAlpha === '' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-300'}`}>
                  All
                </button>
                {alphaChars.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setCityAlpha(ch)}
                    className={`text-xs px-2 py-1 rounded ${cityAlpha === ch ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-300'}`}>
                    {ch}
                  </button>
                ))}
              </div>
              {cities.map((city) => {
                const checked = selectedCity.includes(city)
                if (cityAlpha) {
                  if (!String(city).toUpperCase().startsWith(cityAlpha)) return null
                }
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => {
                      const next = checked ? selectedCity.filter((s) => s !== city) : [...selectedCity, city]
                      setSelectedCity(next)
                    }}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm text-slate-100 transition-colors hover:bg-slate-900"
                  >
                    <span>{city}</span>
                    <span className={`flex h-4 w-4 items-center justify-center rounded border ${checked ? 'border-blue-500 bg-blue-500' : 'border-slate-600 bg-transparent'}`}>
                      {checked ? <span className="h-2.5 w-2.5 rounded bg-white" /> : null}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Micromarket Filter */}
        <div className="relative">
          <label className="block text-sm font-semibold text-slate-300 mb-2.5">Micromarket</label>
          <button
            type="button"
            onClick={() => setOpenDropdown(openDropdown === 'micro' ? null : 'micro')}
            className="w-full flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
            aria-expanded={openDropdown === 'micro'}
            aria-haspopup="listbox"
          >
            <span>{selectedMicromarket.length > 0 ? selectedMicromarket.join(', ') : 'All micromarkets'}</span>
            <ChevronDown className="w-4 h-4 text-slate-300" />
          </button>
          {openDropdown === 'micro' && (
            <div className="absolute left-0 right-0 z-20 mt-2 max-h-56 overflow-auto rounded-2xl border border-slate-700 bg-slate-950 shadow-xl">
              <div className="px-3 py-2 border-b border-slate-800 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setMicroAlpha('')}
                  className={`text-xs px-2 py-1 rounded ${microAlpha === '' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-300'}`}>
                  All
                </button>
                {alphaChars.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setMicroAlpha(ch)}
                    className={`text-xs px-2 py-1 rounded ${microAlpha === ch ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-300'}`}>
                    {ch}
                  </button>
                ))}
              </div>
              {micromarkets.map((mm) => {
                const checked = selectedMicromarket.includes(mm)
                if (microAlpha) {
                  if (!String(mm).toUpperCase().startsWith(microAlpha)) return null
                }
                return (
                  <button
                    key={mm}
                    type="button"
                    onClick={() => {
                      const next = checked ? selectedMicromarket.filter((s) => s !== mm) : [...selectedMicromarket, mm]
                      setSelectedMicromarket(next)
                    }}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm text-slate-100 transition-colors hover:bg-slate-900"
                  >
                    <span>{mm}</span>
                    <span className={`flex h-4 w-4 items-center justify-center rounded border ${checked ? 'border-blue-500 bg-blue-500' : 'border-slate-600 bg-transparent'}`}>
                      {checked ? <span className="h-2.5 w-2.5 rounded bg-white" /> : null}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Agreement Type Filter */}
        <div className="relative">
          <label className="block text-sm font-semibold text-slate-300 mb-2.5">Agreement Type</label>
          <button
            type="button"
            onClick={() => setOpenDropdown(openDropdown === 'agreement' ? null : 'agreement')}
            className="w-full flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100"
            aria-expanded={openDropdown === 'agreement'}
            aria-haspopup="listbox"
          >
            <span>{selectedAgreementType.length > 0 ? selectedAgreementType.join(', ') : 'All agreement types'}</span>
            <ChevronDown className="w-4 h-4 text-slate-300" />
          </button>
          {openDropdown === 'agreement' && (
            <div className="absolute left-0 right-0 z-20 mt-2 max-h-56 overflow-auto rounded-2xl border border-slate-700 bg-slate-950 shadow-xl">
              {agreementTypes.map((type) => {
                const checked = selectedAgreementType.includes(type)
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      const next = checked ? selectedAgreementType.filter((s) => s !== type) : [...selectedAgreementType, type]
                      setSelectedAgreementType(next)
                    }}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-sm text-slate-100 transition-colors hover:bg-slate-900"
                  >
                    <span>{type}</span>
                    <span className={`flex h-4 w-4 items-center justify-center rounded border ${checked ? 'border-blue-500 bg-blue-500' : 'border-slate-600 bg-transparent'}`}>
                      {checked ? <span className="h-2.5 w-2.5 rounded bg-white" /> : null}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        

        {/* Clear Filters */}
        <button
          onClick={clearFilters}
          className="w-full px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 rounded-xl border border-slate-700 transition-colors"
        >
          Clear All Filters
        </button>
      </div>

      {/* Footer removed: logout button intentionally omitted */}
    </div>
  )
}
