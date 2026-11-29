const API_KEY = import.meta.env.VITE_OMDB_API_KEY as string | undefined
const BASE_URL = 'https://www.omdbapi.com/'

export function hasOmdbKey(): boolean {
  return Boolean(API_KEY)
}

interface OmdbResponse {
  Response: 'True' | 'False'
  Ratings?: { Source: string; Value: string }[]
}

/**
 * Looks up the Rotten Tomatoes score for a title via OMDb.
 * Returns undefined if OMDb has no Rotten Tomatoes rating for it, which happens
 * often — OMDb's RT coverage has been patchy for years, especially for newer titles.
 */
export async function getRottenTomatoesRating(title: string, year?: string): Promise<number | undefined> {
  if (!API_KEY) throw new Error('VITE_OMDB_API_KEY is not set')
  const url = new URL(BASE_URL)
  url.searchParams.set('apikey', API_KEY)
  url.searchParams.set('t', title)
  if (year) url.searchParams.set('y', year)
  const res = await fetch(url.toString())
  if (!res.ok) throw new Error(`OMDb request failed: ${res.status}`)
  const data = (await res.json()) as OmdbResponse
  if (data.Response !== 'True' || !data.Ratings) return undefined
  const rt = data.Ratings.find((r) => r.Source === 'Rotten Tomatoes')
  if (!rt) return undefined
  const match = /(\d+)%/.exec(rt.Value)
  return match ? Number(match[1]) : undefined
}
