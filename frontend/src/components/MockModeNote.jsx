import { USE_MOCK } from '../services/config'

export default function MockModeNote() {
  if (!USE_MOCK) return null
  return (
    <div className="mt-6 rounded-md border border-dashed border-slate-300 px-4 py-3 text-xs leading-relaxed text-slate-500">
      Mock mode is on, so no backend is needed. Any email and password signs you in, and accounts you register keep their name. Use the password{' '}
      <span className="font-semibold text-slate-700">wrong</span> to see a sign-in error. Emails starting with{' '}
      <span className="font-semibold text-slate-700">demo</span> load sample applications, and emails starting with{' '}
      <span className="font-semibold text-slate-700">employee</span> sign in as an employee.
    </div>
  )
}
