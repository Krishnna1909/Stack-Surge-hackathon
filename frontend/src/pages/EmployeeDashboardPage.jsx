import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import { getApplications } from '../services/employeeService';

export default function EmployeeDashboardPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await getApplications();
        if (active) setApplications(data);
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || err.message || 'Failed to load applications');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return applications.filter((app) => {
      if (statusFilter !== 'ALL' && app.status !== statusFilter) return false;
      if (priorityFilter !== 'ALL' && app.aiReview?.reviewPriority !== priorityFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const nameMatch = app.applicantDetails?.fullName?.toLowerCase().includes(q);
        const idMatch = app._id?.toLowerCase().includes(q);
        if (!nameMatch && !idMatch) return false;
      }
      return true;
    });
  }, [applications, statusFilter, priorityFilter, search]);

  const stats = useMemo(() => {
    return {
      total: applications.length,
      pending: applications.filter((a) =>
        ['SUBMITTED', 'UNDER_REVIEW'].includes(a.status)
      ).length,
      flagged: applications.filter((a) =>
        ['ELEVATED', 'HIGH'].includes(a.aiReview?.reviewPriority)
      ).length,
      decided: applications.filter((a) =>
        ['APPROVED', 'REJECTED'].includes(a.status)
      ).length,
    };
  }, [applications]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Onboarding Review Queue
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Inspect OCR findings, review AI advisory summaries, and record final decisions.
            </p>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-xs font-medium text-slate-500 uppercase">Total Applications</div>
            <div className="text-2xl font-semibold text-slate-900 mt-1">{stats.total}</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-xs font-medium text-slate-500 uppercase">Pending Review</div>
            <div className="text-2xl font-semibold text-blue-900 mt-1">{stats.pending}</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-xs font-medium text-slate-500 uppercase">Elevated / High Priority</div>
            <div className="text-2xl font-semibold text-amber-700 mt-1">{stats.flagged}</div>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="text-xs font-medium text-slate-500 uppercase">Finalized</div>
            <div className="text-2xl font-semibold text-emerald-700 mt-1">{stats.decided}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap gap-3 items-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by applicant name or ID..."
            className="flex-1 min-w-[220px] px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="ALL">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="REUPLOAD_REQUIRED">Re-upload Required</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="ALL">All AI Priorities</option>
            <option value="HIGH">High Priority</option>
            <option value="ELEVATED">Elevated Priority</option>
            <option value="ROUTINE">Routine</option>
          </select>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
            {error}
          </div>
        )}

        {/* Applications Table */}
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Loading onboarding applications...
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No applications match the selected filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                    <th className="py-3 px-4">Applicant</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">AI Priority</th>
                    <th className="py-3 px-4">AI Recommendation</th>
                    <th className="py-3 px-4">Flags</th>
                    <th className="py-3 px-4">Submitted</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((app) => (
                    <tr key={app._id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-900">
                          {app.applicantDetails?.fullName || 'Unknown'}
                        </div>
                        <div className="text-xs font-mono text-slate-500">{app._id}</div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge value={app.status} />
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge value={app.aiReview?.reviewPriority || 'ROUTINE'} />
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge
                          value={app.aiReview?.recommendedAction || 'MANUAL_INSPECTION'}
                        />
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {app.validationSummary?.flags?.length || 0} flag(s)
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                        {app.createdAt
                          ? new Date(app.createdAt).toLocaleDateString()
                          : '—'}
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <Link
                          to={`/employee/applications/${app._id}`}
                          className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-blue-900 hover:bg-blue-800 transition-colors"
                        >
                          Review
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
