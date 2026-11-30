const STAGES = [
  { key: 'SUBMITTED', label: 'Submitted' },
  { key: 'PROCESSING', label: 'Document checks' },
  { key: 'UNDER_REVIEW', label: 'Review' },
  { key: 'DECISION', label: 'Decision' },
]

function stageIndex(status) {
  switch (status) {
    case 'SUBMITTED':
      return 0
    case 'PROCESSING':
      return 1
    case 'UNDER_REVIEW':
    case 'ACTION_REQUIRED':
      return 2
    default:
      return 3
  }
}

export default function StatusTracker({ status }) {
  const current = stageIndex(status)
  const paused = status === 'ACTION_REQUIRED'
  const decided = status === 'APPROVED' || status === 'REJECTED'

  const decisionLabel = status === 'APPROVED' ? 'Approved' : status === 'REJECTED' ? 'Not approved' : 'Decision'

  return (
    <ol className="grid grid-cols-4" aria-label="Application progress">
      {STAGES.map((stage, index) => {
        const done = index < current || (decided && index === current)
        const active = index === current && !decided
        const label = stage.key === 'DECISION' ? decisionLabel : stage.label

        let dot = 'border-2 border-slate-300 bg-surface'
        if (done) dot = status === 'REJECTED' && index === 3 ? 'bg-red-700' : 'bg-brand'
        if (active) dot = paused ? 'border-4 border-orange-500 bg-surface' : 'border-4 border-brand bg-surface'

        return (
          <li key={stage.key} className="relative flex flex-col items-center text-center" aria-current={active ? 'step' : undefined}>
            {index > 0 && (
              <span
                aria-hidden="true"
                className={`absolute right-1/2 top-3 h-0.5 w-full -translate-y-1/2 ${index <= current ? 'bg-brand' : 'bg-slate-200'}`}
              />
            )}
            <span className={`relative z-10 grid h-6 w-6 place-items-center rounded-full ${dot}`}>
              {active && !paused && <span className="absolute inset-0 animate-ping rounded-full bg-brand opacity-20" />}
              {done && <span className={`text-[11px] font-bold ${status === 'REJECTED' && index === 3 ? 'text-white' : 'text-brand-fg'}`}>{status === 'REJECTED' && index === 3 ? '✕' : '✓'}</span>}
            </span>
            <span
              className={`mt-2 text-xs sm:text-sm ${
                active ? (paused ? 'font-semibold text-orange-700 dark:text-orange-400' : 'font-semibold text-ink-900') : done ? 'text-slate-700' : 'text-slate-400'
              }`}
            >
              {label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
