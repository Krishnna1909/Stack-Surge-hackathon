import { useState } from 'react'
import { DOCUMENT_LABELS } from '../../constants/status'
import { formatDate, formatFileSize } from '../../utils/format'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import ConfirmDialog from '../ui/ConfirmDialog'

function DetailRow({ label, value }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="text-sm text-slate-900 sm:col-span-2">{value}</dd>
    </div>
  )
}

export default function ReviewStep({ details, files, confirmed, onConfirmChange, submitting, error, onEdit, onBack, onSubmit }) {
  const [asking, setAsking] = useState(false)

  return (
    <div>
      <h2 className="text-lg font-semibold text-ink-900">Review and submit</h2>
      <p className="mt-1 text-sm text-slate-600">Check everything below. You can still go back and change it.</p>

      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-800">Your details</h3>
          <button type="button" onClick={() => onEdit(0)} className="text-sm font-medium text-ink-700 hover:underline">
            Edit
          </button>
        </div>
        <dl className="mt-2 divide-y divide-slate-100 border-y border-slate-100">
          <DetailRow label="Full name" value={details.fullName} />
          <DetailRow label="Date of birth" value={formatDate(details.dateOfBirth)} />
          <DetailRow label="Occupation" value={details.occupation} />
          <DetailRow
            label="Address"
            value={`${details.addressLine}, ${details.city}, ${details.state} ${details.pincode}`}
          />
        </dl>
      </section>

      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-800">Documents</h3>
          <button type="button" onClick={() => onEdit(1)} className="text-sm font-medium text-ink-700 hover:underline">
            Edit
          </button>
        </div>
        <dl className="mt-2 divide-y divide-slate-100 border-y border-slate-100">
          {['AADHAAR', 'PAN'].map((type) => (
            <DetailRow
              key={type}
              label={DOCUMENT_LABELS[type]}
              value={files[type] ? `${files[type].name} (${formatFileSize(files[type].size)})` : 'Not added'}
            />
          ))}
        </dl>
      </section>

      <label className="mt-8 flex items-start gap-3 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(e) => onConfirmChange(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-ink-900"
        />
        <span>
          I confirm these details are correct, the documents are synthetic samples, and FinBridge may process them to
          review this application.
        </span>
      </label>

      {error && (
        <Alert tone="error" title="Your application was not submitted" className="mt-6">
          {error}
        </Alert>
      )}

      <div className="mt-8 flex justify-between">
        <Button variant="secondary" onClick={onBack} disabled={submitting}>
          Back
        </Button>
        <Button onClick={() => setAsking(true)} loading={submitting} disabled={!confirmed}>
          {submitting ? 'Submitting' : 'Submit application'}
        </Button>
      </div>

      <ConfirmDialog
        open={asking}
        title="Submit your application?"
        confirmLabel="Submit application"
        cancelLabel="Keep reviewing"
        onCancel={() => setAsking(false)}
        onConfirm={() => {
          setAsking(false)
          onSubmit()
        }}
      >
        After you submit, your details are locked. You can replace a document only if our team asks for a new one.
      </ConfirmDialog>
    </div>
  )
}
