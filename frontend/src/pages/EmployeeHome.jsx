import usePageTitle from '../hooks/usePageTitle'
export default function EmployeeHome() {
  usePageTitle('Review queue')
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8">
      <h1 className="text-2xl font-semibold text-ink-900">Review queue</h1>
      <p className="mt-2 max-w-xl text-sm text-slate-600">
        The employee review dashboard plugs in at this route. Sign in with a customer account to use the
        customer portal.
      </p>
    </div>
  )
}
