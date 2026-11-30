// In-browser stand-in for the backend, used only when VITE_USE_MOCK=true.
// Data is synthetic and lives in localStorage, per signed-in email.

const KEY = 'finbridge_mock_applications'

const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms))
const clone = (value) => JSON.parse(JSON.stringify(value))
const minutesAgo = (minutes) => new Date(Date.now() - minutes * 60000).toISOString()

function currentEmail() {
  try {
    return JSON.parse(localStorage.getItem('user'))?.email?.toLowerCase() || 'guest'
  } catch {
    return 'guest'
  }
}

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}

function writeAll(all) {
  localStorage.setItem(KEY, JSON.stringify(all))
}

function demoApplications() {
  return [
    {
      id: 'APP-2041',
      status: 'ACTION_REQUIRED',
      createdAt: minutesAgo(60 * 26),
      updatedAt: minutesAgo(90),
      details: {
        fullName: 'Rahul Kumar Sharma',
        dateOfBirth: '1998-05-12',
        addressLine: '14 Lake View Road, Koregaon Park',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001',
        occupation: 'Salaried',
      },
      documents: [
        { type: 'AADHAAR', fileName: 'aadhaar-sample.jpg', uploadedAt: minutesAgo(60 * 26), status: 'CHECKED' },
        { type: 'PAN', fileName: 'pan-sample.jpg', uploadedAt: minutesAgo(60 * 26), status: 'NEEDS_REUPLOAD' },
      ],
      statusHistory: [
        { status: 'SUBMITTED', at: minutesAgo(60 * 26), note: 'Application received.' },
        { status: 'PROCESSING', at: minutesAgo(60 * 26 - 1), note: 'Document checks started.' },
        { status: 'UNDER_REVIEW', at: minutesAgo(60 * 25), note: 'Application sent to the onboarding team.' },
        { status: 'ACTION_REQUIRED', at: minutesAgo(90), note: 'A clearer PAN card image is needed.' },
      ],
      correctionRequest: {
        message:
          'The PAN number on your PAN card image is too blurry to read. Upload a clearer photo taken in good light, with all four corners of the card visible.',
        documentTypes: ['PAN'],
        requestedAt: minutesAgo(90),
      },
    },
    {
      id: 'APP-1987',
      status: 'APPROVED',
      createdAt: minutesAgo(60 * 24 * 12),
      updatedAt: minutesAgo(60 * 24 * 10),
      details: {
        fullName: 'Rahul Kumar Sharma',
        dateOfBirth: '1998-05-12',
        addressLine: '14 Lake View Road, Koregaon Park',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001',
        occupation: 'Salaried',
      },
      documents: [
        { type: 'AADHAAR', fileName: 'aadhaar-front.jpg', uploadedAt: minutesAgo(60 * 24 * 12), status: 'CHECKED' },
        { type: 'PAN', fileName: 'pan-front.jpg', uploadedAt: minutesAgo(60 * 24 * 12), status: 'CHECKED' },
      ],
      statusHistory: [
        { status: 'SUBMITTED', at: minutesAgo(60 * 24 * 12), note: 'Application received.' },
        { status: 'PROCESSING', at: minutesAgo(60 * 24 * 12 - 1), note: 'Document checks started.' },
        { status: 'UNDER_REVIEW', at: minutesAgo(60 * 24 * 11), note: 'Application sent to the onboarding team.' },
        { status: 'APPROVED', at: minutesAgo(60 * 24 * 10), note: 'Your account is open and ready to use.' },
      ],
      correctionRequest: null,
    },
  ]
}

function pushStatus(app, status, note) {
  const at = new Date().toISOString()
  app.status = status
  app.updatedAt = at
  app.statusHistory.push({ status, at, note })
}

// Simulates the backend pipeline: submitted, then document checks, then employee review.
function advance(app) {
  const last = app.statusHistory[app.statusHistory.length - 1]
  const elapsed = Date.now() - new Date(last.at).getTime()
  if (app.status === 'SUBMITTED' && elapsed > 4000) {
    pushStatus(app, 'PROCESSING', 'Document checks started.')
  } else if (app.status === 'PROCESSING' && elapsed > 8000) {
    app.documents.forEach((doc) => {
      if (doc.status === 'UPLOADED') doc.status = 'CHECKED'
    })
    pushStatus(app, 'UNDER_REVIEW', 'Application sent to the onboarding team.')
  }
}

function loadUserApps() {
  const all = readAll()
  const email = currentEmail()
  if (!all[email]) all[email] = email.startsWith('demo') ? demoApplications() : []
  all[email].forEach(advance)
  writeAll(all)
  return { all, apps: all[email] }
}

export async function listApplications() {
  await wait()
  const { apps } = loadUserApps()
  return clone([...apps].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
}
