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

function notFoundError() {
  const err = new Error('This application could not be found.')
  err.status = 404
  return err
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

export async function createApplication(details) {
  await wait(700)
  const { all, apps } = loadUserApps()
  const now = new Date().toISOString()
  const app = {
    id: `APP-${Math.floor(2100 + Math.random() * 7800)}`,
    status: 'SUBMITTED',
    createdAt: now,
    updatedAt: now,
    details: clone(details),
    documents: [],
    statusHistory: [{ status: 'SUBMITTED', at: now, note: 'Application received.' }],
    correctionRequest: null,
  }
  apps.push(app)
  writeAll(all)
  return clone(app)
}

export async function uploadDocuments(id, files) {
  await wait(900)
  const { all, apps } = loadUserApps()
  const app = apps.find((a) => a.id === id)
  if (!app) throw notFoundError()
  const now = new Date().toISOString()
  Object.entries(files).forEach(([type, file]) => {
    if (!file) return
    const doc = { type, fileName: file.name, size: file.size, uploadedAt: now, status: 'UPLOADED' }
    const index = app.documents.findIndex((d) => d.type === type)
    if (index >= 0) app.documents[index] = doc
    else app.documents.push(doc)
  })
  app.updatedAt = now
  if (app.status === 'ACTION_REQUIRED') {
    app.correctionRequest = null
    pushStatus(app, 'PROCESSING', 'New documents received. Checking them again.')
  }
  writeAll(all)
  return clone(app)
}

export async function getApplication(id) {
  await wait(400)
  const { apps } = loadUserApps()
  const app = apps.find((a) => a.id === id)
  if (!app) throw notFoundError()
  return clone(app)
}
