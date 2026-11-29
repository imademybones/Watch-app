import type { Category } from '../types'

const API_KEY = import.meta.env.VITE_TMDB_API_KEY as string | undefined
const BASE_URL = 'https://api.themoviedb.org/3'

/** Two-letter region code used for watch-provider lookups. */
const REGION = (import.meta.env.VITE_WATCH_REGION as string | undefined) ?? 'US'

export interface TmdbMatch {
  id: number
  category: Category
  title: string
  genre?: string
  posterPath?: string
}

export interface TmdbEnrichment {
  genre?: string
  streamingServices?: string[]
  posterPath?: string
}

export interface TmdbSearchMatch {
  id: number
  category: Category
  title: string
  year?: string
  genre?: string
  posterPath?: string
}

export function hasTmdbKey(): boolean {
  return Boolean(API_KEY)
}

/** Builds a full poster image URL from a stored TMDB poster path. */
export function posterUrl(path: string | undefined, size: 'w92' | 'w154' | 'w185' | 'w342' = 'w154'): string | undefined {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : undefined
}

async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  if (!API_KEY) throw new Error('VITE_TMDB_API_KEY is not set')
  const url = new URL(`${BASE_URL}${path}`)
  url.searchParams.set('api_key', API_KEY)
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error(`TMDB request failed: ${res.status}`)
  return res.json() as Promise<T>
}

interface TmdbGenre {
  id: number
  name: string
}

let genreCache: Record<Category, Map<number, string>> | undefined

async function loadGenres(): Promise<Record<Category, Map<number, string>>> {
  if (genreCache) return genreCache
  const [movieGenres, tvGenres] = await Promise.all([
    tmdbFetch<{ genres: TmdbGenre[] }>('/genre/movie/list'),
    tmdbFetch<{ genres: TmdbGenre[] }>('/genre/tv/list'),
  ])
  genreCache = {
    movie: new Map(movieGenres.genres.map((g) => [g.id, g.name])),
    tv: new Map(tvGenres.genres.map((g) => [g.id, g.name])),
  }
  return genreCache
}

interface TmdbSearchResult {
  id: number
  title?: string
  name?: string
  genre_ids: number[]
  poster_path: string | null
}

/**
 * Finds the best TMDB match for a title, searching movies or TV as appropriate.
 * Prefers an exact (case-insensitive) title match over TMDB's top-ranked result,
 * since the most popular match for a common word (e.g. "Arnold", "Mary") is
 * often a different, unrelated title — ranking is by popularity, not relevance.
 */
export async function searchTitle(title: string, category: Category): Promise<TmdbMatch | undefined> {
  const path = category === 'movie' ? '/search/movie' : '/search/tv'
  const data = await tmdbFetch<{ results: TmdbSearchResult[] }>(path, { query: title })
  const normalized = title.trim().toLowerCase()
  const top = data.results.find((r) => (r.title ?? r.name ?? '').trim().toLowerCase() === normalized) ?? data.results[0]
  if (!top) return undefined
  const genres = await loadGenres()
  const genreName = top.genre_ids.map((id) => genres[category].get(id)).find(Boolean)
  return {
    id: top.id,
    category,
    title: top.title ?? top.name ?? title,
    genre: genreName,
    posterPath: top.poster_path ?? undefined,
  }
}

interface TmdbWatchProviderRegion {
  flatrate?: { provider_name: string }[]
  ads?: { provider_name: string }[]
  free?: { provider_name: string }[]
}

// Trailing qualifiers TMDB appends to list the same service's various tiers
// and bundling channels (e.g. "Paramount Plus Premium", "Paramount+ Amazon
// Channel") as separate entries. Stripped so those collapse to one chip.
const PROVIDER_QUALIFIER = /\s*(with ads|standard with ads|basic with ads|premium|apple tv channel|amazon channel)\s*$/i

function canonicalProviderName(name: string): string {
  let base = name
  let prev: string
  do {
    prev = base
    base = base.replace(PROVIDER_QUALIFIER, '').trim()
  } while (base !== prev)
  return base
}

/** Collapses tier/bundle variants of the same service into one representative name. */
function dedupeProviders(names: string[]): string[] {
  const best = new Map<string, string>()
  for (const name of names) {
    const base = canonicalProviderName(name)
    const key = base.toLowerCase().replace(/\+/g, ' plus').replace(/\s+/g, ' ').trim()
    const existing = best.get(key)
    if (!existing || base.length < existing.length) best.set(key, base)
  }
  return Array.from(best.values()).sort()
}

/**
 * Returns every streaming provider for the given region, preferring flat-rate
 * (subscription) options; falls back to ad-supported, then free, only if the
 * preferred tier has nothing. Tier/bundle variants of the same service (e.g.
 * "Paramount Plus Premium" vs "Paramount+ Amazon Channel") collapse to one entry.
 */
export async function getWatchProviders(id: number, category: Category): Promise<string[]> {
  const path = category === 'movie' ? `/movie/${id}/watch/providers` : `/tv/${id}/watch/providers`
  const data = await tmdbFetch<{ results: Record<string, TmdbWatchProviderRegion> }>(path)
  const region = data.results[REGION]
  if (!region) return []
  const tier = region.flatrate?.length ? region.flatrate : region.ads?.length ? region.ads : (region.free ?? [])
  return dedupeProviders(tier.map((p) => p.provider_name))
}

interface TmdbMultiResult {
  id: number
  media_type: 'movie' | 'tv' | 'person'
  title?: string
  name?: string
  release_date?: string
  first_air_date?: string
  genre_ids?: number[]
  poster_path: string | null
}

/** Searches movies and TV shows together, for a title-entry typeahead. */
export async function searchMulti(query: string): Promise<TmdbSearchMatch[]> {
  const data = await tmdbFetch<{ results: TmdbMultiResult[] }>('/search/multi', { query })
  const genres = await loadGenres()
  return data.results
    .filter((r): r is TmdbMultiResult & { media_type: 'movie' | 'tv' } => r.media_type === 'movie' || r.media_type === 'tv')
    .slice(0, 8)
    .map((r) => {
      const category: Category = r.media_type === 'movie' ? 'movie' : 'tv'
      const date = r.release_date ?? r.first_air_date
      const genreName = r.genre_ids?.map((id) => genres[category].get(id)).find(Boolean)
      return {
        id: r.id,
        category,
        title: r.title ?? r.name ?? query,
        year: date ? date.slice(0, 4) : undefined,
        genre: genreName,
        posterPath: r.poster_path ?? undefined,
      }
    })
}

/** Looks up genre + current streaming providers for a title. Data courtesy of JustWatch, via TMDB. */
export async function enrichFromTmdb(title: string, category: Category): Promise<TmdbEnrichment | undefined> {
  const match = await searchTitle(title, category)
  if (!match) return undefined
  const streamingServices = await getWatchProviders(match.id, category)
  return { genre: match.genre, streamingServices, posterPath: match.posterPath }
}
