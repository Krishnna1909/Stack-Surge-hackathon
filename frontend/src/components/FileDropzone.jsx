import { useEffect, useMemo, useRef, useState } from 'react'
import { ACCEPT_ATTRIBUTE, MAX_FILE_MB } from '../utils/validators'
import { formatFileSize } from '../utils/format'

export default function FileDropzone({ id, label, description, file, error, onSelect, onRemove }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const previewUrl = useMemo(
    () => (file && file.type.startsWith('image/') ? URL.createObjectURL(file) : null),
    [file]
  )

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const pick = (fileList) => {
    if (fileList && fileList[0]) onSelect(fileList[0])
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    pick(e.dataTransfer.files)
  }

  const openPicker = () => inputRef.current?.click()

  return (
    <div>
      <p className="text-sm font-medium text-slate-700">{label}</p>
      {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        className="sr-only"
        onChange={(e) => {
          pick(e.target.files)
          e.target.value = ''
        }}
      />

      {file ? (
        <div className={`mt-2 flex items-center gap-4 rounded-lg border bg-surface p-3 ${error ? 'border-red-400' : 'border-slate-200'}`}>
          {previewUrl ? (
            <img src={previewUrl} alt={`${label} preview`} className="h-16 w-24 rounded-md border border-slate-200 object-cover" />
          ) : (
            <span className="grid h-16 w-24 place-items-center rounded-md border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
              PDF
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-800">{file.name}</p>
            <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
          </div>
          <div className="flex shrink-0 gap-1">
            <button type="button" onClick={openPicker} className="rounded-md px-2 py-1 text-sm font-medium text-ink-700 hover:bg-ink-50">
              Replace
            </button>
            <button type="button" onClick={onRemove} className="rounded-md px-2 py-1 text-sm font-medium text-slate-500 hover:text-red-700">
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={openPicker}
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`mt-2 flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-8 text-center transition-colors ${
            dragging ? 'border-ink-600 bg-ink-50' : error ? 'border-red-300 bg-red-50/40 dark:border-red-800 dark:bg-red-950/30' : 'border-slate-300 bg-slate-50 hover:border-ink-600'
          }`}
        >
          <span className="text-sm font-medium text-ink-800">Choose a file or drag it here</span>
          <span className="mt-1 text-xs text-slate-500">JPG, PNG or PDF, up to {MAX_FILE_MB} MB</span>
        </button>
      )}

      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
