import usePageTitle from '../hooks/usePageTitle'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMyApplications } from '../services/applicationService'
import { getErrorMessage } from '../services/api'
import { STATUS, IN_PROGRESS_STATUSES } from '../constants/status'
import { formatDate, firstName } from '../utils/format'
import StatusBadge from '../components/StatusBadge'
import Alert from '../components/ui/Alert'
import Button, { buttonClass } from '../components/ui/Button'

const columns = 'sm:grid-cols-[1fr_1fr_1fr_1.6fr_auto]'

function SummaryStrip({ applications }) {
  const count = (statuses) => applications.filter((a) => statuses.includes(a.status)).length
  const items = [
    { label: 'Applications', value: applications.length },
    { label: 'In progress', value: count(IN_PROGRESS_STATUSES) },
    { label: 'Need your action', value: count(['ACTION_REQUIRED']) },
    { label: 'Approved', value: count(['APPROVED']) },
  ]
  return (
    <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="bg-surface px-5 py-4">
          <dt className="text-sm text-slate-500">{item.label}</dt>
          <dd className="mt-1 text-2xl font-semibold text-ink-900">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

function LoadingRows() {
  return (
    <ul className="divide-y divide-slate-100" aria-label="Loading applications">
      {[0, 1, 2].map((i) => (
        <li key={i} className="flex animate-pulse gap-6 px-6 py-5">
          <div className="h-4 w-24 rounded bg-slate-200" />
          <div className="h-4 w-20 rounded bg-slate-100" />
          <div className="h-4 w-32 rounded bg-slate-100" />
        </li>
      ))}
    </ul>
  )
}

function EmptyState() {
  return (
    <div className="px-6 py-14 text-center">
      <h2 className="text-lg font-semibold text-ink-900">No applications yet</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
        Opening an account takes three steps: a short form, photos of your Aadhaar and PAN cards, and a quick review.
      </p>
      <Link to="/applications/new" className={buttonClass('primary', 'mt-6')}>
        Start an application
      </Link>
    </div>
  )
}

function ApplicationRow({ app }) {
  const info = STATUS[app.status]
  return (
    <li>
      <Link
        to={`/applications/${app.id}`}
        className={`grid gap-2 px-6 py-4 transition-colors hover:bg-slate-50 sm:items-center sm:gap-4 ${columns}`}
      >
        <span className="font-semibold text-ink-900">{app.id}</span>
        <span className="text-sm text-slate-600">
          <span className="text-slate-400 sm:hidden">Started </span>
          {formatDate(app.createdAt)}
        </span>
        <span className="text-sm text-slate-600">
          <span className="text-slate-400 sm:hidden">Updated </span>
          {formatDate(app.updatedAt)}
        </span>
        <span>
          <StatusBadge status={app.status} />
          {info && <span className="mt-1 block text-xs text-slate-500">{info.summary}</span>}
        </span>
        <span className="text-sm font-medium text-ink-700">View</span>
      </Link>
    </li>
  )
}

export default function Dashboard() {
  usePageTitle('My applications')
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setApplications(await getMyApplications())
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const needsAction = applications.filter((a) => a.status === 'ACTION_REQUIRED')

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">My applications</h1>
          <p className="mt-1 text-sm text-slate-600">
            {user?.name ? `Hello ${firstName(user.name)}. ` : ''}Follow each application from submission to decision.
          </p>
        </div>
        <Link to="/applications/new" className={buttonClass()}>
          Start a new application
        </Link>
      </div>

      {needsAction.length > 0 && (
        <Alert tone="warning" title="An application needs your attention" className="mt-6">
          {needsAction.map((a) => (
            <Link key={a.id} to={`/applications/${a.id}`} className="mr-4 font-medium underline">
              Open {a.id}
            </Link>
          ))}
        </Alert>
      )}

      {!loading && !error && applications.length > 0 && <SummaryStrip applications={applications} />}

      <section className="mt-8 rounded-xl border border-slate-200 bg-surface">
        <div className={`hidden gap-4 border-b border-slate-200 px-6 py-3 text-xs font-medium text-slate-500 sm:grid ${columns}`}>
          <span>Application</span>
          <span>Started</span>
          <span>Last update</span>
          <span>Status</span>
          <span className="sr-only">Open</span>
        </div>

        {loading && <LoadingRows />}

        {!loading && error && (
          <div className="space-y-4 p-6">
            <Alert tone="error" title="Your applications could not be loaded">
              {error}
            </Alert>
            <Button variant="secondary" onClick={load}>
              Try again
            </Button>
          </div>
        )}

        {!loading && !error && applications.length === 0 && <EmptyState />}

        {!loading && !error && applications.length > 0 && (
          <ul className="divide-y divide-slate-100">
            {applications.map((app) => (
              <ApplicationRow key={app.id} app={app} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
