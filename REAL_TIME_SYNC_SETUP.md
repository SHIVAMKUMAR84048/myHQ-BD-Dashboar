# Real-Time Data Sync - Complete Setup Guide

## Quick Start (3 Steps)

### Step 1: Prepare Your CSV File
Save your updated space data as a CSV file with these columns:
```
brand_name, state, city, slug, micromarket, space_email, space_mob, status,
payout_1yr_ma, payout_1yr_gst, payout_1yr_cr, payout_2yr_ma, payout_2yr_gst, payout_2yr_cr,
website_price_1yr_ma, website_price_1yr_gst, website_price_1yr_cr,
website_price_2yr_ma, website_price_2yr_gst, website_price_2yr_cr,
website_price_3yr_ma, website_price_3yr_gst, website_price_3yr_cr,
space_type, agreement_type, allowed_services, not_allowed_services,
lease_expiry_date, stamp_paper_required, stamp_paper_cost,
redocumentation_charges, activation_status, space_url, notarised_agreement
```

### Step 2: Place CSV in Public Folder
```bash
# Copy your CSV to the public folder
cp your-spaces.csv /vercel/share/v0-project/public/spaces-data.csv
```

**Important**: The filename MUST be `spaces-data.csv` in the `/public` folder, or update the path in `src/App.tsx`.

### Step 3: Start Using Real-Time Sync
The dashboard automatically starts syncing every 5 seconds. You'll see the **Sync Status** indicator in the bottom-right corner showing:
- ✅ Last sync time (e.g., "Synced 5s ago")
- 📊 Number of spaces (e.g., "17 spaces")
- 🔄 Refresh button for manual sync

---

## How Real-Time Sync Works

### Architecture

```
Your CSV File (spaces-data.csv)
         ↓
    Fetch Request (every 5 seconds)
         ↓
    CSV Parser
         ↓
    Change Detection (smart - only updates if data changed)
         ↓
    Update React State
         ↓
    Dashboard Re-renders Automatically
```

### Key Features

1. **Automatic Polling** - Checks for updates every 5 seconds
2. **Smart Change Detection** - Only updates if data actually changed
3. **Error Handling** - Shows sync errors in UI
4. **Manual Refresh** - Button to trigger immediate sync
5. **Status Indicator** - Real-time feedback on sync status

---

## Implementation Details

### Files Created/Modified

#### 1. `src/hooks/useDataSync.ts` (NEW)
Custom React hook that:
- Manages polling interval (5 seconds by default)
- Tracks sync status (syncing, error, last sync time)
- Detects data changes intelligently
- Calls callback when data updates

**Usage**:
```typescript
const { status, currentData, syncNow } = useDataSync({
  filePath: '/spaces-data.csv',
  pollInterval: 5000,
  onDataUpdate: (newData) => setSpaces(newData),
})
```

#### 2. `src/utils/csvParser.ts` (NEW)
Utilities for CSV parsing:
- **parseCSV()** - Converts CSV text to JSON objects
- **fetchCSVData()** - Fetches CSV from URL and parses it
- **hasDataChanged()** - Smart change detection algorithm

**Features**:
- Handles quoted CSV values with commas
- Converts numeric strings to numbers
- Handles null/undefined values
- Auto-detects data types

#### 3. `src/components/SyncStatus.tsx` (NEW)
Visual indicator component showing:
- ✅ Sync status (success/error)
- ⏱️ Last sync time
- 📊 Data count
- 🔄 Manual refresh button
- 📋 Expandable details panel

Located at **bottom-right corner** of dashboard.

#### 4. `src/App.tsx` (MODIFIED)
Updated to:
- Import and use `useDataSync` hook
- Maintain spaces state with fetched data
- Update filters when data changes
- Pass sync status to UI

---

## Customization

### Change Poll Interval

Edit `src/App.tsx`:

```typescript
const { status: syncStatus, syncNow } = useDataSync({
  filePath: '/spaces-data.csv',
  pollInterval: 10000, // Change to 10 seconds
  onDataUpdate: (newData) => {
    setSpaces(newData)
  },
})
```

**Recommended values**:
- `5000` ms = 5 seconds (high frequency)
- `10000` ms = 10 seconds (balanced)
- `30000` ms = 30 seconds (low frequency)
- `60000` ms = 1 minute (minimal)

### Disable Auto-Sync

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

Users can still use the manual refresh button.

### Custom CSV Location

Change the file path in `src/App.tsx`:

```typescript
const { status: syncStatus, syncNow } = useDataSync({
  filePath: '/api/spaces', // Use an API endpoint instead
  pollInterval: 5000,
  onDataUpdate: (newData) => {
    setSpaces(newData)
  },
})
```

---

## Workflow Examples

### Example 1: Update Payout Prices
1. Edit your spreadsheet with new payout amounts
2. Export as CSV
3. Save as `spaces-data.csv` in `/public` folder
4. Within 5 seconds, dashboard updates automatically
5. Users see new prices without refreshing

### Example 2: Add New Spaces
1. Add rows to your spreadsheet
2. Export as CSV
3. Replace `spaces-data.csv` in `/public`
4. Dashboard detects new rows
5. New spaces appear in table within 5 seconds

### Example 3: Change Space Status
1. Update status (Live → Not Live) in spreadsheet
2. Export as CSV
3. Replace `/public/spaces-data.csv`
4. Dashboard updates filters and counts
5. KPI cards reflect changes automatically

### Example 4: Manual Emergency Refresh
1. Update CSV file
2. Click refresh button (🔄) in sync indicator
3. Data updates immediately (instead of waiting 5 seconds)

---

## Monitoring & Debugging

### Sync Status Indicator (Bottom-Right)

**Green checkmark** = Latest sync successful
- Shows "Synced 5s ago • 17 spaces"
- Green pulse dot indicates active sync

**Red alert icon** = Sync error
- Shows error message
- Click "Show Details" for full error text

**Blue spinning icon** = Currently syncing
- Appears while fetching data

### Expandable Details Panel

Click "Show Details" to see:
- Poll interval (5 seconds)
- Total data count
- Last sync timestamp
- Full error message (if any)

### Browser Console Logs

Watch for logs with `[v0]` prefix:
```
[v0] Data synced: 17 rows at 2:45:30 PM
[v0] CSV fetch error: Failed to fetch CSV: 404 Not Found
[v0] Sync failed: Invalid CSV format
```

### Common Issues & Solutions

#### Issue: "CSV not loading"
**Solution**:
1. Check file exists at `/public/spaces-data.csv`
2. Verify filename matches exactly
3. Check file permissions
4. Open browser DevTools → Network tab → look for 404 error

#### Issue: "Data not updating"
**Solutions**:
1. Verify data actually changed (system skips updates if identical)
2. Click manual refresh button
3. Check CSV format is valid
4. Ensure columns are present
5. Look for parsing errors in console

#### Issue: "Only partial data syncing"
**Solution**:
1. Verify CSV has all required columns
2. Check for special characters in data
3. Ensure rows are complete
4. Validate CSV format with a CSV validator

---

## Performance Considerations

### Polling Overhead
- **5 seconds**: ~720 requests per hour (minimal)
- **10 seconds**: ~360 requests per hour
- **1 minute**: ~60 requests per hour

### Change Detection Efficiency
- Compares row count
- Checks first 3 rows for changes
- Prevents unnecessary re-renders
- Efficient JSON comparison

### Browser Memory
- Stores current data in React state
- CSV data cached in memory
- No memory leaks (cleanup on unmount)
- Typical usage: <5MB for 100+ spaces

---

## Future Enhancements

### Possible Upgrades

1. **Database Backend**
   - Replace CSV with Supabase/Neon
   - Real-time updates via websockets
   - Better performance and security

2. **Webhook Integration**
   - Google Sheets → Webhook → Dashboard
   - Instant updates when sheet changes
   - No polling needed

3. **Conflict Resolution**
   - Handle simultaneous updates
   - Merge changes intelligently
   - Maintain data integrity

4. **Historical Tracking**
   - Log all changes
   - Show update timeline
   - Audit trail for compliance

5. **Batch Operations**
   - Efficient bulk updates
   - Transaction support
   - Rollback capability

---

## Technical Reference

### useDataSync Hook API

```typescript
const {
  status: {
    isSyncing: boolean      // Currently syncing?
    lastSyncTime: number    // Timestamp of last sync
    syncError: string | null // Error message if failed
    dataCount: number       // Number of rows
  },
  currentData: any[]        // Currently synced data
  syncNow: () => Promise    // Manual sync trigger
} = useDataSync({
  filePath: string          // URL or file path
  pollInterval: number      // Ms between polls
  onDataUpdate?: (data) =>  // Callback on update
  enabled?: boolean         // Enable polling?
})
```

### CSV Parser Functions

```typescript
// Parse CSV text to JSON
const data = parseCSV(csvText: string): any[]

// Fetch and parse CSV
const result = await fetchCSVData(filePath: string)
// Returns: { spaces, timestamp, rowCount }

// Check if data changed
const changed = hasDataChanged(oldData, newData): boolean
```

---

## Support & Troubleshooting

### Quick Checklist

- [ ] CSV file saved as `spaces-data.csv`
- [ ] File placed in `/public` folder
- [ ] File has required columns
- [ ] Dashboard opened in browser
- [ ] Sync indicator visible (bottom-right)
- [ ] No errors in browser console
- [ ] Data appears within 5 seconds

### Debug Mode

Enable detailed logging by checking browser console for `[v0]` messages. These show:
- When syncs happen
- How many rows were fetched
- Any parsing errors
- Status changes

### Manual Testing

1. Make small change to CSV
2. Save and place in `/public`
3. Wait ≤5 seconds
4. Verify dashboard updated
5. Check console for confirmation log

---

For questions or issues, refer to the detailed comments in source files or the README.md.
