export type Category = 'tv' | 'movie'

export type WatchStatus = 'to_watch' | 'watching' | 'watched'

export interface WatchItem {
  id: string
  title: string
  category: Category
  /** Free text, e.g. "Season 2", "Seasons 2-3", "All 6 seasons". TV only. */
  seasonInfo?: string
  streamingServices?: string[]
  genre?: string
  /** TMDB poster path, e.g. "/abc123.jpg" — combine with a size via posterUrl(). */
  posterPath?: string
  watchTogether: boolean
  /** Rotten Tomatoes score, 0-100. */
  rottenTomatoesRating?: number
  status: WatchStatus
  notes?: string
  addedAt: string
}

export type NewWatchItem = Omit<WatchItem, 'id' | 'addedAt' | 'status'> & {
  status?: WatchStatus
}
