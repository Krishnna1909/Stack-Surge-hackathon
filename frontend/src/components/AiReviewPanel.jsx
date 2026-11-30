import StatusBadge from './StatusBadge';

export default function AiReviewPanel({ aiReview }) {
  if (!aiReview || !aiReview.summary) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5">
        <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-2">
          AI Review Summary
        </h2>
        <p className="text-sm text-slate-500">
          No AI review summary has been generated for this application yet.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            AI Review Assistant
          </h2>
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded border ${
              aiReview.isFallback
                ? 'bg-slate-100 text-slate-700 border-slate-200'
                : 'bg-violet-50 text-violet-700 border-violet-200'
            }`}
          >
            {aiReview.isFallback ? 'Rule-Based Fallback' : 'Claude Advisory'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <StatusBadge value={aiReview.reviewPriority} />
          <StatusBadge value={aiReview.recommendedAction} />
        </div>
      </div>

      <p className="text-sm text-slate-700 leading-relaxed mb-4">
        {aiReview.summary}
      </p>

      {Array.isArray(aiReview.uncertainFields) && aiReview.uncertainFields.length > 0 && (
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Flagged / Uncertain Fields
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {aiReview.uncertainFields.map((field, idx) => (
              <span
                key={idx}
                className="text-xs font-mono bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-1 rounded-md"
              >
                {field}
              </span>
            ))}
          </div>
        </div>
      )}

      {Array.isArray(aiReview.nextSteps) && aiReview.nextSteps.length > 0 && (
        <div className="mb-3">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
            Recommended Next Steps
          </h3>
          <ul className="space-y-1.5">
            {aiReview.nextSteps.map((step, idx) => (
              <li key={idx} className="text-sm text-slate-700 flex items-start gap-2">
                <span className="text-blue-700 font-semibold mt-0.5">•</span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Advisory only — Claude never sees raw documents or PII. Employee makes the final decision.
        </span>
        {aiReview.generatedAt && (
          <span>Generated {new Date(aiReview.generatedAt).toLocaleString()}</span>
        )}
      </div>
    </div>
  );
}
