import type { WatchStatus } from '../types'

export interface Filters {
  search: string
  category: 'all' | 'tv' | 'movie' | 'documentary'
  status: WatchStatus | 'all'
  together: 'all' | 'together' | 'separate'
  genre: string
  service: string
}

interface Props {
  filters: Filters
  genres: string[]
  services: string[]
  onChange: (filters: Filters) => void
}

const TYPE_TABS: { value: Filters['category']; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'tv', label: 'TV' },
  { value: 'movie', label: 'Movies' },
  { value: 'documentary', label: 'Docos' },
]

export function FilterBar({ filters, genres, services, onChange }: Props) {
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) => onChange({ ...filters, [key]: value })

  const selectClass = 'rounded-lg bg-slate-900 px-2.5 py-2 text-sm ring-1 ring-slate-600'

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-1.5">
        {TYPE_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => set('category', tab.value)}
            className={`flex-1 rounded-lg px-2 py-2 text-sm font-medium transition ${
              filters.category === tab.value
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-900 text-slate-300 ring-1 ring-slate-600 hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          value={filters.search}
          onChange={(e) => set('search', e.target.value)}
          placeholder="Search titles…"
          className="min-w-[10rem] flex-1 rounded-lg bg-slate-900 px-3 py-2 text-sm ring-1 ring-slate-600"
        />
        <select value={filters.status} onChange={(e) => set('status', e.target.value as Filters['status'])} className={selectClass}>
          <option value="all">Any status</option>
          <option value="to_watch">To watch</option>
          <option value="watching">Watching</option>
          <option value="watched">Watched</option>
        </select>
        <select value={filters.together} onChange={(e) => set('together', e.target.value as Filters['together'])} className={selectClass}>
          <option value="all">Together or not</option>
          <option value="together">Watch together</option>
          <option value="separate">Watch separately</option>
        </select>
        {genres.length > 0 && (
          <select value={filters.genre} onChange={(e) => set('genre', e.target.value)} className={selectClass}>
            <option value="">Any genre</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        )}
        {services.length > 0 && (
          <select value={filters.service} onChange={(e) => set('service', e.target.value)} className={selectClass}>
            <option value="">Any service</option>
            {services.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  )
}
