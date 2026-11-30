import { Link, NavLink, Outlet } from 'react-router-dom'

const linkClass = ({ isActive }) =>
  `text-sm font-medium ${isActive ? 'text-blue-900' : 'text-slate-500 hover:text-slate-800'}`

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold text-blue-900">
            FinBridge
          </Link>
          <nav className="flex gap-6">
            <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
            <NavLink to="/login" className={linkClass}>Login</NavLink>
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-10">
        <Outlet />
      </main>
    </div>
  )
}