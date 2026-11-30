import { Link, useNavigate } from 'react-router-dom';
import { getStoredUser, isDemoMode, logoutEmployee } from '../services/employeeService';

export default function Navbar() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const demo = isDemoMode();

  const handleLogout = () => {
    logoutEmployee();
    navigate('/employee/login');
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/employee/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-900 text-white flex items-center justify-center font-bold text-sm">
              FB
            </div>
            <div>
              <span className="font-semibold text-slate-900 text-base tracking-tight">
                FinBridge
              </span>
              <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                Employee Portal
              </span>
            </div>
          </Link>

          <nav className="hidden sm:flex items-center gap-4 text-sm">
            <Link
              to="/employee/dashboard"
              className="text-slate-600 hover:text-blue-900 font-medium transition-colors"
            >
              Review Queue
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {demo && (
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              Demo Mode (Synthetic Data)
            </span>
          )}
          {user && (
            <span className="text-sm text-slate-600 hidden md:inline">
              {user.name || user.email}
            </span>
          )}
          <button
            onClick={handleLogout}
            className="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
