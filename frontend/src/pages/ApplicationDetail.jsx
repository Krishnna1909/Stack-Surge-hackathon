import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { getApplication } from '../services/applicationService'
import { getErrorMessage } from '../services/api'
import { STATUS } from '../constants/status'
import { formatDate } from '../utils/format'
import StatusBadge from '../components/StatusBadge'
import StatusTracker from '../components/StatusTracker'
import StatusTimeline from '../components/StatusTimeline'
import DocumentList from '../components/DocumentList'
import CorrectionPanel from '../components/CorrectionPanel'
import Alert from '../components/ui/Alert'
import Button, { buttonClass } from '../components/ui/Button'
import Spinner from '../components/ui/Spinner'
import usePageTitle from '../hooks/usePageTitle'

const POLL_STATUSES = ['SUBMITTED', 'PROCESSING']

function Panel({ title, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-surface p-6">
      <h2 className="text-sm font-semibold text-slate-800">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function StatusMessage({ app, onUploaded }) {
  if (app.status === 'ACTION_REQUIRED' && app.correctionRequest) {
    return <CorrectionPanel applicationId={app.id} request={app.correctionRequest} onUploaded={onUploaded} />
  }
  if (app.status === 'REJECTED') {
    const last = app.statusHistory?.[app.statusHistory.length - 1]
    return (
      <Alert tone="error" title="This application was not approved">
        {last?.note || 'Contact FinBridge support for more information.'}
      </Alert>
    )
  }
  if (app.status === 'APPROVED') {
    return <Alert tone="success" title="Your account is open">You can now use your FinBridge account.</Alert>
  }
  return <p className="text-sm text-slate-600">{STATUS[app.status]?.summary}</p>
}

export default function ApplicationDetail() {
  const { id } = useParams()
  usePageTitle(`Application ${id}`)
  const location = useLocation()
  const [app, setApp] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(location.state?.notice || '')

  const load = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setLoading(true)
        setError(null)
      }
      try {
        setApp(await getApplication(id))
      } catch (err) {
        if (!silent) {
          const notFound = err.status === 404 || err.response?.status === 404
          setError({ message: getErrorMessage(err), notFound })
        }
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [id]
  )

  useEffect(() => {
    load()
  }, [load])

  const shouldPoll = Boolean(app && POLL_STATUSES.includes(app.status))
  useEffect(() => {
    if (!shouldPoll) return undefined
    const timer = setInterval(() => load({ silent: true }), 4000)
    return () => clearInterval(timer)
  }, [shouldPoll, load])

  if (loading) {
    return (
      <div className="flex items-center gap-3 py-20 text-sm text-slate-500" role="status">
        <Spinner className="h-5 w-5" /> Loading application
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl py-12">
        <Alert tone="error" title={error.notFound ? 'We could not find this application' : 'This application could not be loaded'}>
          {error.notFound ? 'Check the application ID, or open it from your list of applications.' : error.message}
        </Alert>
        <div className="mt-6 flex gap-3">
          {!error.notFound && (
            <Button variant="secondary" onClick={() => load()}>
              Try again
            </Button>
          )}
          <Link to="/dashboard" className={buttonClass('ghost')}>
            Go to my applications
          </Link>
        </div>
      </div>
    )
  }

  const { details = {} } = app

  function handleReupload(updated) {
    setApp(updated)
    setNotice('New document received. We are checking it now.')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div>
      <Link to="/dashboard" className="text-sm font-medium text-ink-700 hover:underline">
        Back to my applications
      </Link>

      {notice && (
        <Alert tone="success" className="mt-4">
          {notice}
        </Alert>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold text-ink-900">{app.id}</h1>
        <StatusBadge status={app.status} />
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Started {formatDate(app.createdAt)}. Last updated {formatDate(app.updatedAt)}.
      </p>

      <section className="mt-8 rounded-xl border border-slate-200 bg-surface px-6 py-8">
        <StatusTracker status={app.status} />
        <div className="mx-auto mt-8 max-w-2xl">
          <StatusMessage app={app} onUploaded={handleReupload} />
          {shouldPoll && (
            <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
              <Spinner className="h-3 w-3" /> This page updates automatically.
            </p>
          )}
        </div>
      </section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <Panel title="History">
          <StatusTimeline history={app.statusHistory} />
        </Panel>

        <div className="space-y-8">
          <Panel title="Documents">
            <DocumentList documents={app.documents} />
          </Panel>
          <Panel title="Your details">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-slate-500">Full name</dt>
                <dd className="text-slate-900">{details.fullName || '-'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Date of birth</dt>
                <dd className="text-slate-900">{formatDate(details.dateOfBirth)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Address</dt>
                <dd className="text-slate-900">
                  {[details.addressLine, details.city, details.state, details.pincode].filter(Boolean).join(', ') || '-'}
                </dd>
              </div>
            </dl>
          </Panel>
        </div>
      </div>
    </div>
  )
}
