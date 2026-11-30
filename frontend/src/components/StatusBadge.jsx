import { STATUS } from '../constants/status'

export const toneClasses = {
  ink: 'bg-ink-50 text-ink-800 ring-ink-200',
  amber: 'bg-amber-50 text-amber-900 ring-amber-200',
  orange: 'bg-orange-50 text-orange-800 ring-orange-200',
  green: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  red: 'bg-red-50 text-red-800 ring-red-200',
  grey: 'bg-slate-100 text-slate-600 ring-slate-200',
}

export function Badge({ tone = 'grey', children }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${toneClasses[tone]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {children}
    </span>
  )
}

export default function StatusBadge({ status }) {
  const info = STATUS[status] || { label: status, tone: 'grey' }
  return <Badge tone={info.tone}>{info.label}</Badge>
}
