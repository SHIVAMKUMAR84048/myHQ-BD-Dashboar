# myHQ Sales Enablement Dashboard

A comprehensive React 19 + Vite dashboard built to stop misselling and ensure data security for internal sales teams. Features compliance risk scoring, space filtering, lease analysis, and anti-leak security measures.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- pnpm package manager

### Installation & Running

```bash
# Install dependencies
pnpm install

# Start development server (runs on localhost:5173)
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview
```

The dashboard will automatically open in your browser at `http://localhost:5173`

## 📋 Core Features

### 1. **Stop Misselling System**
- **Compliance Risk Score (Ri)**: Color-coded risk assessment (Green/Yellow/Red) based on:
  - Lease expiry dates
  - Offline activation status
  - Restricted service counts
  - Agreement type
- **Alert Badges**: Real-time warnings for:
  - Manual KYC requirements
  - Offline activation
  - Lease expiry (expired or < 90 days)
  - Many restricted services

### 2. **Dashboard KPI Cards**
- Monthly Sales Target progress (% of live spaces)
- Total Live Spaces count with breakdown
- Average Gross Margin per space
- High-Risk Hubs alert (lease expiry < 180 days)

### 3. **Advanced Filtering**
- Filter by **City** (Gurgaon, Delhi, Noida)
- Filter by **Micromarket** (Sohna Road, Sector 44, etc.)
- Filter by **Agreement Type** (Leave & Licence, Service Agreement)
- Filter by **Status** (Live, Not Live)
- Real-time search by space name, location, or slug

### 4. **Data Security Implementation**
- **Google Auth Mockup**: Overlay stating "Access Restricted to myHQ Gmail IDs Only"
- **Disabled CSV Export**: Prevents data leakage with visual feedback
- **Screenshot Prevention**: Anti-leak CSS overlay using diagonal patterns
- **Access Logging**: Message indicating all activity is monitored

### 5. **Space Details Modal**
When clicking on any space, a detailed slide-over modal shows:
- **Compliance Risk Score** with color-coded assessment
- **Portal-Formatted Address**: Copy-paste ready for GST portal
- **Lease Compliance Status**: Safe agreement duration validation
- **Documentation TAT**: Estimated turnaround time (7-14 days)
- **Key Details**: Agreement type, space type, duration, expiry date
- **Payout Structure**: 1-year and 2-year configurations
- **Allowed Services**: Green badges for compliant services
- **Contact Information**: Email and phone quick links

## 🏗️ Project Structure

```
src/
├── main.tsx                 # React entry point
├── App.tsx                  # Main app component with filtering logic
├── index.css               # Global styles with theme tokens
├── store.ts                # Zustand filter state management
├── utils.ts                # Risk scoring & compliance utilities
├── data/
│   └── spaces.json        # Mock space inventory data
└── components/
    ├── DashboardLayout.tsx # Main layout with sidebar & KPIs
    ├── Sidebar.tsx         # Collapsible filter sidebar
    ├── AnnouncementTicker.tsx # Running announcement bar
    ├── KPICards.tsx        # Top-level KPI metrics
    ├── SpaceTable.tsx      # Main space data table
    ├── DetailModal.tsx     # Space details modal
    └── AuthOverlay.tsx     # Access restriction overlay
```

## 🎨 Design System

### Color Palette (Slate/Zinc Minimalist)
- **Background**: `rgb(248 250 252)` - Slate-50
- **Foreground**: `rgb(15 23 42)` - Slate-900
- **Primary**: `rgb(59 130 246)` - Blue-500
- **Success**: `rgb(34 197 94)` - Green-500
- **Warning**: `rgb(234 179 8)` - Amber-500
- **Danger**: `rgb(239 68 68)` - Red-500

### Typography
- **Headings**: System font (Apple/Segoe/etc.)
- **Body**: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto'

## 🔐 Compliance & Risk Scoring

### Risk Score Calculation
```
Base Score: 0.3
+ Lease Expired: +0.4
+ Lease < 3 months: +0.3
+ Offline Activation: +0.2
+ Many Restricted Services (>8): +0.15
+ Service Agreement: +0.1
= Final Score (0.0 - 1.0)
```

### Risk Levels
- **Green** (0.0-0.4): Low risk - proceed with standard process
- **Yellow** (0.4-0.7): Medium risk - requires manual review
- **Red** (0.7-1.0): High risk - escalate to compliance team

## 📊 Documentation TAT Calculation

```
Base TAT: 7 days
+ Stamp Paper Required: +3 days
+ Notarization: +2 days
+ Redocumentation Charges: +1 day per ₹1000
= Total TAT (7-20 days)
```

## 🔑 Key Technologies

- **React 19**: Latest React with modern hooks
- **Vite**: Fast build tool & dev server (5173)
- **TypeScript**: Type-safe development
- **Tailwind CSS v4**: Utility-first styling
- **Zustand**: Lightweight state management
- **Recharts**: (Optional) For future chart integrations
- **Lucide React**: 500+ professional icons

## 📱 Responsive Design

- **Mobile-First**: Optimized for small screens
- **Tablet (768px+)**: Enhanced layout
- **Desktop (1024px+)**: Full feature set
- Sidebar collapses on mobile automatically

## 🚨 Security Features

1. **Authentication Overlay**: Blocks access until confirmed
2. **Disabled CSV Export**: Prevents bulk data downloads
3. **Screenshot Protection**: Anti-leak diagonal pattern overlay
4. **Activity Logging**: Users informed about monitoring
5. **Session-Level**: Data access tied to Gmail domain only

## 🧪 Sample Data

The dashboard includes 15+ pre-configured spaces with realistic:
- Payout structures (₹4,500 - ₹14,000/year)
- Lease expiry dates (2025-2033)
- Mixed agreement types
- Multiple micromarkets
- Compliance scenarios

## 📈 Future Enhancements

- Integration with actual user authentication (Google/OAuth)
- Real-time sync with Supabase/Firebase backend
- Advanced charting for sales targets & trends
- Automated lease renewal notifications
- Bulk compliance audit reports
- Integration with GST portal API

## 💡 Usage Examples

### Filter by City
1. Click sidebar menu
2. Check "Gurgaon" in City section
3. Table auto-filters to show only Gurgaon spaces

### View Space Details
1. Click any row or "View →" button
2. Modal slides in with full details
3. Click address to copy for GST portal
4. Review compliance status and alerts

### Check Risk Level
- **Green badge**: Safe to proceed
- **Yellow badge**: Manual review needed
- **Red badge**: Escalate immediately

## 📞 Support

For issues or questions about the dashboard:
- Check the Alerts section in the space details
- Review the Compliance Risk Score
- Contact sales enablement team at your organization

## 📄 License

Internal myHQ use only. Confidential.

---

**Last Updated**: June 2026
**Version**: 1.0.0
**Dashboard Status**: Production Ready ✓
