# Project Chronos - TV Show Tracker

A Reddit-approved TV show tracker built with Next.js, designed for speed and simplicity. Track your favorite TV shows and never miss an episode!

## Features

### Core Features
- **Smart Show Search** - Search the TVmaze database with instant results
- **Follow System** - Click to follow shows (saved in browser localStorage, no login required)
- **Smart Sorting** - Shows are automatically sorted by next air date:
  - 🟢 **AIRING TONIGHT** - Shows airing today (top priority)
  - 🟡 **THIS WEEK** - Shows airing within 7 days
  - 🔵 **UPCOMING** - Shows airing later
  - ⚫ **TBA / HIATUS** - Shows with no air date (bottom)
- **Status Badges** - Color-coded badges show you at a glance when your favorite shows air
- **Dark UI** - Clean, Reddit-approved dark interface with zero bloat
- **Responsive Design** - Works perfectly on desktop, tablet, and mobile

## Tech Stack

### Frontend
- **Next.js 16** with App Router - Fast, modern React framework
- **TypeScript** - Type safety and better DX
- **Tailwind CSS** - Utility-first styling
- **Lucide React** - Beautiful, lightweight icons

### Data & State
- **TVmaze API** - Free, no-rate-limit API for TV show data
- **Browser localStorage** - Persistent show tracking without a backend
- **date-fns** - Lightweight date manipulation

### Deployment
- **Vercel** - Optimized Next.js hosting (free tier includes this app)
- **Serverless Functions** - Next.js API routes (if needed for future features)

## Project Structure

```
premiere website/
├── app/
│   ├── page.tsx           # Main dashboard
│   └── search/
│       └── page.tsx       # Show search interface
├── components/
│   └── ShowCard.tsx       # Individual show display component
├── lib/
│   ├── api.ts             # TVmaze API integration
│   └── utils.ts           # Date calculations & sorting logic
├── public/                # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.ts
```

## Getting Started

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open http://localhost:3000 in your browser
```

### Build for Production

```bash
# Build optimized version
npm run build

# Start production server
npm start
```

## How It Works

### Architecture

1. **Dashboard (/)**
   - Loads your followed show IDs from localStorage
   - Fetches current data for each show in parallel
   - Sorts shows by air date
   - Renders ShowCard components

2. **Search (/search)**
   - Real-time debounced search as you type
   - Fetches results from TVmaze
   - Lets you "Follow" shows
   - Saves to localStorage

3. **Data Flow**
   - TVmaze API → React State → localStorage (follow list)
   - No database needed, no login required
   - Data persists in browser

### How API Calls Work

```typescript
// Search for a show
searchShows("breaking bad")
  → api.tvmaze.com/search/shows?q=breaking+bad

// Get show details + next episode
getShowDetails(1)
  → api.tvmaze.com/shows/1
  → api.tvmaze.com/shows/1/episodes
  → Filter for next airdate
  → Return { id, name, nextAirDate, season, episode, ... }
```

### localStorage Format

```typescript
// Key: "followed-shows"
// Value: JSON stringified array of show IDs
[1, 121, 1399, 60573]
```

## Future Enhancements

### Optional: Vercel Cron Jobs
Add scheduled background jobs to:
- Check for new episode releases every morning
- Notify users when "TBA" shows finally get air dates
- Track trending shows globally

Implementation:
```typescript
// api/cron/check-episodes.ts
export async function GET(req: Request) {
  // Runs automatically via Vercel - no external setup needed
}
```

### Optional: Browser Notifications
```typescript
if (showStatus === "airing-tonight") {
  new Notification(`${name} is airing tonight!`);
}
```

### Optional: Dark/Light Mode Toggle
Use `next-themes` and Tailwind's dark mode

### Optional: Share Lists
Generate shareable URLs of followed shows
```
/share?shows=1,121,1399,60573
```

## Performance Optimizations

- ✅ **ISR (Incremental Static Regeneration)** - Could cache show data for 24 hours (future)
- ✅ **Parallel API Calls** - `Promise.all()` for batch show fetching
- ✅ **Image Optimization** - Next.js Image component for lazy loading
- ✅ **Minimal JS** - No heavyweight libraries, lightweight icons
- ✅ **localStorage Caching** - No refetch on page reload
- ✅ **Debounced Search** - Prevents excessive API calls

## Deployment to Vercel

```bash
# 1. Create git repo
git init
git add .
git commit -m "Initial commit"

# 2. Push to GitHub
git push origin main

# 3. Deploy on Vercel Dashboard
# Connect your GitHub repo → Deploy
```

## API Documentation

### getShowDetails(showId: number)
Fetches show info and next episode details.

```typescript
const show = await getShowDetails(1); // The Sopranos
// Returns:
// {
//   id: 1,
//   name: "The Sopranos",
//   nextAirDate: "1999-01-10" | null,
//   season: 1,
//   episode: 1,
//   status: "Ended",
//   image: "http://...",
//   network: "HBO"
// }
```

### searchShows(query: string)
Searches TVmaze for shows.

```typescript
const results = await searchShows("breaking bad");
// Returns array of shows matching query
```

### getShowsBatch(showIds: number[])
Fetches multiple shows in parallel.

```typescript
const shows = await getShowsBatch([1, 121, 1399]);
// Returns array of all shows
```

### getShowStatus(airdateString: string | null)
Calculates the status badge.

```typescript
const status = getShowStatus("2025-04-20");
// Returns: { status: "upcoming", label: "IN 6 DAYS", daysUntil: 6 }
```

### sortShowsByAirdate(shows: ShowData[])
Sorts shows by air date (soonest first, TBA last).

```typescript
const sorted = sortShowsByAirdate(shows);
```

## Browser Compatibility

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers

## Known Limitations

- **localStorage only** - Data is stored per browser, not synced across devices
- **TVmaze API** - Occasionally has incomplete episode data for new shows
- **Show images** - Not all shows have artwork

## Contributing

This is a personal project, but feel free to fork and enhance!

## License

MIT - Use freely

---

**What makes this "Reddit-approved"?**
- Zero bloat - only essential features
- Dark mode by default
- No ads, no tracking
- Free to host (Vercel free tier)
- No external login/auth
- Fast and responsive
