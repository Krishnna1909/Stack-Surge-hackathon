export default function AuditTrailPanel({ auditTrail = [] }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
      <h3 className="text-base font-semibold text-slate-900 mb-3">
        Audit Trail
      </h3>

      {auditTrail.length === 0 ? (
        <p className="text-sm text-slate-500">No audit entries recorded yet.</p>
      ) : (
        <ul className="space-y-3">
          {auditTrail.map((entry, idx) => (
            <li
              key={entry._id || idx}
              className="border-l-2 border-slate-200 pl-3.5 py-0.5 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-slate-900">
                  {entry.action?.replace(/_/g, ' ')}
                </span>
                <span className="text-xs text-slate-400">
                  {entry.timestamp
                    ? new Date(entry.timestamp).toLocaleString()
                    : ''}
                </span>
              </div>

              {(entry.docType || entry.field) && (
                <div className="text-xs font-mono text-slate-600 mt-0.5">
                  {entry.docType ? `${entry.docType.toUpperCase()}.` : ''}
                  {entry.field}: {entry.previousValue || 'empty'} →{' '}
                  <span className="font-semibold text-slate-900">
                    {entry.newValue}
                  </span>
                </div>
              )}

              {entry.reason && (
                <div className="text-xs text-slate-600 mt-0.5">
                  Reason: {entry.reason}
                </div>
              )}

              <div className="text-[11px] text-slate-400 uppercase mt-0.5">
                Actor: {entry.actorRole || 'system'}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
