import { useState } from 'react'
import type { Category, WatchItem, WatchStatus } from '../types'

export interface ItemFormValues {
  title: string
  category: Category
  seasonInfo: string
  streamingService: string
  genre: string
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
    streamingService: item?.streamingService ?? '',
    genre: item?.genre ?? '',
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

  const set = <K extends keyof ItemFormValues>(key: K, value: ItemFormValues[K]) =>
    setValues((prev) => ({ ...prev, [key]: value }))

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

        <label className="flex flex-col gap-1 text-sm">
          Title
          <input
            autoFocus
            required
            value={values.title}
            onChange={(e) => set('title', e.target.value)}
            className="rounded-lg bg-slate-900 px-3 py-2 outline-none ring-1 ring-slate-600 focus:ring-indigo-400"
          />
        </label>

        <div className="flex gap-3">
          <label className="flex flex-1 flex-col gap-1 text-sm">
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
          <label className="flex flex-1 flex-col gap-1 text-sm">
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
          <label className="flex flex-1 flex-col gap-1 text-sm">
            Streaming service
            <input
              placeholder="e.g. Netflix"
              value={values.streamingService}
              onChange={(e) => set('streamingService', e.target.value)}
              className="rounded-lg bg-slate-900 px-3 py-2 ring-1 ring-slate-600"
            />
          </label>
          <label className="flex flex-1 flex-col gap-1 text-sm">
            Genre
            <input
              value={values.genre}
              onChange={(e) => set('genre', e.target.value)}
              className="rounded-lg bg-slate-900 px-3 py-2 ring-1 ring-slate-600"
            />
          </label>
        </div>

        <div className="flex items-end gap-3">
          <label className="flex flex-1 flex-col gap-1 text-sm">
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
          <label className="flex flex-1 items-center gap-2 pb-2 text-sm">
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
