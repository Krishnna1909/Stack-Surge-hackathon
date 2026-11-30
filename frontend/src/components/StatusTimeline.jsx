import { STATUS } from '../constants/status'
import { formatDateTime } from '../utils/format'

export default function StatusTimeline({ history = [] }) {
  const entries = [...history].reverse()
  return (
    <ol className="relative space-y-6 border-l border-slate-200 pl-6">
      {entries.map((entry, index) => (
        <li key={`${entry.status}-${entry.at}`} className="relative">
          <span
            aria-hidden="true"
            className={`absolute -left-[31px] top-1 h-3 w-3 rounded-full ring-4 ring-surface ${index === 0 ? 'bg-brand' : 'bg-slate-300'}`}
          />
          <p className="text-sm font-medium text-slate-900">{STATUS[entry.status]?.label || entry.status}</p>
          {entry.note && <p className="mt-0.5 text-sm text-slate-600">{entry.note}</p>}
          <p className="mt-1 text-xs text-slate-400">{formatDateTime(entry.at)}</p>
        </li>
      ))}
    </ol>
  )
}
