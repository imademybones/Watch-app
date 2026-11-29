import type { WatchStatus } from '../types'

const LABELS: Record<WatchStatus, string> = {
  to_watch: 'To watch',
  watching: 'Watching',
  watched: 'Watched',
}

const STYLES: Record<WatchStatus, string> = {
  to_watch: 'bg-slate-700 text-slate-100',
  watching: 'bg-amber-600 text-amber-50',
  watched: 'bg-emerald-700 text-emerald-50',
}

export function StatusBadge({ status, onClick }: { status: WatchStatus; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title="Click to change status"
      className={`rounded-full px-2.5 py-1 text-xs font-medium transition hover:brightness-110 ${STYLES[status]}`}
    >
      {LABELS[status]}
    </button>
  )
}
