import usePageTitle from '../hooks/usePageTitle'
import { useAuth } from '../context/AuthContext'
import { firstName } from '../utils/format'

export default function EmployeeHome() {
  usePageTitle('Review queue')
  const { user } = useAuth()

  return (
    <div>
      <h1 className="text-2xl font-semibold text-ink-900">Review queue</h1>
      <p className="mt-1 text-sm text-slate-600">
        Hello {firstName(user?.name)}. You are signed in as an employee.
      </p>

      <section className="mt-8 rounded-xl border border-slate-200 bg-surface p-8">
        <h2 className="text-lg font-semibold text-ink-900">Applications waiting for review</h2>
        <p className="mt-2 max-w-xl text-sm text-slate-600">
          The employee review dashboard plugs in at this route. It will list applications with their document
          checks, OCR confidence and AI summary, so you can approve, reject or request a correction.
        </p>
      </section>
    </div>
  )
}
