# Waddayawannawatch

A shared watchlist PWA for tracking TV shows and movies you want to watch — together or separately. Tracks category, season(s), streaming service, genre, a "watch together" toggle, Rotten Tomatoes rating, and watch status (to watch / watching / watched).

## Running it

```bash
npm install
npm run dev
```

Open the printed local URL. On a phone, open it in the browser and use "Add to Home Screen" to install it as a standalone app (it's a PWA — works offline, icon and all).

## Enriching entries with real data (optional)

By default every item you add has blank genre / streaming service / rating fields — fill them in yourself, or click the ✨ button on a card to look them up automatically. That button needs at least one API key:

1. Copy `.env.example` to `.env.local`.
2. **TMDB** (genre + current streaming service, sourced from JustWatch): get a free key at <https://www.themoviedb.org/settings/api> and set `VITE_TMDB_API_KEY`.
3. **OMDb** (Rotten Tomatoes score): get a free key at <https://www.omdbapi.com/apikey.aspx> and set `VITE_OMDB_API_KEY`. Note: OMDb's Rotten Tomatoes coverage is inconsistent, especially for newer titles — it'll come back blank sometimes, and you can just enter the score by hand when that happens.
4. Restart the dev server so Vite picks up the new env vars.

Neither key is required — the app works fully without them, you just do that part manually.

## Data storage

Everything is stored in the browser's `localStorage`, per device — there's no backend yet. That means your watchlist won't automatically sync between your phone and your wife's; each of you has your own local copy, seeded from the same starting list. If you want a shared, synced list later, the natural next step is swapping `src/storage.ts` for calls to a small backend (e.g. Supabase or Firebase) — the rest of the app doesn't care where the data comes from.

## Project structure

```
src/
  types.ts             # WatchItem data model
  storage.ts           # localStorage persistence + seeding
  data/seed.ts          # starting watchlist
  services/
    tmdb.ts            # genre + streaming service lookup
    omdb.ts             # Rotten Tomatoes rating lookup
    enrich.ts           # combines both, used by the ✨ button
  components/
    ItemCard.tsx
    ItemForm.tsx
    FilterBar.tsx
    StatusBadge.tsx
  App.tsx
```

## Scripts

- `npm run dev` — local dev server
- `npm run build` — type-check and build for production (`dist/`)
- `npm run preview` — serve the production build locally
- `npm run lint` — oxlint
