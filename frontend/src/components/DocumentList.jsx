import { DOCUMENT_LABELS, DOCUMENT_STATUS } from '../constants/status'
import { formatDate } from '../utils/format'
import { Badge } from './StatusBadge'

export default function DocumentList({ documents = [] }) {
  if (documents.length === 0) {
    return <p className="text-sm text-slate-500">No documents uploaded yet.</p>
  }
  return (
    <ul className="divide-y divide-slate-100">
      {documents.map((doc) => {
        const info = DOCUMENT_STATUS[doc.status] || { label: doc.status, tone: 'grey' }
        return (
          <li key={doc.type} className="flex items-start justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900">{DOCUMENT_LABELS[doc.type] || doc.type}</p>
              <p className="truncate text-xs text-slate-500">
                {doc.fileName}, uploaded {formatDate(doc.uploadedAt)}
              </p>
            </div>
            <Badge tone={info.tone}>{info.label}</Badge>
          </li>
        )
      })}
    </ul>
  )
}
