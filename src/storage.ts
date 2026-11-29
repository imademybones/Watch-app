import { seedItems } from './data/seed'
import type { NewWatchItem, WatchItem } from './types'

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

/** Seeds the starter watchlist on first run. No-op if anything is already stored. */
export function ensureSeeded(): void {
  if (localStorage.getItem(STORAGE_KEY)) return
  const now = new Date().toISOString()
  const items: WatchItem[] = seedItems.map((item) => ({
    ...item,
    id: makeId(),
    addedAt: now,
  }))
  writeAll(items)
}

export function getItems(): WatchItem[] {
  return readAll()
}

export function addItem(item: NewWatchItem): WatchItem {
  const items = readAll()
  const created: WatchItem = {
    ...item,
    id: makeId(),
    status: item.status ?? 'to_watch',
    addedAt: new Date().toISOString(),
  }
  writeAll([created, ...items])
  return created
}

export function updateItem(id: string, patch: Partial<WatchItem>): void {
  const items = readAll()
  const next = items.map((item) => (item.id === id ? { ...item, ...patch } : item))
  writeAll(next)
}

export function deleteItem(id: string): void {
  const items = readAll().filter((item) => item.id !== id)
  writeAll(items)
}
