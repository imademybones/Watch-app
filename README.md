# Waddayawannawatch

A shared watchlist PWA for tracking TV shows and movies you want to watch — together or separately. Tracks category, season(s), streaming service, genre, poster artwork, a "watch together" toggle, Rotten Tomatoes rating, and watch status (to watch / watching / watched). Adding a title searches TMDB as you type (needs the TMDB key below) so you can pick the right one instead of typing everything by hand.

## Running it

```bash
npm install
npm run dev
```

Open the printed local URL. On a phone, open it in the browser and use "Add to Home Screen" to install it as a standalone app (it's a PWA — works offline, icon and all).

## Shared sync (optional)

Without any setup, your watchlist is stored only on the device you're using — you and your partner each get your own local copy, and edits don't cross devices. To make both of you see the same live list:

1. Create a free project at <https://supabase.com>.
2. In the project's SQL Editor, paste in and run [`supabase/schema.sql`](./supabase/schema.sql) — this creates the `watch_items` table and turns on realtime updates.
3. In Project Settings > API, copy the **Project URL** and **anon public** key.
4. Add them to `.env.local`: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Restart the dev server (or rebuild/redeploy). Both of you should now be pointed at the same Supabase project — either by sharing the deployed app's URL, or by each running it locally with the same `.env.local` values.

Once configured, the header shows "☁️ Synced watchlist", and changes either of you make (add, edit, status, watch-together) show up on the other's screen within a second or two, no refresh needed.

**Security note:** this setup has no login. Anyone who has your Supabase anon key (which ships inside the built app, so technically anyone who has your app's URL and opens dev tools) can read and write your watchlist. That's a reasonable tradeoff for a private family app with nothing sensitive in it, but it's not meant to be handed out publicly. If you want real per-person login instead (e.g. only the two of you can ever connect, even if someone found the key), say so and that's a follow-up build — Supabase Auth with magic-link email is the natural next step.

## Enriching entries with real data (optional)

By default every item you add has blank genre / streaming service / rating fields — fill them in yourself, or click the ✨ button on a card to look them up automatically. That button needs at least one API key:

1. Copy `.env.example` to `.env.local`.
2. **TMDB** (genre + current streaming service, sourced from JustWatch): get a free key at <https://www.themoviedb.org/settings/api> and set `VITE_TMDB_API_KEY`.
3. **OMDb** (Rotten Tomatoes score): get a free key at <https://www.omdbapi.com/apikey.aspx> and set `VITE_OMDB_API_KEY`. Note: OMDb's Rotten Tomatoes coverage is inconsistent, especially for newer titles — it'll come back blank sometimes, and you can just enter the score by hand when that happens.
4. Restart the dev server so Vite picks up the new env vars.

Neither key is required — the app works fully without them, you just do that part manually. With a TMDB key set, the title field on the "Add" form searches as you type and picking a result fills in category, genre, poster, and (best-effort) streaming service and Rotten Tomatoes rating all at once.

**If you already created the Supabase table before this feature was added**, it's missing the `poster_path` column — run this once in the SQL editor (also included in `supabase/schema.sql` for anyone setting up fresh):

```sql
alter table public.watch_items add column if not exists poster_path text;
```

## Data storage

Data access goes through a small `Repository` interface (`src/data/repositoryTypes.ts`) with two implementations: `localRepository` (browser `localStorage`, per-device only) and `supabaseRepository` (shared Postgres table with realtime sync). `src/data/repository.ts` picks whichever one is configured — see "Shared sync" above to switch on the Supabase one.

## Project structure

```
src/
  types.ts                      # WatchItem data model
  data/
    repository.ts               # picks local vs. Supabase backend
    repositoryTypes.ts           # shared Repository interface
    localRepository.ts          # localStorage implementation
    supabaseRepository.ts       # Supabase implementation + realtime
    seed.ts                      # starting watchlist
  services/
    supabaseClient.ts           # Supabase client singleton
    tmdb.ts                      # genre + streaming service lookup
    omdb.ts                       # Rotten Tomatoes rating lookup
    enrich.ts                    # combines both, used by the ✨ button
  components/
    ItemCard.tsx
    ItemForm.tsx
    FilterBar.tsx
    StatusBadge.tsx
  App.tsx
supabase/
  schema.sql                     # table + RLS policies + realtime setup
```

## Scripts

- `npm run dev` — local dev server
- `npm run build` — type-check and build for production (`dist/`)
- `npm run preview` — serve the production build locally
- `npm run lint` — oxlint
