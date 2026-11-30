import usePageTitle from '../hooks/usePageTitle'
import { Link } from 'react-router-dom'

export default function NotFound() {
  usePageTitle('Page not found')
  return (
    <div className="py-20 text-center">
      <p className="text-5xl font-semibold text-ink-200">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-ink-900">This page does not exist</h1>
      <p className="mt-2 text-sm text-slate-600">Check the address, or go back to your applications.</p>
      <Link to="/" className="mt-6 inline-block font-medium text-ink-700 hover:underline">
        Go to my applications
      </Link>
    </div>
  )
}
