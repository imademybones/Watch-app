import type { WatchItem } from '../types'

/**
 * Starting watchlist, carried over from the notes that kicked off this project.
 * Streaming service, genre and Rotten Tomatoes rating are left blank here —
 * use the "Enrich" action (TMDB + OMDb) to fill those in once API keys are set,
 * or edit an item to fill them in by hand.
 */
export const seedItems: Omit<WatchItem, 'id' | 'addedAt'>[] = [
  { title: 'The Bear', category: 'tv', watchTogether: false, status: 'to_watch' },
  { title: 'Blade Runner 2099', category: 'tv', watchTogether: false, status: 'to_watch' },
  { title: 'Dexter: Resurrection', category: 'tv', seasonInfo: 'Season 2', watchTogether: false, status: 'to_watch' },
  { title: 'The Rings of Power', category: 'tv', seasonInfo: 'Seasons 2-3', watchTogether: false, status: 'to_watch' },
  { title: 'Reacher', category: 'tv', watchTogether: false, status: 'to_watch' },
  { title: 'Power', category: 'tv', watchTogether: false, status: 'to_watch' },
  { title: 'The Gilded Age', category: 'tv', watchTogether: false, status: 'to_watch' },
  { title: 'The Chosen', category: 'tv', seasonInfo: 'All 6 seasons', watchTogether: false, status: 'to_watch' },
  { title: 'Harry Potter and the Philosopher’s Stone', category: 'movie', watchTogether: false, status: 'to_watch' },
  { title: 'Arnold', category: 'tv', genre: 'Documentary', watchTogether: false, status: 'to_watch', notes: 'Netflix documentary' },
  { title: 'Mary', category: 'movie', watchTogether: false, status: 'to_watch', notes: '2024' },
  { title: 'The Odyssey', category: 'movie', watchTogether: false, status: 'to_watch' },
  { title: 'The Devil Wears Prada 2', category: 'movie', watchTogether: false, status: 'to_watch' },
  { title: 'Last Christmas', category: 'movie', watchTogether: false, status: 'to_watch' },
  { title: 'The Holiday', category: 'movie', watchTogether: false, status: 'to_watch' },
  { title: 'Love Actually', category: 'movie', watchTogether: false, status: 'to_watch' },
  { title: "National Lampoon's Christmas Vacation", category: 'movie', watchTogether: false, status: 'to_watch' },
  { title: 'The Grinch', category: 'movie', watchTogether: false, status: 'to_watch', notes: 'Live action' },
]
