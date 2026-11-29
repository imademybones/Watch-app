import type { NewWatchItem, WatchItem } from '../types'

export interface Repository {
  /** Seeds the starter watchlist if the store is empty. Safe to call repeatedly. */
  ensureSeeded(): Promise<void>
  getItems(): Promise<WatchItem[]>
  addItem(item: NewWatchItem): Promise<WatchItem>
  updateItem(id: string, patch: Partial<WatchItem>): Promise<void>
  deleteItem(id: string): Promise<void>
  /** Calls `onChange` whenever the data might have changed elsewhere. Returns an unsubscribe function. */
  subscribe(onChange: () => void): () => void
}
