export const STATUS = {
  SUBMITTED: { label: 'Submitted', tone: 'ink', summary: 'Received. Document checks start shortly.' },
  PROCESSING: { label: 'Checking documents', tone: 'ink', summary: 'We are reading and checking your documents.' },
  UNDER_REVIEW: { label: 'Under review', tone: 'amber', summary: 'An onboarding specialist is reviewing your application.' },
  ACTION_REQUIRED: { label: 'Action needed', tone: 'orange', summary: 'We need something from you to continue.' },
  APPROVED: { label: 'Approved', tone: 'green', summary: 'Your FinBridge account is ready.' },
  REJECTED: { label: 'Not approved', tone: 'red', summary: 'This application could not be approved.' },
}

export const IN_PROGRESS_STATUSES = ['SUBMITTED', 'PROCESSING', 'UNDER_REVIEW']

export const DOCUMENT_LABELS = {
  AADHAAR: 'Aadhaar card',
  PAN: 'PAN card',
}

export const DOCUMENT_STATUS = {
  UPLOADED: { label: 'Uploaded', tone: 'ink' },
  CHECKED: { label: 'Checked', tone: 'green' },
  NEEDS_REUPLOAD: { label: 'New upload needed', tone: 'orange' },
}
