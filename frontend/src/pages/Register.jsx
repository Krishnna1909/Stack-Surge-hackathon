import usePageTitle from '../hooks/usePageTitle'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../services/authService'
import { getErrorMessage } from '../services/api'
import { isValidEmail, isValidPhone } from '../utils/validators'
import AuthCard from '../components/AuthCard'
import Field from '../components/ui/Field'
import Button from '../components/ui/Button'
import Alert from '../components/ui/Alert'

const emptyForm = { fullName: '', email: '', phone: '', password: '', confirmPassword: '' }

function validate(form) {
  const errors = {}
  if (!form.fullName.trim()) errors.fullName = 'Enter your full name.'
  if (!isValidEmail(form.email)) errors.email = 'Enter a valid email address.'
  if (!isValidPhone(form.phone)) errors.phone = 'Enter a 10-digit Indian mobile number.'
  if (form.password.length < 8) errors.password = 'Use at least 8 characters.'
  if (form.confirmPassword !== form.password) errors.confirmPassword = 'Passwords do not match.'
  return errors
}

const fields = [
  { name: 'fullName', label: 'Full name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'Mobile number', type: 'tel', autoComplete: 'tel', hint: '10 digits, without +91' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password', hint: 'At least 8 characters' },
  { name: 'confirmPassword', label: 'Confirm password', type: 'password', autoComplete: 'new-password' },
]

export default function Register() {
  usePageTitle('Create account')
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setFormError('')
    setLoading(true)
    try {
      const { fullName, email, phone, password } = form
      await register({ fullName: fullName.trim(), email: email.trim(), phone: phone.trim(), password })
      navigate('/login', { state: { notice: 'Account created. Sign in to start your application.' } })
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Open a FinBridge account in three steps: your details, your documents, and a quick review."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-ink-700 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      {formError && <Alert tone="error">{formError}</Alert>}

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        {fields.map((f) => (
          <Field
            key={f.name}
            label={f.label}
            id={f.name}
            name={f.name}
            type={f.type}
            autoComplete={f.autoComplete}
            hint={f.hint}
            value={form[f.name]}
            onChange={handleChange}
            error={errors[f.name]}
          />
        ))}
        <Button type="submit" loading={loading} className="w-full">
          {loading ? 'Creating account' : 'Create account'}
        </Button>
      </form>
    </AuthCard>
  )
}
