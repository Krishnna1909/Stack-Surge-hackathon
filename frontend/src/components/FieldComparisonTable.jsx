import StatusBadge from './StatusBadge';

const FIELD_LABELS = {
  name: 'Full Name',
  dob: 'Date of Birth',
  idNumber: 'ID Number',
  gender: 'Gender',
  fatherName: "Father's Name",
};

function getApplicantValue(applicantDetails, docType, fieldKey) {
  if (!applicantDetails) return '—';
  if (fieldKey === 'name') return applicantDetails.fullName || '—';
  if (fieldKey === 'dob') return applicantDetails.dob || '—';
  if (fieldKey === 'idNumber') {
    return docType === 'aadhaar'
      ? applicantDetails.aadhaarNumber || '—'
      : applicantDetails.panNumber || '—';
  }
  return '—';
}

export default function FieldComparisonTable({
  docType,
  documentData,
  applicantDetails,
  onEditField,
  disabled,
}) {
  const fields = documentData?.fields || {};
  const fieldKeys = ['name', 'dob', 'idNumber', 'gender', 'fatherName'];

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
      <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">
          {docType.toUpperCase()} Field Extraction & Validation
        </h3>
        <span className="text-xs text-slate-500">
          Confidence, format & match are tracked independently
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase bg-slate-50/60">
              <th className="py-2.5 px-4">Field</th>
              <th className="py-2.5 px-4">Extracted / Current</th>
              <th className="py-2.5 px-4">Applicant Form</th>
              <th className="py-2.5 px-4">OCR Confidence</th>
              <th className="py-2.5 px-4">Format</th>
              <th className="py-2.5 px-4">Match</th>
              <th className="py-2.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {fieldKeys.map((key) => {
              const f = fields[key] || {};
              const confLevel = f.confidence?.level || 'NOT_EXTRACTED';
              const avgScore = f.confidence?.avgScore;
              const applicantVal = getApplicantValue(applicantDetails, docType, key);

              return (
                <tr key={key} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                    {FIELD_LABELS[key] || key}
                  </td>

                  <td className="py-3 px-4">
                    <div className="font-mono text-slate-900">
                      {f.currentValue || <span className="text-slate-400 italic">Not extracted</span>}
                    </div>
                    {f.corrected && (
                      <div className="mt-1 text-xs text-indigo-700">
                        <span className="font-medium">Corrected</span> (OCR:{' '}
                        <span className="line-through text-slate-500">
                          {f.ocrValue || 'empty'}
                        </span>
                        )
                        {f.correctionReason && (
                          <span className="block text-slate-500">
                            Reason: {f.correctionReason}
                          </span>
                        )}
                      </div>
                    )}
                  </td>

                  <td className="py-3 px-4 font-mono text-slate-600">
                    {applicantVal}
                  </td>

                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <StatusBadge value={confLevel} />
                      {typeof avgScore === 'number' && avgScore > 0 && (
                        <span className="text-xs text-slate-500">{avgScore}%</span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-4 whitespace-nowrap">
                    {f.formatValid === true ? (
                      <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        Valid
                      </span>
                    ) : f.formatValid === false ? (
                      <span
                        title={f.formatMessage || 'Invalid format'}
                        className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full"
                      >
                        Invalid
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>

                  <td className="py-3 px-4 whitespace-nowrap">
                    <StatusBadge value={f.matchStatus || 'NOT_APPLICABLE'} />
                  </td>

                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onEditField({ docType, field: key, fieldData: f })}
                      className="text-xs font-medium text-blue-800 hover:text-blue-950 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer px-2.5 py-1 rounded border border-blue-200 hover:bg-blue-50 transition-colors"
                    >
                      Correct OCR
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
