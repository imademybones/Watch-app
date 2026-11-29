import { useState } from 'react'
import { nextStatus } from '../statusUtils'
import { getServiceUrl } from '../services/streamingLinks'
import { posterUrl } from '../services/tmdb'
import type { WatchItem } from '../types'
import { StatusBadge } from './StatusBadge'

interface Props {
  item: WatchItem
  canEnrich: boolean
  onUpdate: (patch: Partial<WatchItem>) => void
  onDelete: () => void
  onEdit: () => void
  onEnrich: () => Promise<void>
}

export function ItemCard({ item, canEnrich, onUpdate, onDelete, onEdit, onEnrich }: Props) {
  const [enriching, setEnriching] = useState(false)

  const handleEnrich = async () => {
    setEnriching(true)
    try {
      await onEnrich()
    } finally {
      setEnriching(false)
    }
  }

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-slate-700/60 bg-slate-800/60 p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="flex gap-3">
          {item.posterPath ? (
            <img
              src={posterUrl(item.posterPath)}
              alt=""
              className="h-20 w-14 shrink-0 rounded object-cover"
            />
          ) : (
            <span className="flex h-20 w-14 shrink-0 items-center justify-center rounded bg-slate-700 text-xl">
              {item.category === 'tv' ? '📺' : '🎬'}
            </span>
          )}
          <div>
            <h3 className="text-base font-semibold text-slate-50">{item.title}</h3>
            <div className="mt-1 flex flex-wrap gap-1.5 text-xs text-slate-300">
              <span className="rounded bg-slate-700 px-1.5 py-0.5 uppercase tracking-wide">
                {item.category === 'tv' ? 'TV' : 'Movie'}
              </span>
              {item.seasonInfo && <span className="rounded bg-slate-700 px-1.5 py-0.5">{item.seasonInfo}</span>}
              {item.genre && <span className="rounded bg-slate-700 px-1.5 py-0.5">{item.genre}</span>}
              {item.streamingServices?.map((service) => {
                const url = getServiceUrl(service)
                return url ? (
                  <a
                    key={service}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Open ${service}`}
                    className="rounded bg-indigo-700/70 px-1.5 py-0.5 underline-offset-2 hover:underline"
                  >
                    {service}
                  </a>
                ) : (
                  <span key={service} className="rounded bg-indigo-700/70 px-1.5 py-0.5">
                    {service}
                  </span>
                )
              })}
              {typeof item.rottenTomatoesRating === 'number' && (
                <span className="rounded bg-rose-700/70 px-1.5 py-0.5">🍅 {item.rottenTomatoesRating}%</span>
              )}
            </div>
            {item.notes && <p className="mt-1 text-xs text-slate-400">{item.notes}</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onUpdate({ watchTogether: !item.watchTogether })}
          title={item.watchTogether ? 'Watching together — tap for solo' : 'Watching solo — tap for together'}
          className={`shrink-0 rounded-full p-2 text-lg transition ${
            item.watchTogether ? 'bg-pink-600/80' : 'bg-slate-700 opacity-60 hover:opacity-100'
          }`}
        >
          {item.watchTogether ? '👫' : '🧍'}
        </button>
      </div>

      <div className="flex items-center justify-between gap-2">
        <StatusBadge status={item.status} onClick={() => onUpdate({ status: nextStatus(item.status) })} />
        <div className="flex items-center gap-1.5 text-sm">
          <button
            type="button"
            onClick={handleEnrich}
            disabled={!canEnrich || enriching}
            title={canEnrich ? 'Fetch genre / streaming service / rating' : 'Add API keys to enable'}
            className="rounded-lg px-2 py-1 text-slate-300 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {enriching ? '…' : '✨'}
          </button>
          <button type="button" onClick={onEdit} className="rounded-lg px-2 py-1 text-slate-300 hover:bg-slate-700">
            ✏️
          </button>
          <button type="button" onClick={onDelete} className="rounded-lg px-2 py-1 text-slate-300 hover:bg-slate-700">
            🗑️
          </button>
        </div>
      </div>
    </li>
  )
}
