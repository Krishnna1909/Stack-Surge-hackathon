export default function Field({ label, id, error, hint, as: Tag = 'input', children, ...props }) {
  const messageId = `${id}-message`
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <Tag
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? messageId : undefined}
        className={`w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 focus:border-ink-600 focus:outline-none focus:ring-2 focus:ring-ink-100 ${
          error ? 'border-red-400' : 'border-slate-300'
        }`}
        {...props}
      >
        {children}
      </Tag>
      {error ? (
        <p id={messageId} className="mt-1 text-xs text-red-700">{error}</p>
      ) : hint ? (
        <p id={messageId} className="mt-1 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  )
}
