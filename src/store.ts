import { create } from 'zustand'

export interface FilterState {
  selectedCity: string[]
  selectedMicromarket: string[]
  selectedAgreementType: string[]
  selectedStatus: string[]
  selectedPlans: Array<'MA' | 'GST' | 'CR'>
  priceRangeMin: number
  priceRangeMax: number
  websitePriceRangeMin: number
  websitePriceRangeMax: number
  selectedDuration: string[]
  selectedBrand: string[]
  searchTerm: string
  sidebarOpen: boolean
  selectedSpace: any | null
  detailModalOpen: boolean
  setSelectedCity: (city: string[]) => void
  setSelectedMicromarket: (micromarket: string[]) => void
  setSelectedAgreementType: (type: string[]) => void
  setSelectedStatus: (status: string[]) => void
  setSelectedPlans: (plans: Array<'MA' | 'GST' | 'CR'>) => void
  setPriceRange: (min: number, max: number) => void
  setWebsitePriceRange: (min: number, max: number) => void
  setSelectedDuration: (duration: string[]) => void
  setSelectedBrand: (brand: string[]) => void
  setSearchTerm: (term: string) => void
  setSidebarOpen: (open: boolean) => void
  setSelectedSpace: (space: any | null) => void
  setDetailModalOpen: (open: boolean) => void
  clearFilters: () => void
}

export const useFilterStore = create<FilterState>((set) => ({
  selectedCity: [],
  selectedMicromarket: [],
  selectedAgreementType: [],
  selectedStatus: ['Live'],
  selectedPlans: [],
  priceRangeMin: 0,
  priceRangeMax: 60000,
  websitePriceRangeMin: 0,
  websitePriceRangeMax: 60000,
  selectedDuration: [],
  selectedBrand: ['ALL'],
  searchTerm: '',
  sidebarOpen: true,
  selectedSpace: null,
  detailModalOpen: false,
  setSelectedCity: (city) => set({ selectedCity: city }),
  setSelectedMicromarket: (micromarket) => set({ selectedMicromarket: micromarket }),
  setSelectedAgreementType: (type) => set({ selectedAgreementType: type }),
  setSelectedStatus: (status) => set({ selectedStatus: status }),
  setSelectedPlans: (plans) => set({ selectedPlans: plans }),
  setPriceRange: (min, max) => set({ priceRangeMin: min, priceRangeMax: max }),
  setWebsitePriceRange: (min, max) => set({ websitePriceRangeMin: min, websitePriceRangeMax: max }),
  setSelectedDuration: (duration) => set({ selectedDuration: duration }),
  setSelectedBrand: (brand) => set({ selectedBrand: brand }),
  setSearchTerm: (term) => set({ searchTerm: term }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setSelectedSpace: (space) => set({ selectedSpace: space }),
  setDetailModalOpen: (open) => set({ detailModalOpen: open }),
  clearFilters: () => set({
    selectedCity: [],
    selectedMicromarket: [],
    selectedAgreementType: [],
    selectedStatus: ['Live'],
    selectedPlans: [],
    priceRangeMin: 0,
    priceRangeMax: 60000,
    websitePriceRangeMin: 0,
    websitePriceRangeMax: 60000,
    selectedDuration: [],
    selectedBrand: ['ALL'],
    searchTerm: '',
  }),
}))
