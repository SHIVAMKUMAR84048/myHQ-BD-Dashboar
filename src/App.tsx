import React, { useEffect, useMemo, useState } from 'react'
import DashboardLayout from './components/DashboardLayout'
import SpaceTable from './components/SpaceTable'
import DetailModal from './components/DetailModal'
import SyncStatus from './components/SyncStatus'
import FocusSync from './components/FocusSync'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import { useFilterStore } from './store'
import { useDataSync } from './hooks/useDataSync'
import { useAuthStore } from './authStore'
import { useAuthInit } from './hooks/useAuthInit'
import { SHEETS_CONFIG } from './utils/sheetsConfig'

function App() {
  const [authPage, setAuthPage] = useState<'signin' | 'signup'>('signin')
  const [spaces, setSpaces] = useState<any[]>([])
  const { isAuthenticated } = useAuthStore()
  
  // Initialize auth system with demo account
  useAuthInit()

  // Set up real-time data synchronization from CSV
  const { status: syncStatus, syncNow, lastSuccessfulData } = useDataSync({
    filePath: SHEETS_CONFIG.SHEET_URL,
    pollInterval: SHEETS_CONFIG.POLL_INTERVAL,
    onDataUpdate: (newData) => {
      setSpaces(newData)
    },
  })

  useEffect(() => {
    if (syncStatus.syncError && lastSuccessfulData.length > 0) {
      setSpaces(lastSuccessfulData)
    }
  }, [lastSuccessfulData, syncStatus.syncError])
  const {
    selectedCity,
    selectedMicromarket,
    selectedAgreementType,
    selectedStatus,
    selectedPlans,
    priceRangeMin,
    priceRangeMax,
    websitePriceRangeMin,
    websitePriceRangeMax,
    selectedDuration,
    selectedBrand,
    searchTerm,
  } = useFilterStore()

  const parseNumericPrice = (value: unknown) => {
    const raw = String(value ?? '').trim()
    const numeric = Number(raw)
    return Number.isFinite(numeric) ? numeric : NaN
  }

  const hasSelectedPlans = selectedPlans.length > 0
  const selectedPlansList = hasSelectedPlans ? selectedPlans : ['MA', 'GST', 'CR']
  const hasDurationFilter = selectedDuration.length > 0
  const websiteDurationKeys = hasDurationFilter ? selectedDuration : ['1']
  const isPayoutFilterActive = priceRangeMin !== 0 || priceRangeMax !== 60000
  const isWebsiteFilterActive = websitePriceRangeMin !== 0 || websitePriceRangeMax !== 60000

  const doesPayoutMatch = (space: any) => {
    if (!isPayoutFilterActive) return true

    if (hasSelectedPlans) {
      return selectedPlansList.some((plan) => {
        const payoutValue = parseNumericPrice(space[`payout_1yr_${plan.toLowerCase()}`])
        return payoutValue >= priceRangeMin && payoutValue <= priceRangeMax
      })
    }

    return ['MA', 'GST', 'CR'].every((plan) => {
      const payoutValue = parseNumericPrice(space[`payout_1yr_${plan.toLowerCase()}`])
      return payoutValue >= priceRangeMin && payoutValue <= priceRangeMax
    })
  }

  const doesWebsitePriceMatch = (space: any) => {
    if (!isWebsiteFilterActive) return true

    return websiteDurationKeys.some((sel) => {
      const year = sel === '24' ? '2' : sel === '36' ? '3' : '1'
      if (hasSelectedPlans) {
        return selectedPlansList.some((plan) => {
          const websiteValue = parseNumericPrice(space[`website_price_${year}yr_${plan.toLowerCase()}`])
          return websiteValue >= websitePriceRangeMin && websiteValue <= websitePriceRangeMax
        })
      }

      return ['MA', 'GST', 'CR'].every((plan) => {
        const websiteValue = parseNumericPrice(space[`website_price_${year}yr_${plan.toLowerCase()}`])
        return websiteValue >= websitePriceRangeMin && websiteValue <= websitePriceRangeMax
      })
    })
  }

  const doesDurationMatch = (space: any) => {
    if (!hasDurationFilter) return true

    return selectedDuration.some((sel) => {
      const s = String(sel)

      if (s === '11' || s === '12') {
        const websiteDurationStr = String(space.website_duration || '')
        const durationMatch = websiteDurationStr.match(/(\d+)/)
        const durationMonths = durationMatch ? parseInt(durationMatch[1], 10) : null
        return durationMonths === parseInt(s, 10)
      }

      if (s === '24') {
        return selectedPlansList.some((plan) => parseNumericPrice(space[`website_price_2yr_${plan.toLowerCase()}`]) > 0)
      }

      if (s === '36') {
        return selectedPlansList.some((plan) => parseNumericPrice(space[`website_price_3yr_${plan.toLowerCase()}`]) > 0)
      }

      return false
    })
  }

  // Filter spaces based on selected filters
  const filteredSpaces = useMemo(() => {
    return spaces.filter((space) => {
      // City filter (multi-select)
      if (selectedCity && selectedCity.length > 0 && !selectedCity.includes(space.city)) return false

      // Micromarket filter (multi-select)
      if (selectedMicromarket && selectedMicromarket.length > 0 && !selectedMicromarket.includes(space.micromarket))
        return false

      // Agreement type filter (multi-select)
      if (selectedAgreementType && selectedAgreementType.length > 0 && !selectedAgreementType.includes(space.agreement_type))
        return false

      // Status filter (multi-select)
      if (selectedStatus && selectedStatus.length > 0 && !selectedStatus.includes(space.status)) return false

      // Brand filter (multi-select)
      if (selectedBrand && selectedBrand.length > 0 && !selectedBrand.includes('ALL')) {
        const brandText = [
          String((space as any).brand_name || '').trim(),
          String((space as any).space_source || '').trim(),
        ]
          .join(' ')
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '')
        const brandAliases: Record<string, string[]> = {
          wework: ['wework'],
          awfiis: ['awfis', 'awfiis'],
          innov8: ['innov8'],
          altf: ['altf'],
          smartworks: ['smartworks'],
          indiqube: ['indiqube'],
        }

        const matchedBrand = Object.entries(brandAliases).find(([, aliases]) =>
          aliases.some((alias) => brandText.includes(alias))
        )

        const isBrandedSpace = Boolean(matchedBrand)
        const isNonBrandedSpace = brandText.includes('nonbranded') || !isBrandedSpace

        // Pass if any selected brand matches
        const brandPass = selectedBrand.some((b) => {
          const val = String(b).toLowerCase().replace(/[^a-z0-9]/g, '')
          if (val === 'nonbranded') return isNonBrandedSpace
          return matchedBrand?.[0] === val
        })

        if (!brandPass) return false
      }

      if (!doesPayoutMatch(space)) return false
      if (!doesDurationMatch(space)) return false
      if (!doesWebsitePriceMatch(space)) return false

      // Search filter
      if (searchTerm) {
        const term = searchTerm.toLowerCase()
        const payoutMA = String(space.payout_1yr_ma || '').toLowerCase()
        const payoutGST = String(space.payout_1yr_gst || '').toLowerCase()
        const payoutCR = String(space.payout_1yr_cr || '').toLowerCase()
        return (
          space.brand_name.toLowerCase().includes(term) ||
          space.slug.toLowerCase().includes(term) ||
          space.micromarket.toLowerCase().includes(term) ||
          space.city.toLowerCase().includes(term) ||
          payoutMA.includes(term) ||
          payoutGST.includes(term) ||
          payoutCR.includes(term)
        )
      }

      return true
    })
  }, [
    spaces,
    selectedCity,
    selectedMicromarket,
    selectedAgreementType,
    selectedStatus,
    selectedPlans,
    priceRangeMin,
    priceRangeMax,
    websitePriceRangeMin,
    websitePriceRangeMax,
    selectedDuration,
    selectedBrand,
    searchTerm,
  ])

  // Show auth pages if not authenticated
  if (!isAuthenticated) {
    return (
      <>
        {authPage === 'signin' ? (
          <SignIn onSignUpClick={() => setAuthPage('signup')} />
        ) : (
          <SignUp onSignInClick={() => setAuthPage('signin')} />
        )}
      </>
    )
  }

  // Show dashboard if authenticated
  return (
    <div className="min-h-screen bg-background">
      <SyncStatus status={syncStatus} onManualSync={syncNow} />
      {/* Trigger an immediate sync when the window/tab regains focus to reflect sheet edits */}
      {typeof window !== 'undefined' && (
        <FocusSync onFocus={syncNow} />
      )}
      <DashboardLayout spaces={spaces}>
        <SpaceTable spaces={filteredSpaces} />
        <DetailModal />
      </DashboardLayout>
    </div>
  )
}

export default App
