import usePageTitle from '../hooks/usePageTitle'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { login } from '../services/authService'
import { getErrorMessage } from '../services/api'
import { homePathFor } from '../utils/roles'
import { isValidEmail } from '../utils/validators'
import AuthCard from '../components/AuthCard'
import MockModeNote from '../components/MockModeNote'
import Field from '../components/ui/Field'
import Button from '../components/ui/Button'
import Alert from '../components/ui/Alert'

export default function Login() {
  usePageTitle('Sign in')
  const { saveSession } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setErrors({ ...errors, [e.target.name]: '' })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nextErrors = {}
    if (!isValidEmail(form.email)) nextErrors.email = 'Enter the email you registered with.'
    if (!form.password) nextErrors.password = 'Enter your password.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    setFormError('')
    setLoading(true)
    try {
      const data = await login(form.email.trim(), form.password)
      saveSession(data.token, data.user)
      navigate(location.state?.from || homePathFor(data.user), { replace: true, state: { welcome: true } })
    } catch (err) {
      setFormError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Sign in"
      subtitle="Customers and FinBridge staff sign in here."
      footer={
        <>
          New to FinBridge?{' '}
          <Link to="/register" className="font-medium text-ink-700 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        {location.state?.notice && <Alert tone="success">{location.state.notice}</Alert>}
        {formError && <Alert tone="error">{formError}</Alert>}
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        <Field
          label="Email"
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <Field
          label="Password"
          id="password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          action={
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="rounded px-2 py-1 text-xs font-medium text-ink-700 hover:bg-ink-50"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          }
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Button type="submit" loading={loading} className="w-full">
          {loading ? 'Signing in' : 'Sign in'}
        </Button>
      </form>

      <MockModeNote />
    </AuthCard>
  )
}
