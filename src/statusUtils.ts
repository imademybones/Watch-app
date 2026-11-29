import type { WatchStatus } from './types'

const ORDER: WatchStatus[] = ['to_watch', 'watching', 'watched']

export function nextStatus(status: WatchStatus): WatchStatus {
  const index = ORDER.indexOf(status)
  return ORDER[(index + 1) % ORDER.length]
}
