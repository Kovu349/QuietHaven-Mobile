# QuietHaven

**Find places where you can actually focus across Dallas–Fort Worth.**

QuietHaven is a free, no-account, no-ads directory of public libraries, coffee shops, and campus study spaces in DFW—built to help students and remote workers decide where to go before making the trip.

Live web app: [quiethaven.pages.dev](https://quiethaven.pages.dev)

---

## Current Directory

The directory currently includes **86 verified locations** (**80** top-level places on Discover plus **6** grouped college branch libraries):

- **49** public libraries (Dallas, Plano, Garland, Richardson, Irving, Arlington, McKinney, Denton, Frisco, Carrollton, Bedford, Hurst, Euless, Coppell, Keller, Watauga, Benbrook, Azle, Lake Worth, Cedar Hill, DeSoto, Duncanville, Grand Prairie, Mansfield, Rowlett)
- **26** coffee shops & study cafes
- **11** academic libraries (**5** main campus listings + **6** grouped branch libraries across Dallas College)

Every listing is checked against official venue or municipal sources for its name, address, and weekly hours before being added, and unverified details stay marked unknown (`?`) instead of being guessed.

Seven Dallas–Fort Worth libraries (Garland Central, North Garland, South Garland, Richardson, Rowlett, Plano Harrington and Dallas Jonsson Central) were updated from owner-confirmed data on 1 Jan 2027. Callier Library (UT Dallas, closed to the public) was removed on 1 Jan 2027, which is why the counts above dropped by one. Table outlets and non-cardholder study-room rules stay `?` where unconfirmed, and North and South Garland show Monday–Friday hours as Unknown.

The seven Dallas College campus libraries, UT Dallas, Collin College Spring Creek, SMU Fondren and TCC Trinity River were also confirmed on 1 Jan 2027 (winter hours, visitor access, Wi-Fi and parking), along with a set of cafés and coffee shops (`lastVerified` 2027-01-01). Guest Wi-Fi at the Dallas College libraries and table outlets at Collin and TCC stay `?` where unconfirmed.

---

## Community Impact

I started QuietHaven after one too many trips to libraries that turned out to be closed (or coffee shops with no tables left), and I've maintained it in public ever since — researching official hours myself, then inviting the DFW community to correct and extend the directory.

- A launch post in r/DFW reached **13,000 views, 62 upvotes, and 35 comments**; cross-posts to eight other subreddits added ~2,400 more views.
- In its first tracked week (Dec 21–28, 2026), QuietHaven recorded **300+ anonymous app-open sessions and 114 place views** — sessions, not unique people, and including my own testing.
- **15+ community contributors** have directly shaped the directory: suggested libraries and cafés that are now listed (e.g. Hurst, Euless, Carrollton, south-of-I-20 libraries), confirmed amenities firsthand (e.g. Azle's restrooms/parking, Hurst's outlets/restrooms/seating), and prompted features such as seating-type reports, per-system card/room guidance, and college winter schedules.
- Accuracy is maintained with official-source audits, holiday-closure overrides, automated change-detection and discovery scripts (`scripts/audit-changes.mjs`, `scripts/discover-locations.mjs`), and short-lived community reports — never by guessing missing details.

---

## Features

- **Activity-first discovery & search**: Filter by `All`, `Quiet study`, `Remote work`, `Reading`, `Group work`, or `Meetings`, and search by name, category, city, or street address.
- **Find my space matcher** (`components/FindMySpace.tsx`, `lib/matcher.ts`): Pick an activity (`Quiet study`, `Remote work`, `Group study`, `Video calls`, `Reading`, `Just relax`), how long you'll stay (or `Until close`), a budget (`Free` or a price range), and must-have amenities. Results only include places that are open long enough for the visit; places with unconfirmed details stay visible with a `?`. When nothing fits, it explains why (closed now, closes too soon) and suggests one change: drop an amenity, shorten the session, or raise the budget.
- **Open status & seasonal schedules**: Live `Open now · until …` / `Opens …` badges calculated from each venue's weekly schedule, including date-bounded overrides (`temporarySchedules` and `temporaryNote`) for holiday closures and college intersessions/wintermesters.
- **Near me sorting**: Optional on-device location sorting (`expo-location`) using verified street-address coordinates (`data/coordinates.ts`), without storing or transmitting user coordinates.
- **Decision-ready location details**:
  - Weekly hours, checked date, temporary closure/break notices, and official source links
  - Amenities (`Wi-Fi`, `Outlets`, `Seating`, `Study rooms`, `Restrooms`, `Parking`, `Computers`) separated by checked vs. reported status
  - Public library card, room-reservation, food/drink, and campus visitor policies (`data/libraryPolicies.ts`)
  - Grouped campus branches inside parent academic listings (Dallas College's 7 campuses)
  - Native map directions and share sheet
- **Live community reports**: Visitors can share current conditions—noise, crowd, seating availability, seating types (`Tables`, `Couches`, `Bar stools`, `Outdoor`, `Standing desks`), working `Wi-Fi` / `Outlets` / `Parking` / `Computers`, and an optional note (up to 500 characters)—backed by Supabase with anonymous sign-in. Reports expire automatically after 3 hours, and authors can delete their own report in the app.
- **Visitor reviews** (`components/WriteReviewSheet.tsx`, `lib/reviews.ts`): Anonymous 1–5 star reviews (rating required) with optional highlight chips and a short note (up to 280 characters), stored in Supabase. Reviews appear publicly only after a moderation check, and authors can delete their own. Reviews are separate from the 3-hour condition reports.
- **Saved places**: Save favorite spots locally via `AsyncStorage` (no account required), with change notices when a saved place's verification date updates.
- **Appearance, trust & legal**: `System`, `Light`, and `Dark` theme options, `How we verify` explainer, listing-issue reports, community-content reports, and place suggestions, plus `/privacy` and Terms of Use screens.

---

## Data Accuracy & Verification

QuietHaven separates what has been checked from what is reported:

- **Identity & weekly hours**: Verified against official city, college, or venue websites (`data/locations.ts`), with `lastVerified` dates and `sourceUrl` links on each record.
- **Amenities & policies**: Documented from official pages, staff calls, or multi-source checks (`data/locations.ts`, `data/amenityPatches.ts`, `data/libraryPolicies.ts`). Anything unconfirmed stays `null` (`?` in the UI).
- **Live conditions**: Always come from recent, 3-hour-expiring community reports (`lib/reports.ts`), never from static guesses.

Verification logs and open follow-up checks are kept in [`docs/verification/2026-12-14-location-audit.md`](./docs/verification/2026-12-14-location-audit.md) and [`docs/verification/open-calls.md`](./docs/verification/open-calls.md).

---

## Project Structure

```text
app/
  _layout.tsx              # Root Stack, fonts, theme & saved-places providers
  privacy.tsx              # /privacy route (also linked for App Store Connect)
  (tabs)/
    _layout.tsx            # Bottom tab bar (Discover, Saved, Settings)
    index.tsx              # Discover screen (search, activity chips, Near me)
    saved.tsx              # Saved locations screen
    more.tsx               # Settings, theme, verification & suggestion sheets
  location/[id].tsx        # Location detail screen & condition reporting sheet
components/                # Cards, chips, icons, sheets, Find my space matcher, review sheet
constants/                 # Colors, Typography, Amenities, Legal copy
data/
  types.ts                 # Location, WeeklyHours, TemporarySchedule types
  locations.ts             # Curated locations + date-bounded schedule overrides
  amenityPatches.ts        # Documented official/multi-source amenity patches
  libraryPolicies.ts       # Public library & campus visitor policy rules
  coordinates.ts           # Generated street-address lat/lon map
hooks/                     # ThemeProvider, SavedLocationsProvider, useTheme
lib/                       # Formatting/open-status, matcher, Supabase client, reports, reviews, events, email
scripts/                   # Data validation, geocoding, discovery, change audits, SEO/analytics injection
docs/                      # Verification logs & Supabase SQL queries
```

---

## Local Development

### Prerequisites

- Node.js & npm
- Optional for live community reports and anonymous usage counts: create `.env` from [`.env.example`](./.env.example):
  ```env
  EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
  EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
  ```

### Run the App

```bash
npm install
npm start          # Start Expo dev server (Expo Go / simulator)
npm run web        # Start Expo web dev server
npm run android    # Build & run native Android
npm run ios        # Build & run native iOS
npm run lint       # Run ESLint via Expo
```

### Data & Deployment Scripts

```bash
node scripts/check-locations.mjs     # Validate IDs, slugs, coordinates, hours, parentSlugs
node scripts/geocode-locations.mjs   # Populate data/coordinates.ts via US Census / Nominatim
node scripts/audit-gaps.mjs          # Summarize remaining unknown amenities and policies
node scripts/audit-notes.mjs         # Inspect location notes vs. amenity values
node scripts/audit-recent.mjs        # Check recent additions (id >= 71) for missing amenities
npm run preview                      # Export static web build and preview locally with Wrangler (local only)
npm run deploy                       # The ONLY production deploy path: export, rename font assets
                                     # (Pages skips node_modules folders), generate sitemap, inject SEO tags and analytics,
                                     # verify assets, then deploy via Wrangler
```

> **Never deploy with manual steps** (`expo export` + `wrangler` by hand).
> Skipping the font-assets rename makes Cloudflare Pages drop the fonts
> and the site falls back to Times New Roman. Always use `npm run deploy`;
> its built-in asset check fails the deploy if fonts would be missing.
> Production always goes to https://quiethaven.pages.dev (branch `quiethaven`).

---

## Tech Stack

- **React Native** `0.88` & **React** `19`
- **Expo SDK** `58` & **Expo Router**
- **TypeScript**
- **Supabase** (anonymous auth, 3-hour expiring condition reports, anonymous event counts)
- **Cloudflare** (Workers Static Assets / Pages hosting via Wrangler + Cloudflare Web Analytics)
