# myHQ Sales Enablement Dashboard - Setup Guide

Complete step-by-step instructions to run the dashboard locally.

## System Requirements

- **Node.js**: v18.17.0 or higher
- **npm**: v9.0.0 or higher (or use pnpm, yarn, bun)
- **OS**: macOS, Windows (WSL), or Linux
- **Browser**: Chrome, Firefox, Safari, or Edge (latest versions)

## Installation Steps

### 1. Clone or Extract the Project

```bash
# If using git
git clone <repository-url>
cd v0-project

# If using ZIP file, extract it first
```

### 2. Install Dependencies

```bash
# Using pnpm (recommended)
pnpm install

# OR using npm
npm install

# OR using yarn
yarn install

# OR using bun
bun install
```

This will install all required packages:
- React 19
- Vite 8
- TypeScript 5.7
- Tailwind CSS v4
- Zustand 5
- Recharts 3
- Lucide React 1

### 3. Start Development Server

```bash
# Using pnpm
pnpm dev

# OR using npm
npm run dev

# OR using yarn
yarn dev

# OR using bun
bun dev
```

**Expected Output:**
```
  VITE v8.0.16  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### 4. Open in Browser

- Automatically opens at `http://localhost:5173`
- Or manually navigate to the URL shown in terminal
- Click "I Confirm Access Authorization" to bypass auth overlay

## Troubleshooting

### Port 5173 Already in Use

If you get "Port 5173 already in use" error:

```bash
# Using pnpm with custom port
pnpm dev -- --port 3000

# Using npm
npm run dev -- --port 3000
```

### Module Not Found Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules
pnpm install

# Or using npm
npm install
```

### Build Errors

1. **Clear build cache:**
   ```bash
   rm -rf dist
   pnpm build
   ```

2. **Check Node version:**
   ```bash
   node --version  # Should be v18+
   ```

3. **Reinstall Vite:**
   ```bash
   pnpm add -D vite@latest @vitejs/plugin-react@latest
   ```

### React Component Not Rendering

- Check browser console for errors (F12)
- Ensure all imports are correct
- Check if data file exists: `src/data/spaces.json`
- Restart dev server (Ctrl+C, then run `pnpm dev` again)

## Development Workflow

### File Structure
```
src/
├── components/          # React components
├── data/               # JSON data files
├── App.tsx             # Main app
├── store.ts            # State management
├── utils.ts            # Utilities
├── index.css           # Global styles
└── main.tsx            # Entry point

index.html             # HTML template
vite.config.ts         # Vite config
tsconfig.json          # TypeScript config
package.json           # Dependencies
```

### Hot Module Replacement (HMR)

Vite automatically reloads when you:
- Edit React components
- Change styles
- Update utilities
- Modify data files

**No manual refresh needed!**

### Building for Production

```bash
# Build optimized version
pnpm build

# Preview production build locally
pnpm preview

# Output goes to 'dist' folder
```

## Features Walkthrough

### 1. Authentication Overlay
- Pop-up stating "Access Restricted to myHQ Gmail IDs"
- Click button to dismiss and access dashboard
- Simulates Google auth requirement

### 2. Dashboard Layout
- **Left Sidebar**: Filters for City, Micromarket, Agreement Type, Status
- **Top Bar**: Title, date, and announcement ticker
- **KPI Cards**: 4 key metrics showing at-a-glance health
- **Main Table**: All spaces with risk scoring
- **Details Modal**: Click row to see full space information

### 3. Filtering System
- Select filters in sidebar
- Table updates in real-time
- Search box filters by name/location
- "Clear All Filters" button resets

### 4. Risk Scoring
- **Green** (0-40%): Safe, standard approval
- **Yellow** (40-70%): Review needed, manual check
- **Red** (70-100%): High risk, escalate

Algorithm considers:
- Lease expiry date
- Offline activation status
- Restricted services count
- Agreement type

### 5. Space Details Modal
Click any space row to open modal with:
- Risk score and alerts
- Portal-formatted address (copy button)
- Lease compliance check
- Documentation TAT estimate
- Full payout structure
- Contact information

## Configuration

### Customize Theme Colors

Edit `src/index.css`:

```css
@theme {
  --color-primary: rgb(59 130 246);  /* Blue */
  --color-success: rgb(34 197 94);   /* Green */
  --color-warning: rgb(234 179 8);   /* Amber */
  --color-danger: rgb(239 68 68);    /* Red */
}
```

### Add More Spaces

Edit `src/data/spaces.json`:

```json
{
  "brand_name": "New Space Name",
  "city": "Gurgaon",
  "micromarket": "New Location",
  "agreement_type": "Leave & Licence Agreement",
  "payout_1yr_ma": 8000,
  "status": "Live",
  ...
}
```

## Testing Locally

### Test Different Screen Sizes

Press F12 to open Developer Tools:
1. Click device toggle icon (📱)
2. Select device: iPhone, iPad, Desktop
3. Test responsive layout

### Test Filter Logic

1. Open sidebar
2. Select "Gurgaon" city
3. Verify only Gurgaon spaces show
4. Combine with micromarket filter
5. Search for specific space name
6. Click "Clear All Filters"

### Test Risk Scoring

Look for spaces with:
- **Red badges**: Expired or near-expired leases
- **Yellow badges**: Need manual review
- **Green badges**: Safe to proceed

## Performance Tips

1. **First Load**: May take 5-10 seconds to compile
2. **HMR Updates**: Usually <1 second
3. **Production Build**: ~45KB gzipped (very small)
4. **No API Calls**: All data is local JSON

## Environment Variables

Currently no env vars needed. In future:

```bash
# Create .env.local
VITE_API_URL=https://api.myhq.com
VITE_AUTH_DOMAIN=myhq.auth0.com
```

## Deployment

### Deploy to Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Deploy to Netlify

```bash
# Build first
pnpm build

# Deploy 'dist' folder to Netlify
```

### Deploy to AWS S3 + CloudFront

```bash
pnpm build
# Upload 'dist' folder to S3 bucket
```

## Database Integration (Future)

To connect to real data:

1. Update `src/data/spaces.json` to fetch from API
2. Use SWR or React Query for caching
3. Example:

```typescript
// src/lib/api.ts
import useSWR from 'swr'

export function useSpaces() {
  const { data, error } = useSWR('/api/spaces', fetcher)
  return { spaces: data, isLoading: !error && !data, error }
}
```

## Support & Debugging

### Enable Debug Logging

Add to `src/App.tsx`:

```typescript
if (import.meta.env.DEV) {
  console.log('[DEBUG] Dashboard initialized')
  console.log('[DEBUG] Spaces loaded:', filteredSpaces.length)
}
```

### Check Console for Errors

1. Press F12 to open DevTools
2. Go to "Console" tab
3. Look for red error messages
4. Check for warnings (yellow)

### Useful Browser Extensions

- **React Developer Tools**: Debug React components
- **Redux DevTools**: Can be adapted for Zustand
- **Lighthouse**: Performance audit

## Next Steps

1. ✅ Install and run locally
2. ✅ Explore all dashboard features
3. ✅ Test filters and search
4. ✅ View space details and alerts
5. ➡️ Connect to real database (upcoming)
6. ➡️ Add Google OAuth authentication
7. ➡️ Deploy to production

---

**Questions?** Check the README.md or create an issue in the repository.

**Last Updated**: June 2026
