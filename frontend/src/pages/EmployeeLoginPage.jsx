import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { enableDemoMode, loginEmployee } from '../services/employeeService';

export default function EmployeeLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('employee@finbridge.test');
  const [password, setPassword] = useState('Employee@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginEmployee(email, password);
      if (data?.user?.role && data.user.role !== 'employee') {
        setError('This portal is restricted to onboarding employees.');
        return;
      }
      navigate('/employee/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to reach backend API. You can use "Preview with Demo Data" below to test the dashboard.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    enableDemoMode();
    navigate('/employee/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-blue-900 text-white flex items-center justify-center font-bold">
            FB
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              FinBridge Employee Portal
            </h1>
            <p className="text-xs text-slate-500">
              AI-Assisted Customer Onboarding & Document Review
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Employee Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 text-sm font-medium text-white bg-blue-900 hover:bg-blue-800 rounded-lg disabled:opacity-50 cursor-pointer transition-colors"
          >
            {loading ? 'Signing in...' : 'Sign in to Employee Dashboard'}
          </button>
        </form>

        <div className="mt-5 pt-5 border-t border-slate-200">
          <button
            type="button"
            onClick={handleDemoLogin}
            className="w-full py-2 px-4 text-sm font-medium text-blue-900 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg cursor-pointer transition-colors"
          >
            Preview with Synthetic Demo Data
          </button>
          <p className="text-[11px] text-slate-400 text-center mt-2">
            Demo credentials: employee@finbridge.test / Employee@123
          </p>
        </div>
      </div>
    </div>
  );
}
