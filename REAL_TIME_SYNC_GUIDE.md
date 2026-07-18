# Real-Time Data Synchronization Guide

## Overview

Your dashboard now supports real-time data synchronization from a CSV file with polling every 5 seconds. Data updates automatically refresh the dashboard without requiring a page reload.

## How It Works

### 1. **CSV Polling System**
   - Dashboard checks for updated CSV file every 5 seconds
   - Only updates if data has actually changed
   - Minimizes unnecessary re-renders for performance

### 2. **Sync Flow**
   ```
   CSV File (Public Folder)
        ↓
   Fetch Request (every 5 seconds)
        ↓
   CSV Parser (converts to JSON)
        ↓
   Change Detection (compares old vs new)
        ↓
   Update Zustand Store
        ↓
   Dashboard Re-renders with New Data
   ```

## Setup Instructions

### Step 1: Prepare Your CSV File

Your CSV should have these columns (at minimum):
```
brand_name,state,city,slug,micromarket,space_email,space_mob,status,
payout_1yr_ma,payout_1yr_gst,payout_1yr_cr,payout_2yr_ma,payout_2yr_gst,payout_2yr_cr,
website_price_1yr_ma,website_price_1yr_gst,website_price_1yr_cr,
website_price_2yr_ma,website_price_2yr_gst,website_price_2yr_cr,
website_price_3yr_ma,website_price_3yr_gst,website_price_3yr_cr,
space_type,agreement_type,allowed_services,not_allowed_services,
lease_expiry_date,stamp_paper_required,stamp_paper_cost,
redocumentation_charges,activation_status,space_url,notarised_agreement
```

### Step 2: Place CSV in Public Folder

1. Save your CSV file as `spaces-data.csv`
2. Place it in the `/public` folder of your project:
   ```
   /vercel/share/v0-project/public/spaces-data.csv
   ```

3. (Optional) If using a different filename, update App.tsx:
   ```typescript
   filePath: '/your-custom-filename.csv'
   ```

### Step 3: How to Update Your Data

Every time you want to update the dashboard:

1. **Option A: Update the CSV file locally**
   - Save your updated CSV as `spaces-data.csv`
   - Move it to `/public/spaces-data.csv`
   - Dashboard auto-syncs within 5 seconds

2. **Option B: Manual Refresh**
   - Click the refresh button in the sync status indicator (bottom-right)
   - Data updates immediately

3. **Option C: Automatic Updates**
   - Dashboard continuously polls every 5 seconds
   - New data automatically appears as you update the CSV

## Architecture Components

### 1. **useDataSync Hook** (`src/hooks/useDataSync.ts`)
   - Manages polling interval
   - Tracks sync status (syncing, error, last sync time)
   - Detects data changes
   - Handles errors gracefully

### 2. **CSV Parser** (`src/utils/csvParser.ts`)
   - Parses CSV text to JSON objects
   - Converts numeric strings to numbers
   - Handles quoted values with commas
   - Handles missing or null values

### 3. **SyncStatus Component** (`src/components/SyncStatus.tsx`)
   - Shows real-time sync status (bottom-right corner)
   - Displays last sync time
   - Shows data count
   - Provides manual refresh button
   - Shows error messages if sync fails

### 4. **App Component** (`src/App.tsx`)
   - Uses the useDataSync hook
   - Manages local spaces state
   - Updates filters when data changes
   - Integrates with existing dashboard

## Monitoring Data Updates

### Sync Status Indicator

Located at **bottom-right** of the dashboard:

- **Green checkmark** = Data synced successfully
- **Red alert icon** = Sync failed
- **Blue spinning icon** = Currently syncing
- **Green pulse dot** = Active sync status

### Details Panel

Click "Show Details" in the sync indicator to see:
- Poll interval (5 seconds)
- Total data count
- Last sync timestamp
- Error details (if any)

## Customization Options

### Change Poll Interval

In `src/App.tsx`, modify the `pollInterval`:

```typescript
const { status: syncStatus, syncNow } = useDataSync({
  filePath: '/spaces-data.csv',
  pollInterval: 10000, // Change to 10 seconds (default: 5000ms)
  onDataUpdate: (newData) => {
    setSpaces(newData)
  },
})
```

Options:
- `5000` = 5 seconds (default, high frequency)
- `10000` = 10 seconds (recommended)
- `30000` = 30 seconds
- `60000` = 1 minute (low frequency)

### Disable Auto-Sync

Pass `enabled: false` to disable polling:

```typescript
const { status: syncStatus, syncNow } = useDataSync({
  filePath: '/spaces-data.csv',
  pollInterval: 5000,
  enabled: false, // Disable auto-sync
  onDataUpdate: (newData) => {
    setSpaces(newData)
  },
})
```

Users can still manually refresh with the button.

## Data Change Detection

The system uses smart change detection:
1. Compares row count
2. Checks first 3 rows for changes
3. Only updates if differences found
4. Prevents unnecessary re-renders

This keeps performance optimal even with frequent polling.

## Troubleshooting

### CSV Not Loading

1. **Check file location**: Ensure `spaces-data.csv` is in `/public` folder
2. **Check filename**: Match the `filePath` in App.tsx exactly
3. **Check permissions**: Ensure file is readable
4. **Browser console**: Look for fetch errors

### Data Not Updating

1. **Check CSV format**: Verify headers match column names
2. **Check data changes**: System only updates if data actually changes
3. **Click refresh**: Use manual refresh button
4. **Check browser console**: Look for parsing errors

### Sync Errors

1. Click "Show Details" in sync indicator
2. Read the error message
3. Common issues:
   - File not found (404)
   - Invalid CSV format
   - Network issues (if using URL)

## Performance

- **Polling**: Every 5 seconds (configurable)
- **Change detection**: Efficient comparison
- **Re-renders**: Only when data changes
- **Memory**: Minimal overhead
- **Network**: Small CSV requests

## Future Enhancements

Possible upgrades:

1. **Webhook Support**: Get instant notifications when CSV updates
2. **Database Sync**: Replace CSV with Supabase/Neon for production
3. **Incremental Updates**: Only sync changed rows
4. **Batch Updates**: Queue changes for bulk insert
5. **Backup/Versioning**: Keep update history

## Example CSV Format

```csv
brand_name,state,city,slug,micromarket,space_email,space_mob,status,payout_1yr_ma,website_price_1yr_ma,space_url
Light & Direction,Haryana,Gurgaon,light-direction,Sohna Road,light@example.com,8130604392,Live,10000,15000,myHQ website
Team Co.Work,Haryana,Gurgaon,team-cowork,MG Road,booking@teamco.work,9810877767,Live,9000,13500,https://teamcowork.example.com
```

## API Reference

### useDataSync Hook

```typescript
const {
  status,      // Sync status object
  currentData, // Current synced data
  syncNow,     // Function to manually trigger sync
} = useDataSync({
  filePath: string,        // Path to CSV file
  pollInterval: number,    // Milliseconds between polls
  onDataUpdate?: function, // Callback when data updates
  enabled?: boolean,       // Enable/disable auto-sync
})
```

### parseCSV Function

```typescript
const data = parseCSV(csvText)
// Returns: Array of objects with keys from first row
```

### fetchCSVData Function

```typescript
const result = await fetchCSVData(filePath)
// Returns: { spaces: [], timestamp: number, rowCount: number }
```

---

**Support**: For issues, check browser console logs with `[v0]` prefix for debugging information.
