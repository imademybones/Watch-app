import { seedItems } from './seed'
import type { Repository } from './repositoryTypes'
import type { NewWatchItem, WatchItem } from '../types'

const STORAGE_KEY = 'wdyww:items:v1'

function makeId(): string {
  return crypto.randomUUID()
}

function readAll(): WatchItem[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []
  try {
    return JSON.parse(raw) as WatchItem[]
  } catch {
    return []
  }
}

function writeAll(items: WatchItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

/**
 * Stores the watchlist in this browser's localStorage. Used when no Supabase
 * project is configured — works great solo, but doesn't sync between devices.
 */
export const localRepository: Repository = {
  async ensureSeeded() {
    if (localStorage.getItem(STORAGE_KEY)) return
    const now = new Date().toISOString()
    const items: WatchItem[] = seedItems.map((item) => ({ ...item, id: makeId(), addedAt: now }))
    writeAll(items)
  },

  async getItems() {
    return readAll()
  },

  async addItem(item: NewWatchItem) {
    const items = readAll()
    const created: WatchItem = {
      ...item,
      id: makeId(),
      status: item.status ?? 'to_watch',
      addedAt: new Date().toISOString(),
    }
    writeAll([created, ...items])
    return created
  },

  async updateItem(id, patch) {
    const items = readAll()
    writeAll(items.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  },

  async deleteItem(id) {
    writeAll(readAll().filter((item) => item.id !== id))
  },

  subscribe(onChange) {
    const handler = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) onChange()
    }
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  },
}
