import { getSupabaseClient } from '../services/supabaseClient'
import type { NewWatchItem, WatchItem } from '../types'
import { seedItems } from './seed'
import type { Repository } from './repositoryTypes'

const TABLE = 'watch_items'

/** Row shape as stored in Postgres (snake_case). */
interface Row {
  id: string
  title: string
  category: WatchItem['category']
  season_info: string | null
  streaming_services: string[] | null
  genre: string | null
  poster_path: string | null
  watch_together: boolean
  rotten_tomatoes_rating: number | null
  status: WatchItem['status']
  notes: string | null
  added_at: string
}

function fromRow(row: Row): WatchItem {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    seasonInfo: row.season_info ?? undefined,
    streamingServices: row.streaming_services?.length ? row.streaming_services : undefined,
    genre: row.genre ?? undefined,
    posterPath: row.poster_path ?? undefined,
    watchTogether: row.watch_together,
    rottenTomatoesRating: row.rotten_tomatoes_rating ?? undefined,
    status: row.status,
    notes: row.notes ?? undefined,
    addedAt: row.added_at,
  }
}

function toInsertRow(item: NewWatchItem) {
  return {
    title: item.title,
    category: item.category,
    season_info: item.seasonInfo ?? null,
    streaming_services: item.streamingServices?.length ? item.streamingServices : null,
    genre: item.genre ?? null,
    poster_path: item.posterPath ?? null,
    watch_together: item.watchTogether,
    rotten_tomatoes_rating: item.rottenTomatoesRating ?? null,
    status: item.status ?? 'to_watch',
    notes: item.notes ?? null,
  }
}

function toPatchRow(patch: Partial<WatchItem>) {
  const row: Record<string, unknown> = {}
  if ('title' in patch) row.title = patch.title
  if ('category' in patch) row.category = patch.category
  if ('seasonInfo' in patch) row.season_info = patch.seasonInfo ?? null
  if ('streamingServices' in patch) row.streaming_services = patch.streamingServices?.length ? patch.streamingServices : null
  if ('genre' in patch) row.genre = patch.genre ?? null
  if ('posterPath' in patch) row.poster_path = patch.posterPath ?? null
  if ('watchTogether' in patch) row.watch_together = patch.watchTogether
  if ('rottenTomatoesRating' in patch) row.rotten_tomatoes_rating = patch.rottenTomatoesRating ?? null
  if ('status' in patch) row.status = patch.status
  if ('notes' in patch) row.notes = patch.notes ?? null
  return row
}

function client() {
  const c = getSupabaseClient()
  if (!c) throw new Error('Supabase is not configured')
  return c
}

/**
 * Stores the watchlist in a shared Supabase table, with realtime updates so
 * every device sees the same list. See supabase/schema.sql for the table +
 * policies this expects.
 */
export const supabaseRepository: Repository = {
  async ensureSeeded() {
    const { count, error } = await client().from(TABLE).select('*', { count: 'exact', head: true })
    if (error) throw error
    if (count && count > 0) return
    const rows = seedItems.map((item) => toInsertRow(item))
    const { error: insertError } = await client().from(TABLE).insert(rows)
    if (insertError) throw insertError
  },

  async getItems() {
    const { data, error } = await client().from(TABLE).select('*').order('added_at', { ascending: false })
    if (error) throw error
    return (data as Row[]).map(fromRow)
  },

  async addItem(item) {
    const { data, error } = await client().from(TABLE).insert(toInsertRow(item)).select().single()
    if (error) throw error
    return fromRow(data as Row)
  },

  async updateItem(id, patch) {
    const { error } = await client().from(TABLE).update(toPatchRow(patch)).eq('id', id)
    if (error) throw error
  },

  async deleteItem(id) {
    const { error } = await client().from(TABLE).delete().eq('id', id)
    if (error) throw error
  },

  subscribe(onChange) {
    const channel = client()
      .channel(`${TABLE}-changes`)
      .on('postgres_changes', { event: '*', schema: 'public', table: TABLE }, () => onChange())
      .subscribe()
    return () => {
      client().removeChannel(channel)
    }
  },
}
