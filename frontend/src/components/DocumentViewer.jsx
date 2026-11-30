import { useState } from 'react';

export default function DocumentViewer({ documents, activeDocType, onSelectDocType }) {
  const [zoom, setZoom] = useState(1);

  const doc = documents?.[activeDocType];

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
      <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50">
        <div className="flex items-center gap-1.5">
          {['aadhaar', 'pan'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                onSelectDocType(type);
                setZoom(1);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                activeDocType === type
                  ? 'bg-blue-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
            className="px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
          >
            -
          </button>
          <span className="w-12 text-center font-mono text-slate-600">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.25).toFixed(2)))}
            className="px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="p-4 bg-slate-100 min-h-[300px] max-h-[460px] overflow-auto flex items-center justify-center">
        {doc?.cloudinaryUrl ? (
          <img
            src={doc.cloudinaryUrl}
            alt={`${activeDocType} document`}
            style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
            className="max-w-full rounded-lg shadow-sm transition-transform duration-150 bg-white"
          />
        ) : (
          <div className="text-center text-sm text-slate-500 py-12">
            No {activeDocType.toUpperCase()} document uploaded.
          </div>
        )}
      </div>

      {doc?.originalFilename && (
        <div className="px-4 py-2 border-t border-slate-200 bg-white text-xs text-slate-500 flex justify-between">
          <span>File: {doc.originalFilename}</span>
          <span>Private backend storage</span>
        </div>
      )}
    </div>
  );
}
