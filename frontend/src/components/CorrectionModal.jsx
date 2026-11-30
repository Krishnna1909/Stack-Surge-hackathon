import { useState } from 'react';

export default function CorrectionModal({ target, onClose, onSave, saving }) {
  const [newValue, setNewValue] = useState(target?.fieldData?.currentValue || '');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!target) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newValue.trim()) {
      setError('Corrected value is required.');
      return;
    }
    if (!reason.trim()) {
      setError('A correction reason is required for the audit trail.');
      return;
    }
    setError('');
    await onSave({
      docType: target.docType,
      field: target.field,
      newValue: newValue.trim(),
      reason: reason.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-slate-900">
          Correct OCR Value
        </h3>
        <p className="text-xs text-slate-500 mt-1">
          Document: <span className="font-semibold uppercase">{target.docType}</span> • Field:{' '}
          <span className="font-mono">{target.field}</span>
        </p>

        <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
          <div>
            <span className="text-slate-500">Original OCR value (preserved): </span>
            <span className="font-mono font-medium text-slate-800">
              {target.fieldData?.ocrValue || '—'}
            </span>
          </div>
          <div>
            <span className="text-slate-500">Current value: </span>
            <span className="font-mono font-medium text-slate-800">
              {target.fieldData?.currentValue || '—'}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Corrected Value
            </label>
            <input
              type="text"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              placeholder="Enter value from original document"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Correction Reason (required for audit trail)
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              placeholder="e.g., OCR misread '0' as 'O' on blurry PAN scan"
            />
          </div>

          {error && (
            <p className="text-xs text-rose-600 font-medium">{error}</p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-900 rounded-lg hover:bg-blue-800 disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Correction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
