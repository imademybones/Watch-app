import { useEffect, useRef, useState } from 'react'
import { getRottenTomatoesRating, hasOmdbKey } from '../services/omdb'
import { getWatchProviders, hasTmdbKey, posterUrl, searchMulti, type TmdbSearchMatch } from '../services/tmdb'
import type { Category, WatchItem, WatchStatus } from '../types'

export interface ItemFormValues {
  title: string
  category: Category
  seasonInfo: string
  /** Comma-separated in the UI; split into an array on save. */
  streamingServices: string
  genre: string
  posterPath: string
  watchTogether: boolean
  rottenTomatoesRating: string
  status: WatchStatus
  notes: string
}

function toValues(item?: WatchItem): ItemFormValues {
  return {
    title: item?.title ?? '',
    category: item?.category ?? 'movie',
    seasonInfo: item?.seasonInfo ?? '',
    streamingServices: item?.streamingServices?.join(', ') ?? '',
    genre: item?.genre ?? '',
    posterPath: item?.posterPath ?? '',
    watchTogether: item?.watchTogether ?? false,
    rottenTomatoesRating: item?.rottenTomatoesRating?.toString() ?? '',
    status: item?.status ?? 'to_watch',
    notes: item?.notes ?? '',
  }
}

interface Props {
  item?: WatchItem
  onCancel: () => void
  onSave: (values: ItemFormValues) => void
}

export function ItemForm({ item, onCancel, onSave }: Props) {
  const [values, setValues] = useState<ItemFormValues>(() => toValues(item))
  const [suggestions, setSuggestions] = useState<TmdbSearchMatch[]>([])
  const [searching, setSearching] = useState(false)
  const skipNextSearch = useRef(false)

  const set = <K extends keyof ItemFormValues>(key: K, value: ItemFormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }))

  useEffect(() => {
    if (skipNextSearch.current) {
      skipNextSearch.current = false
      return
    }
    if (!hasTmdbKey() || values.title.trim().length < 2) {
      setSuggestions([])
      return
    }
    let cancelled = false
    setSearching(true)
    const timer = setTimeout(async () => {
      try {
        const results = await searchMulti(values.title.trim())
        if (!cancelled) setSuggestions(results)
      } catch {
        if (!cancelled) setSuggestions([])
      } finally {
        if (!cancelled) setSearching(false)
      }
    }, 350)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values.title])

  const handleSelect = async (match: TmdbSearchMatch) => {
    skipNextSearch.current = true
    setSuggestions([])
    setValues((prev) => ({
      ...prev,
      title: match.title,
      category: match.category,
      genre: match.genre ?? prev.genre,
      posterPath: match.posterPath ?? prev.posterPath,
    }))

    try {
      const services = await getWatchProviders(match.id, match.category)
      if (services.length > 0) set('streamingServices', services.join(', '))
    } catch {
      // best-effort — leave streaming services blank if this fails
    }

    if (hasOmdbKey()) {
      try {
        const rating = await getRottenTomatoesRating(match.title, match.year)
        if (typeof rating === 'number') set('rottenTomatoesRating', String(rating))
      } catch {
        // best-effort — OMDb often has no RT score on file anyway
      }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!values.title.trim()) return
    onSave(values)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-md flex-col gap-3 rounded-xl bg-slate-800 p-5 text-slate-100 shadow-xl"
      >
        <h2 className="text-lg font-semibold">{item ? 'Edit title' : 'Add something to watch'}</h2>

        <label className="relative flex flex-col gap-1 text-sm">
          Title
          <div className="flex items-center gap-2">
            {values.posterPath && (
              <img
                src={posterUrl(values.posterPath, 'w92')}
                alt=""
                className="h-10 w-7 shrink-0 rounded object-cover"
              />
            )}
            <input
              autoFocus
              required
              autoComplete="off"
              value={values.title}
              onChange={(e) => {
                set('title', e.target.value)
                set('posterPath', '')
              }}
              placeholder={hasTmdbKey() ? 'Start typing to search…' : undefined}
              className="w-full rounded-lg bg-slate-900 px-3 py-2 outline-none ring-1 ring-slate-600 focus:ring-indigo-400"
            />
          </div>
          {(searching || suggestions.length > 0) && (
            <ul className="absolute top-full z-10 mt-1 w-full overflow-hidden rounded-lg bg-slate-900 shadow-lg ring-1 ring-slate-600">
              {searching && suggestions.length === 0 && (
                <li className="px-3 py-2 text-xs text-slate-400">Searching…</li>
              )}
              {suggestions.map((match) => (
                <li key={`${match.category}-${match.id}`}>
                  <button
                    type="button"
                    onClick={() => handleSelect(match)}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-700"
                  >
                    {match.posterPath ? (
                      <img src={posterUrl(match.posterPath, 'w92')} alt="" className="h-10 w-7 shrink-0 rounded object-cover" />
                    ) : (
                      <span className="flex h-10 w-7 shrink-0 items-center justify-center rounded bg-slate-700 text-xs">
                        {match.category === 'movie' ? '🎬' : '📺'}
                      </span>
                    )}
                    <span className="flex-1">
                      {match.title}
                      {match.year && <span className="text-slate-400"> ({match.year})</span>}
                    </span>
                    <span className="rounded bg-slate-700 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-slate-300">
                      {match.category === 'movie' ? 'Movie' : 'TV'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </label>

        <div className="flex gap-3">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
            Category
            <select
              value={values.category}
              onChange={(e) => set('category', e.target.value as Category)}
              className="rounded-lg bg-slate-900 px-3 py-2 ring-1 ring-slate-600"
            >
              <option value="movie">Movie</option>
              <option value="tv">TV show</option>
            </select>
          </label>
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
            Status
            <select
              value={values.status}
              onChange={(e) => set('status', e.target.value as WatchStatus)}
              className="rounded-lg bg-slate-900 px-3 py-2 ring-1 ring-slate-600"
            >
              <option value="to_watch">To watch</option>
              <option value="watching">Watching</option>
              <option value="watched">Watched</option>
            </select>
          </label>
        </div>

        {values.category === 'tv' && (
          <label className="flex flex-col gap-1 text-sm">
            Season(s)
            <input
              placeholder="e.g. Season 2, or All seasons"
              value={values.seasonInfo}
              onChange={(e) => set('seasonInfo', e.target.value)}
              className="rounded-lg bg-slate-900 px-3 py-2 ring-1 ring-slate-600"
            />
          </label>
        )}

        <div className="flex gap-3">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
            Streaming service(s)
            <input
              placeholder="e.g. Netflix, Disney Plus"
              value={values.streamingServices}
              onChange={(e) => set('streamingServices', e.target.value)}
              className="rounded-lg bg-slate-900 px-3 py-2 ring-1 ring-slate-600"
            />
          </label>
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
            Genre
            <input
              value={values.genre}
              onChange={(e) => set('genre', e.target.value)}
              className="rounded-lg bg-slate-900 px-3 py-2 ring-1 ring-slate-600"
            />
          </label>
        </div>

        <div className="flex items-end gap-3">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
            Rotten Tomatoes %
            <input
              type="number"
              min={0}
              max={100}
              value={values.rottenTomatoesRating}
              onChange={(e) => set('rottenTomatoesRating', e.target.value)}
              className="rounded-lg bg-slate-900 px-3 py-2 ring-1 ring-slate-600"
            />
          </label>
          <label className="flex min-w-0 flex-1 items-center gap-2 pb-2 text-sm">
            <input
              type="checkbox"
              checked={values.watchTogether}
              onChange={(e) => set('watchTogether', e.target.checked)}
              className="h-4 w-4"
            />
            Watch together
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm">
          Notes
          <textarea
            value={values.notes}
            onChange={(e) => set('notes', e.target.value)}
            rows={2}
            className="rounded-lg bg-slate-900 px-3 py-2 ring-1 ring-slate-600"
          />
        </label>

        <div className="mt-2 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-slate-700">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium hover:bg-indigo-500">
            Save
          </button>
        </div>
      </form>
    </div>
  )
}
