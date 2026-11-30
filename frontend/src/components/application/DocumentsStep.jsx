import { DOCUMENT_LABELS } from '../../constants/status'
import FileDropzone from '../FileDropzone'
import PrivacyNotice from '../PrivacyNotice'
import Button from '../ui/Button'

const descriptions = {
  AADHAAR: 'Front side, with your name, date of birth and Aadhaar number visible.',
  PAN: 'Front side, with your name, date of birth and PAN number visible.',
}

export default function DocumentsStep({ files, errors, onSelect, onRemove, onBack, onContinue }) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-ink-900">Documents</h2>
      <p className="mt-1 text-sm text-slate-600">
        Take each photo in good light, with all four corners of the card in the frame and no glare.
      </p>

      <div className="mt-6">
        <PrivacyNotice />
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {['AADHAAR', 'PAN'].map((type) => (
          <FileDropzone
            key={type}
            id={`file-${type.toLowerCase()}`}
            label={DOCUMENT_LABELS[type]}
            description={descriptions[type]}
            file={files[type]}
            error={errors[type]}
            onSelect={(file) => onSelect(type, file)}
            onRemove={() => onRemove(type)}
          />
        ))}
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="secondary" onClick={onBack}>
          Back
        </Button>
        <Button onClick={onContinue}>Continue to review</Button>
      </div>
    </div>
  )
}
