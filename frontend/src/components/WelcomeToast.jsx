import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { firstName } from '../utils/format'

export default function WelcomeToast() {
  const { user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (location.state?.welcome) {
      setVisible(true)
      navigate(location.pathname, { replace: true, state: {} })
    }
  }, [location.state, location.pathname, navigate])

  useEffect(() => {
    if (!visible) return undefined
    const timer = setTimeout(() => setVisible(false), 6000)
    return () => clearTimeout(timer)
  }, [visible])

  if (!visible || !user) return null

  const isEmployee = user.role === 'EMPLOYEE'
  const name = firstName(user.name) || 'there'

  return (
    <div
      role="status"
      className="fixed bottom-6 right-4 z-50 w-[min(24rem,calc(100%-2rem))] animate-[toast-in_0.3s_ease-out] rounded-xl border border-slate-200 bg-surface p-4 shadow-lg"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand text-sm font-semibold text-brand-fg">
          {name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink-900">Welcome, {name}</p>
          <p className="mt-0.5 text-sm text-slate-600">
            You are signed in as {isEmployee ? 'an employee' : 'a customer'}.{' '}
            {isEmployee ? 'Your review queue is below.' : 'Your applications are below.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Dismiss"
          className="rounded-md px-1.5 text-lg leading-none text-slate-400 hover:text-slate-700"
        >
          ×
        </button>
      </div>
    </div>
  )
}
