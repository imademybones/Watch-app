import { useEffect, useMemo, useState } from 'react'
import { FilterBar, type Filters } from './components/FilterBar'
import { ItemCard } from './components/ItemCard'
import { ItemForm, type ItemFormValues } from './components/ItemForm'
import { repository, usingSharedSync } from './data/repository'
import { hasAnyApiKey, enrichItem } from './services/enrich'
import type { WatchItem } from './types'

const STATUS_ORDER = { to_watch: 0, watching: 1, watched: 2 } as const

function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message
  if (err && typeof err === 'object' && 'message' in err) return String((err as { message: unknown }).message)
  return String(err)
}

const DEFAULT_FILTERS: Filters = {
  search: '',
  category: 'all',
  status: 'all',
  together: 'all',
  genre: '',
  service: '',
}

function fromFormValues(values: ItemFormValues) {
  const rating = Number(values.rottenTomatoesRating)
  return {
    title: values.title.trim(),
    category: values.category,
    seasonInfo: values.category === 'tv' && values.seasonInfo.trim() ? values.seasonInfo.trim() : undefined,
    streamingServices: splitServices(values.streamingServices),
    genre: values.genre.trim() || undefined,
    posterPath: values.posterPath.trim() || undefined,
    watchTogether: values.watchTogether,
    rottenTomatoesRating: values.rottenTomatoesRating.trim() && !Number.isNaN(rating) ? rating : undefined,
    status: values.status,
    notes: values.notes.trim() || undefined,
  }
}

export default function App() {
  const [items, setItems] = useState<WatchItem[]>([])
  const [loading, setLoading] = useState(true)
  const [syncError, setSyncError] = useState<string | undefined>()
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [editing, setEditing] = useState<WatchItem | 'new' | null>(null)
  const canEnrich = hasAnyApiKey()

  const refresh = async () => {
    try {
      setItems(await repository.getItems())
      setSyncError(undefined)
    } catch (err) {
      setSyncError(errorMessage(err))
    }
  }

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        await repository.ensureSeeded()
        const data = await repository.getItems()
        if (!cancelled) setItems(data)
      } catch (err) {
        if (!cancelled) setSyncError(errorMessage(err))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    const unsubscribe = repository.subscribe(() => {
      refresh()
    })
    return () => {
      cancelled = true
      unsubscribe()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const genres = useMemo(() => dedupe(items.map((i) => i.genre)), [items])
  const services = useMemo(() => dedupe(items.flatMap((i) => i.streamingServices ?? [])), [items])

  const visible = useMemo(() => {
    return items
      .filter((item) => {
        const isDocumentary = item.genre?.toLowerCase() === 'documentary'
        if (filters.category === 'documentary' && !isDocumentary) return false
        if (filters.category === 'tv' && (item.category !== 'tv' || isDocumentary)) return false
        if (filters.category === 'movie' && (item.category !== 'movie' || isDocumentary)) return false
        if (filters.status !== 'all' && item.status !== filters.status) return false
        if (filters.together === 'together' && !item.watchTogether) return false
        if (filters.together === 'separate' && item.watchTogether) return false
        if (filters.genre && item.genre !== filters.genre) return false
        if (filters.service && !item.streamingServices?.includes(filters.service)) return false
        if (filters.search && !item.title.toLowerCase().includes(filters.search.toLowerCase())) return false
        return true
      })
      .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.title.localeCompare(b.title))
  }, [items, filters])

  const handleSave = async (values: ItemFormValues) => {
    const data = fromFormValues(values)
    try {
      if (editing && editing !== 'new') {
        await repository.updateItem(editing.id, data)
      } else {
        await repository.addItem(data)
      }
      setEditing(null)
      await refresh()
    } catch (err) {
      setSyncError(errorMessage(err))
    }
  }

  const handleEnrich = async (item: WatchItem) => {
    const result = await enrichItem(item)
    const patch: Partial<WatchItem> = {}
    if (result.genre) patch.genre = result.genre
    if (result.streamingServices?.length) patch.streamingServices = result.streamingServices
    if (typeof result.rottenTomatoesRating === 'number') patch.rottenTomatoesRating = result.rottenTomatoesRating
    if (result.posterPath) patch.posterPath = result.posterPath
    if (Object.keys(patch).length > 0) {
      await repository.updateItem(item.id, patch)
      await refresh()
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 pb-16 text-slate-100">
      <header className="sticky top-0 z-10 border-b border-slate-700/60 bg-slate-900/95 px-4 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold">Waddayawannawatch</h1>
            <p className="text-xs text-slate-400">
              {usingSharedSync ? '☁️ Synced watchlist' : 'Shared watchlist'} — shows &amp; movies, together or solo.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditing('new')}
            className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium hover:bg-indigo-500"
          >
            + Add
          </button>
        </div>
      </header>

      <main className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-4">
        {!usingSharedSync && (
          <p className="rounded-lg bg-slate-800 px-3 py-2 text-xs text-slate-400">
            This list is only stored on this device. Set up Supabase (see README) so it syncs with your partner's.
          </p>
        )}
        {syncError && (
          <p className="rounded-lg bg-rose-900/60 px-3 py-2 text-xs text-rose-100">
            Sync error: {syncError}
          </p>
        )}
        {!canEnrich && (
          <p className="rounded-lg bg-slate-800 px-3 py-2 text-xs text-slate-400">
            Add a TMDB and/or OMDb API key to <code>.env.local</code> to enable the ✨ auto-fill action (see README).
          </p>
        )}

        <FilterBar filters={filters} genres={genres} services={services} onChange={setFilters} />

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">Loading…</p>
        ) : visible.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">Nothing matches those filters.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {visible.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                canEnrich={canEnrich}
                onUpdate={async (patch) => {
                  await repository.updateItem(item.id, patch)
                  await refresh()
                }}
                onDelete={async () => {
                  if (confirm(`Remove "${item.title}"?`)) {
                    await repository.deleteItem(item.id)
                    await refresh()
                  }
                }}
                onEdit={() => setEditing(item)}
                onEnrich={() => handleEnrich(item)}
              />
            ))}
          </ul>
        )}
      </main>

      {editing && (
        <ItemForm
          item={editing === 'new' ? undefined : editing}
          onCancel={() => setEditing(null)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}

function dedupe(values: (string | undefined)[]): string[] {
  return Array.from(new Set(values.filter((v): v is string => Boolean(v)))).sort()
}

function splitServices(value: string): string[] | undefined {
  const services = value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  return services.length > 0 ? services : undefined
}
