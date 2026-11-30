export default function Stepper({ steps, current }) {
  return (
    <ol className="mt-6 flex items-center gap-2 sm:gap-4" aria-label="Application progress">
      {steps.map((label, index) => {
        const done = index < current
        const active = index === current
        return (
          <li key={label} className="flex flex-1 items-center gap-2 sm:gap-3" aria-current={active ? 'step' : undefined}>
            <span
              className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold ${
                done ? 'bg-ink-900 text-white' : active ? 'border-2 border-ink-900 text-ink-900' : 'border border-slate-300 text-slate-400'
              }`}
            >
              {done ? '✓' : index + 1}
            </span>
            <span className={`hidden text-sm sm:inline ${active ? 'font-semibold text-ink-900' : done ? 'text-slate-700' : 'text-slate-400'}`}>
              {label}
            </span>
            {index < steps.length - 1 && <span className={`h-px flex-1 ${done ? 'bg-ink-900' : 'bg-slate-200'}`} aria-hidden="true" />}
          </li>
        )
      })}
    </ol>
  )
}
