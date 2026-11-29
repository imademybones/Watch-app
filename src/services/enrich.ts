import type { WatchItem } from '../types'
import { enrichFromTmdb, hasTmdbKey } from './tmdb'
import { getRottenTomatoesRating, hasOmdbKey } from './omdb'

export function hasAnyApiKey(): boolean {
  return hasTmdbKey() || hasOmdbKey()
}

export interface EnrichmentResult {
  genre?: string
  streamingServices?: string[]
  rottenTomatoesRating?: number
  posterPath?: string
}

/** Fetches whatever metadata is available for an item, given whichever API keys are configured. */
export async function enrichItem(item: Pick<WatchItem, 'title' | 'category'>): Promise<EnrichmentResult> {
  const result: EnrichmentResult = {}

  if (hasTmdbKey()) {
    try {
      const data = await enrichFromTmdb(item.title, item.category)
      result.genre = data?.genre
      result.streamingServices = data?.streamingServices
      result.posterPath = data?.posterPath
    } catch (err) {
      console.warn(`TMDB lookup failed for "${item.title}"`, err)
    }
  }

  if (hasOmdbKey()) {
    try {
      result.rottenTomatoesRating = await getRottenTomatoesRating(item.title)
    } catch (err) {
      console.warn(`OMDb lookup failed for "${item.title}"`, err)
    }
  }

  return result
}
