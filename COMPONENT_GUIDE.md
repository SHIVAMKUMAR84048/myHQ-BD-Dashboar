# Component Guide

Complete documentation of all React components in the dashboard.

## 📁 Component Tree

```
<App>
├── <AuthOverlay />        (Access restriction)
└── <DashboardLayout>
    ├── <Sidebar />        (Filters)
    ├── <AnnouncementTicker /> (Scrolling news)
    ├── <KPICards />       (Top metrics)
    ├── <SpaceTable />     (Main data grid)
    └── <DetailModal />    (Space details)
```

## 🔧 Component Reference

### 1. App.tsx
**Purpose**: Main application container  
**Responsibilities**:
- Filter management
- Space data filtering logic
- Auth overlay state
- Screenshot blocker overlay

**Key Props**: None (uses Zustand store)

**Key Functions**:
```typescript
filteredSpaces = spacesData.filter(...)  // Real-time filtering
```

**State**: `showAuthOverlay` (boolean)

---

### 2. DashboardLayout.tsx
**Purpose**: Main layout container with sidebar and content area  
**Responsibilities**:
- Sidebar toggle
- KPI card calculations
- Layout grid structure
- Announcement ticker

**Key Props**:
```typescript
interface DashboardLayoutProps {
  children: React.ReactNode
}
```

**KPI Calculations**:
```typescript
liveSpaces = count of status === 'Live'
avgGrossMargin = average of payout_1yr_ma
highRiskSpaces = count of lease_expiry < 180 days
```

---

### 3. Sidebar.tsx
**Purpose**: Filter panel and navigation  
**Responsibilities**:
- Display filterable options (City, Micromarket, Agreement Type, Status)
- Handle filter selections
- Show unique values from spaces
- Clear all filters button

**Key Props**: None (uses Zustand store)

**Key State**:
```typescript
selectedCity: string | null
selectedMicromarket: string | null
selectedAgreementType: string | null
selectedStatus: string | null
```

**Filters Update**:
- City filter updates available micromarkets
- Each filter is a checkbox
- Only one option per category can be selected

---

### 4. AnnouncementTicker.tsx
**Purpose**: Scrolling announcement banner  
**Responsibilities**:
- Rotate announcements every 8 seconds
- Display current announcement with animation
- Show pulse indicator

**Key Props**: None (hardcoded announcements)

**Animation**:
```css
.ticker-slide {
  animation: slide 30s linear infinite;
}
```

**Content**:
```typescript
const announcements = [
  '🚀 200+ Leads generated in Jaipur...',
  '⭐ New Space Launch...',
  // ... 5 total announcements
]
```

---

### 5. KPICards.tsx
**Purpose**: Display top-level metrics  
**Responsibilities**:
- Show 4 KPI cards (Target, Live Spaces, Margin, Risk)
- Calculate progress bars
- Show icons and subtitles

**Key Props**:
```typescript
interface KPICardsProps {
  monthlyTarget: number      // 150000
  liveSpaces: number        // count
  totalSpaces: number       // count
  avgGrossMargin: number    // ₹ value
  highRiskSpaces: number    // count
}
```

**Cards**:
1. **Monthly Sales Target** - % progress of live spaces
2. **Total Live Spaces** - Count of live spaces
3. **Avg. Gross Margin** - Average payout per space
4. **High-Risk Hubs** - Count of lease expiry < 180 days

---

### 6. SpaceTable.tsx
**Purpose**: Main data grid showing all spaces  
**Responsibilities**:
- Display spaces in sortable table
- Handle search filtering
- Show risk scoring with colors
- Display alert badges
- Open detail modal on click

**Key Props**:
```typescript
interface SpaceTableProps {
  spaces: Space[]  // Filtered spaces from parent
}
```

**Columns**:
| Column | Source | Sortable |
|--------|--------|----------|
| Space Name | brand_name | No |
| Location | micromarket, city | No |
| Agreement Type | agreement_type | No |
| Status | status | No |
| Risk Score | calculateRiskScore() | ✓ Sort |
| 1Yr Payout | payout_1yr_ma | ✓ Sort |
| Alerts | getAlertBadges() | No |
| Action | Button | No |

**Sorting Options**:
- By Risk Score (default)
- By Payout Amount
- By Name (A-Z)

**Row Click Handler**:
```typescript
handleRowClick(space) {
  setSelectedSpace(space)
  setDetailModalOpen(true)
}
```

**Empty State**:
Shows "No spaces found matching your filters" with alert icon

---

### 7. DetailModal.tsx
**Purpose**: Full space details slide-over  
**Responsibilities**:
- Display complete space information
- Show compliance warnings
- Copy portal-formatted address
- Calculate documentation TAT
- Check lease compliance

**Key Props**: None (uses Zustand store)

**Modal Content Sections**:

1. **Risk Score Display**
   - Color-coded percentage
   - Risk level (Low/Medium/High)
   - Background color matching risk

2. **Active Alerts**
   - Each alert with icon
   - Amber/warning styling
   - Up to 4 alert types

3. **Portal-Formatted Address**
   - Copy button with state
   - Shows "✓ Copied" feedback
   - Format: Brand, Micromarket, City, State

4. **Lease Compliance**
   - ✓ Green if safe
   - ✗ Red if issues
   - Message explaining status

5. **Documentation TAT**
   - Days calculation
   - Formula shown in blue box
   - Range: 7-20 days

6. **Key Details Grid**
   - Agreement Type
   - Space Type
   - Agreement Duration
   - Lease Expiry Date

7. **Payout Structure**
   - 1 Year MA
   - 2 Year MA
   - In ₹ format

8. **Allowed Services**
   - Green badges with ✓
   - Comma-separated list

9. **Contact Information**
   - Email link (href: mailto:)
   - Phone link (href: tel:)
   - Clickable

**Styling**:
- Slide-over on mobile (bottom)
- Centered modal on desktop
- Close button (X) and Close button
- Backdrop click to close

---

### 8. AuthOverlay.tsx
**Purpose**: Access restriction barrier  
**Responsibilities**:
- Display security warning
- Show authentication requirements
- Warn about monitoring
- Provide confirmation button

**Key Props**:
```typescript
interface AuthOverlayProps {
  onDismiss: () => void  // Parent callback
}
```

**Content**:
- Lock icon (blue background)
- "Access Restricted" heading
- Blue info box with Gmail requirement
- Checklist (4 items)
- Red warning box
- "I Confirm Access Authorization" button
- Footer agreement text

**Styling**:
- Fixed backdrop with blur
- Centered white card
- Animation: fade-in + zoom-in
- Max width: 28rem (md)

---

## 🎯 Key Utilities

### Risk Scoring Algorithm
**File**: `src/utils.ts` → `calculateRiskScore()`

```
Base: 0.3
+ Lease Expired: 0.4
+ Lease < 3 months: 0.3
+ Offline Activation: 0.2
+ Many Restricted Services: 0.15
+ Service Agreement: 0.1
= Final Score (capped at 1.0)
```

### Portal Address Formatting
**File**: `src/utils.ts` → `formatPortalAddress()`

```
Format: brand_name, micromarket, city, state
Example: "Team Co.Work, MG Road, Gurgaon, Haryana"
```

### Documentation TAT Calculation
**File**: `src/utils.ts` → `calculateDocTAT()`

```
Base: 7 days
+ Stamp Paper: 3 days
+ Notarization: 2 days
+ Redoc Charges: 1 day per ₹1000
= Total TAT
```

### Alert Generation
**File**: `src/utils.ts` → `getAlertBadges()`

Returns array of alert strings:
- "Manual KYC Required"
- "Offline Activation"
- "Lease Expired"
- "Lease Expires Soon"
- "Many Restricted Services"

---

## 🔄 State Management

**Tool**: Zustand  
**Store**: `src/store.ts`

**State Structure**:
```typescript
interface FilterState {
  selectedCity: string | null
  selectedMicromarket: string | null
  selectedAgreementType: string | null
  selectedStatus: string | null
  searchTerm: string
  sidebarOpen: boolean
  selectedSpace: any | null
  detailModalOpen: boolean
  
  // Setters
  setSelectedCity(city)
  setSelectedMicromarket(mm)
  setSelectedAgreementType(type)
  setSelectedStatus(status)
  setSearchTerm(term)
  setSidebarOpen(open)
  setSelectedSpace(space)
  setDetailModalOpen(open)
  clearFilters()
}
```

**Usage**:
```typescript
const { selectedCity, setSelectedCity } = useFilterStore()
```

---

## 🎨 Styling System

**Tailwind CSS v4**

### Design Tokens (src/index.css)
```css
--color-background: rgb(248 250 252)  /* Slate-50 */
--color-foreground: rgb(15 23 42)     /* Slate-900 */
--color-card: rgb(255 255 255)        /* White */
--color-border: rgb(226 232 240)      /* Slate-200 */
--color-primary: rgb(59 130 246)      /* Blue-500 */
--color-success: rgb(34 197 94)       /* Green-500 */
--color-warning: rgb(234 179 8)       /* Amber-500 */
--color-danger: rgb(239 68 68)        /* Red-500 */
```

### Common Classes
```typescript
// Flex
<div className="flex items-center justify-between gap-4">

// Grid
<div className="grid grid-cols-4 gap-4">

// Text
<h1 className="text-2xl font-bold text-foreground">
<p className="text-sm text-muted">

// Colors (Risk Scores)
"text-green-600"   // Low risk
"text-amber-600"   // Medium risk
"text-red-600"     // High risk
```

---

## 📝 TypeScript Interfaces

### Space Interface
```typescript
interface Space {
  brand_name: string
  city: string
  micromarket: string
  agreement_type: 'Leave & Licence Agreement' | 'Service Agreement'
  status: 'Live' | 'Not Live'
  payout_1yr_ma: number | null
  lease_expiry_date: string | null
  stamp_paper_required: string
  notarised_agreement: string
  space_email: string
  space_mob: string
  agreement_duration: string
  space_type: 'Leased' | 'Owned'
  allowed_services: string
  not_allowed_services: string
  special_note: string
  activation_status: string
  space_url: string
}
```

### Alert Type
```typescript
type Alert = 
  | 'Manual KYC Required'
  | 'Offline Activation'
  | 'Lease Expired'
  | 'Lease Expires Soon'
  | 'Many Restricted Services'
```

### Risk Level
```typescript
type RiskLevel = 'Low' | 'Medium' | 'High'

interface RiskLevelInfo {
  level: RiskLevel
  color: string
  bgColor: string
}
```

---

## 🚀 Performance Optimizations

### Memoization
Components use React.memo for:
- KPICards (static unless props change)
- AnnouncementTicker (rotation logic)

### Filtering
- Real-time filter in useMemo hook
- Prevents unnecessary re-renders
- 17 spaces < 100ms

### CSS
- Tailwind production: 45KB gzipped
- Purges unused classes
- No runtime overhead

---

## 🧪 Testing Checklist

### Unit Tests
- [ ] calculateRiskScore() returns 0.0-1.0
- [ ] formatPortalAddress() formats correctly
- [ ] calculateDocTAT() returns 7-20 days
- [ ] getAlertBadges() returns correct alerts

### Integration Tests
- [ ] Filter by city updates table
- [ ] Search filters spaces
- [ ] Modal opens on row click
- [ ] Copy address button works
- [ ] Clear filters resets all

### E2E Tests
- [ ] Full filter flow works
- [ ] Detail modal shows correct data
- [ ] Risk scores are accurate
- [ ] Alerts display properly

---

## 🔗 Component Relationships

```
App (Filters)
  ↓
  DashboardLayout
    ├→ Sidebar (Get filtered value selections)
    ├→ AnnouncementTicker
    ├→ KPICards (Get filtered count)
    └→ SpaceTable (Receive filtered spaces)
         └→ DetailModal (Get selected space)
             ↑
             └─ (When row clicked)
```

---

## 📚 Resources

- React Hooks: https://react.dev/reference/react/hooks
- Zustand Docs: https://github.com/pmndrs/zustand
- Tailwind Components: https://tailwindcss.com/docs
- TypeScript: https://www.typescriptlang.org/docs/

**Last Updated**: June 2026
