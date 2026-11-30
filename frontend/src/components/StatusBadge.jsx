const STYLES = {
  // Application statuses
  DRAFT: 'bg-slate-100 text-slate-700 border-slate-200',
  SUBMITTED: 'bg-blue-50 text-blue-700 border-blue-200',
  UNDER_REVIEW: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  REUPLOAD_REQUIRED: 'bg-amber-50 text-amber-800 border-amber-200',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',

  // AI review priorities
  ROUTINE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  ELEVATED: 'bg-amber-50 text-amber-800 border-amber-200',
  HIGH: 'bg-rose-50 text-rose-700 border-rose-200',

  // AI recommended actions
  APPROVE_CANDIDATE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  MANUAL_INSPECTION: 'bg-amber-50 text-amber-800 border-amber-200',
  REQUEST_REUPLOAD: 'bg-rose-50 text-rose-700 border-rose-200',

  // OCR confidence levels
  MEDIUM: 'bg-amber-50 text-amber-800 border-amber-200',
  LOW: 'bg-rose-50 text-rose-700 border-rose-200',
  NOT_EXTRACTED: 'bg-slate-100 text-slate-600 border-slate-200',

  // Match statuses
  MATCH: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  POSSIBLE_VARIATION: 'bg-amber-50 text-amber-800 border-amber-200',
  MISMATCH: 'bg-rose-50 text-rose-700 border-rose-200',
  NOT_APPLICABLE: 'bg-slate-50 text-slate-500 border-slate-200',
};

export default function StatusBadge({ value, label }) {
  const key = value || 'NOT_EXTRACTED';
  const colorClass = STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  const display = label || key.replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClass}`}
    >
      {display}
    </span>
  );
}
