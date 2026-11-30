export default function Field({ label, id, error, hint, as: Tag = 'input', action, children, ...props }) {
  const messageId = `${id}-message`
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <div className="relative">
        <Tag
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? messageId : undefined}
          className={`w-full rounded-md border bg-surface px-3 py-2 text-sm text-slate-900 focus:border-ink-600 focus:outline-none focus:ring-2 focus:ring-ink-100 ${
            error ? 'border-red-400' : 'border-slate-300'
          } ${action ? 'pr-16' : ''}`}
          {...props}
        >
          {children}
        </Tag>
        {action && <div className="absolute inset-y-0 right-1 flex items-center">{action}</div>}
      </div>
      {error ? (
        <p id={messageId} className="mt-1 text-xs text-red-700 dark:text-red-400">{error}</p>
      ) : hint ? (
        <p id={messageId} className="mt-1 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  )
}
