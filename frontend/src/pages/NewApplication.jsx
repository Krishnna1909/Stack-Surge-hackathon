import usePageTitle from '../hooks/usePageTitle'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { createApplication, uploadDocuments } from '../services/applicationService'
import { getErrorMessage } from '../services/api'
import { validateDetails, validateDocumentFile } from '../utils/validators'
import { DOCUMENT_LABELS } from '../constants/status'
import Stepper from '../components/Stepper'
import DetailsForm from '../components/application/DetailsForm'
import DocumentsStep from '../components/application/DocumentsStep'
import ReviewStep from '../components/application/ReviewStep'

const STEPS = ['Your details', 'Documents', 'Review and submit']

const emptyDetails = {
  fullName: '',
  dateOfBirth: '',
  occupation: '',
  addressLine: '',
  city: '',
  state: '',
  pincode: '',
}

export default function NewApplication() {
  usePageTitle('New application')
  const { user } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [details, setDetails] = useState({ ...emptyDetails, fullName: user?.name || '' })
  const [detailErrors, setDetailErrors] = useState({})
  const [files, setFiles] = useState({ AADHAAR: null, PAN: null })
  const [fileErrors, setFileErrors] = useState({})
  const [confirmed, setConfirmed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [createdId, setCreatedId] = useState(null)

  const dirty = step > 0 || Object.entries(details).some(([key, value]) => key !== 'fullName' && value)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [step])

  useEffect(() => {
    if (!dirty || submitting) return undefined
    const warn = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty, submitting])

  const updateDetail = (name, value) => {
    setDetails((prev) => ({ ...prev, [name]: value }))
    setDetailErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const continueFromDetails = () => {
    const errors = validateDetails(details)
    setDetailErrors(errors)
    if (Object.keys(errors).length === 0) setStep(1)
  }

  const selectFile = (type, file) => {
    const error = validateDocumentFile(file)
    setFileErrors((prev) => ({ ...prev, [type]: error }))
    if (!error) setFiles((prev) => ({ ...prev, [type]: file }))
  }

  const removeFile = (type) => {
    setFiles((prev) => ({ ...prev, [type]: null }))
    setFileErrors((prev) => ({ ...prev, [type]: '' }))
  }

  const continueFromDocuments = () => {
    const errors = {}
    Object.keys(files).forEach((type) => {
      if (!files[type]) errors[type] = `Add your ${DOCUMENT_LABELS[type]} to continue.`
    })
    setFileErrors(errors)
    if (Object.keys(errors).length === 0) setStep(2)
  }

  const submit = async () => {
    setSubmitting(true)
    setSubmitError('')
    try {
      let id = createdId
      if (!id) {
        const created = await createApplication(details)
        id = created.id
        setCreatedId(id)
      }
      await uploadDocuments(id, files)
      navigate(`/applications/${id}`, {
        replace: true,
        state: { notice: 'Application submitted. We will start checking your documents shortly.' },
      })
    } catch (err) {
      setSubmitError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/dashboard" className="text-sm font-medium text-ink-700 hover:underline">
        Back to my applications
      </Link>
      <h1 className="mt-3 text-2xl font-semibold text-ink-900">Open your FinBridge account</h1>
      <Stepper steps={STEPS} current={step} />

      <div className="mt-8 rounded-xl border border-slate-200 bg-surface p-6 sm:p-8">
        {step === 0 && (
          <DetailsForm details={details} errors={detailErrors} onChange={updateDetail} onContinue={continueFromDetails} />
        )}

        {step === 1 && (
          <DocumentsStep
            files={files}
            errors={fileErrors}
            onSelect={selectFile}
            onRemove={removeFile}
            onBack={() => setStep(0)}
            onContinue={continueFromDocuments}
          />
        )}

        {step === 2 && (
          <ReviewStep
            details={details}
            files={files}
            confirmed={confirmed}
            onConfirmChange={setConfirmed}
            submitting={submitting}
            error={submitError}
            onEdit={setStep}
            onBack={() => setStep(1)}
            onSubmit={submit}
          />
        )}
      </div>
    </div>
  )
}
