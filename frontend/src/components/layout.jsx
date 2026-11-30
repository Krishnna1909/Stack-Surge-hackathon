import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ScrollToTop from './ScrollToTop'

const linkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-ink-50 text-ink-900' : 'text-slate-600 hover:text-ink-900'
  }`

export default function Layout() {
  const { user, isLoggedIn, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-ink-900 text-sm font-bold text-white">F</span>
            <span className="text-lg font-semibold text-ink-900">FinBridge</span>
          </Link>

          <nav className="flex items-center gap-1">
            {isLoggedIn ? (
              <>
                {user.role === 'CUSTOMER' && (
                  <NavLink to="/dashboard" className={linkClass}>
                    My applications
                  </NavLink>
                )}
                {user.role === 'EMPLOYEE' && (
                  <NavLink to="/employee" className={linkClass}>
                    Review queue
                  </NavLink>
                )}
                <span className="ml-3 hidden text-sm text-slate-500 sm:inline">{user.name}</span>
                <button
                  onClick={handleLogout}
                  className="ml-2 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:text-red-700"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={linkClass}>
                  Sign in
                </NavLink>
                <NavLink to="/register" className={linkClass}>
                  Create account
                </NavLink>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        FinBridge Financial Services is a fictional company. This prototype uses synthetic data only.
      </footer>
    </div>
  )
}
