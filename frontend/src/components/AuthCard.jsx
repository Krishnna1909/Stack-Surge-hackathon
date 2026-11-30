const STEPS = ['Tell us about yourself', 'Add photos of your Aadhaar and PAN cards', 'Track your application here']

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

// Slow, faint brand-coloured glow and dot grid behind the sign-in pages.
function AuthBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="auth-dots absolute inset-0" />
      <div className="absolute -left-40 -top-32 h-[34rem] w-[34rem] rounded-full bg-ink-200 opacity-50 blur-3xl animate-[drift-a_30s_ease-in-out_infinite] motion-reduce:animate-none" />
      <div className="absolute -bottom-48 -right-40 h-[38rem] w-[38rem] rounded-full bg-brand opacity-[0.12] blur-3xl animate-[drift-b_36s_ease-in-out_infinite] motion-reduce:animate-none" />
    </div>
  )
}

export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <>
      <AuthBackground />
      <div className="relative mx-auto grid w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm lg:grid-cols-[1fr_1.1fr]">
        <aside className="relative hidden overflow-hidden bg-brand p-10 text-brand-fg lg:flex lg:flex-col">
          <svg
            viewBox="0 0 400 400"
            className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 opacity-10"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            {[60, 100, 140, 180].map((r) => (
              <circle key={r} cx="200" cy="200" r={r} strokeWidth="2" />
            ))}
          </svg>
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 motion-reduce:hidden">
            {[0, 2.5, 5, 7.5].map((delay) => (
              <span
                key={delay}
                className="absolute inset-0 rounded-full border-2 border-current opacity-0 animate-[ripple_10s_ease-out_infinite]"
                style={{ animationDelay: `${delay}s` }}
              />
            ))}
          </div>

          <p className="text-sm font-medium opacity-80">FinBridge Financial Services</p>
          <h2 className="mt-6 text-3xl font-semibold leading-tight">Open your FinBridge account from home.</h2>

          <ol className="mt-10 space-y-5">
            {STEPS.map((step, index) => (
              <li key={step} className="flex items-center gap-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-current text-sm font-semibold opacity-90">
                  {index + 1}
                </span>
                <span className="text-sm opacity-90">{step}</span>
              </li>
            ))}
          </ol>

          <p className="mt-auto flex gap-2 pt-12 text-sm opacity-80">
            <LockIcon />
            Your documents stay in private storage and are opened only by authorised reviewers.
          </p>
        </aside>

        <div className="p-8 sm:p-10">
          <h1 className="text-2xl font-semibold text-ink-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          <div className="mt-6">{children}</div>
          {footer && <p className="mt-8 border-t border-slate-200 pt-6 text-center text-sm text-slate-600">{footer}</p>}
          <p className="mt-6 flex justify-center gap-2 text-xs text-slate-500 lg:hidden">
            <LockIcon />
            Your documents stay in private storage.
          </p>
        </div>
      </div>
    </>
  )
}
