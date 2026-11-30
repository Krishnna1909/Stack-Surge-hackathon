import { useState } from 'react';
import StatusBadge from './StatusBadge';

export default function DecisionPanel({ application, onSubmitDecision, submitting }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const isFinalized =
    application?.status === 'APPROVED' || application?.status === 'REJECTED';

  const handleAction = async (targetStatus) => {
    if ((targetStatus === 'REJECTED' || targetStatus === 'REUPLOAD_REQUIRED') && !reason.trim()) {
      setError(`A reason is required when setting status to ${targetStatus.replace(/_/g, ' ')}.`);
      return;
    }
    setError('');
    await onSubmitDecision({ status: targetStatus, reason: reason.trim() });
    setReason('');
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-semibold text-slate-900">
          Employee Final Decision
        </h3>
        <StatusBadge value={application?.status} />
      </div>

      {application?.decision?.status && (
        <div className="mb-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm">
          <div className="font-medium text-slate-800">
            Recorded Decision: {application.decision.status.replace(/_/g, ' ')}
          </div>
          {application.decision.reason && (
            <div className="text-slate-600 text-xs mt-1">
              Reason: {application.decision.reason}
            </div>
          )}
          {application.decision.decidedAt && (
            <div className="text-slate-400 text-xs mt-1">
              {new Date(application.decision.decidedAt).toLocaleString()}
            </div>
          )}
        </div>
      )}

      {isFinalized ? (
        <p className="text-sm text-slate-500">
          This application has been finalized ({application.status}) and can no longer be modified.
        </p>
      ) : (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Decision Notes / Reason (required for Reject or Request Re-upload)
            </label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter rationale for audit trail..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-600 font-medium">{error}</p>
          )}

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleAction('APPROVED')}
              className="px-4 py-2 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg disabled:opacity-50 cursor-pointer transition-colors"
            >
              Approve Application
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => handleAction('REUPLOAD_REQUIRED')}
              className="px-4 py-2 text-sm font-medium text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg disabled:opacity-50 cursor-pointer transition-colors"
            >
              Request Re-upload
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => handleAction('REJECTED')}
              className="px-4 py-2 text-sm font-medium text-white bg-rose-700 hover:bg-rose-800 rounded-lg disabled:opacity-50 cursor-pointer transition-colors"
            >
              Reject Application
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
