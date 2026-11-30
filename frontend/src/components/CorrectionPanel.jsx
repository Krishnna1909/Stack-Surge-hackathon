import { useState } from 'react'
import { DOCUMENT_LABELS } from '../constants/status'
import { uploadDocuments } from '../services/applicationService'
import { getErrorMessage } from '../services/api'
import { validateDocumentFile } from '../utils/validators'
import { formatDateTime } from '../utils/format'
import FileDropzone from './FileDropzone'
import Alert from './ui/Alert'
import Button from './ui/Button'

export default function CorrectionPanel({ applicationId, request, onUploaded }) {
  const types = request.documentTypes || []
  const [files, setFiles] = useState({})
  const [errors, setErrors] = useState({})
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const selectFile = (type, file) => {
    const error = validateDocumentFile(file)
    setErrors((prev) => ({ ...prev, [type]: error }))
    if (!error) setFiles((prev) => ({ ...prev, [type]: file }))
  }

  const removeFile = (type) => {
    setFiles((prev) => ({ ...prev, [type]: null }))
    setErrors((prev) => ({ ...prev, [type]: '' }))
  }

  const submit = async () => {
    const missing = {}
    types.forEach((type) => {
      if (!files[type]) missing[type] = `Add a new ${DOCUMENT_LABELS[type] || type} image.`
    })
    setErrors(missing)
    if (Object.keys(missing).length) return

    setUploading(true)
    setUploadError('')
    try {
      const updated = await uploadDocuments(applicationId, files)
      onUploaded(updated)
    } catch (err) {
      setUploadError(getErrorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="rounded-lg border border-orange-200 bg-orange-50/60 p-5 dark:border-orange-900 dark:bg-orange-950/30">
      <h3 className="font-semibold text-orange-900 dark:text-orange-200">We need a new document from you</h3>
      <p className="mt-1 text-sm text-orange-900 dark:text-orange-200">{request.message}</p>
      {request.requestedAt && <p className="mt-1 text-xs text-orange-800/80 dark:text-orange-300/80">Requested {formatDateTime(request.requestedAt)}</p>}

      {types.length > 0 ? (
        <>
          <div className={`mt-5 grid gap-6 ${types.length > 1 ? 'sm:grid-cols-2' : 'max-w-md'}`}>
            {types.map((type) => (
              <FileDropzone
                key={type}
                id={`reupload-${type.toLowerCase()}`}
                label={`New ${DOCUMENT_LABELS[type] || type}`}
                description="Good light, all four corners visible, no glare."
                file={files[type]}
                error={errors[type]}
                onSelect={(file) => selectFile(type, file)}
                onRemove={() => removeFile(type)}
              />
            ))}
          </div>

          {uploadError && (
            <Alert tone="error" title="The upload did not go through" className="mt-5">
              {uploadError}
            </Alert>
          )}

          <Button className="mt-5" onClick={submit} loading={uploading}>
            {uploading ? 'Uploading' : 'Upload new document'}
          </Button>
        </>
      ) : (
        <p className="mt-3 text-sm text-orange-900 dark:text-orange-200">Contact FinBridge support to respond to this request.</p>
      )}
    </div>
  )
}
