import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { validateDetails } from '../utils/validators'
import Stepper from '../components/Stepper'
import DetailsForm from '../components/application/DetailsForm'
import Button from '../components/ui/Button'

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
  const { user } = useAuth()
  const [step, setStep] = useState(0)
  const [details, setDetails] = useState({ ...emptyDetails, fullName: user?.name || '' })
  const [errors, setErrors] = useState({})

  const updateDetail = (name, value) => {
    setDetails((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const continueFromDetails = () => {
    const nextErrors = validateDetails(details)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) setStep(1)
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/dashboard" className="text-sm font-medium text-ink-700 hover:underline">
        Back to my applications
      </Link>
      <h1 className="mt-3 text-2xl font-semibold text-ink-900">Open your FinBridge account</h1>
      <Stepper steps={STEPS} current={step} />

      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
        {step === 0 && (
          <DetailsForm details={details} errors={errors} onChange={updateDetail} onContinue={continueFromDetails} />
        )}

        {step === 1 && (
          <div>
            <h2 className="text-lg font-semibold text-ink-900">Documents</h2>
            <p className="mt-1 text-sm text-slate-600">Document upload is the next step of this form.</p>
            <Button variant="secondary" className="mt-6" onClick={() => setStep(0)}>
              Back to details
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
