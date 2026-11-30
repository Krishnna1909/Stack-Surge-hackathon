import api from './api'
import { USE_MOCK } from './config'
import * as mock from './mockStore'

// Accept either `id` or MongoDB's `_id` from the backend.
const normalize = (app) => (app ? { ...app, id: app.id || app._id } : app)

export async function getMyApplications() {
  if (USE_MOCK) return mock.listApplications()
  const { data } = await api.get('/applications/my')
  const list = Array.isArray(data) ? data : data.applications || []
  return list.map(normalize)
}

export async function createApplication(details) {
  if (USE_MOCK) return mock.createApplication(details)
  const { data } = await api.post('/applications', details)
  return normalize(data.application || data)
}

// files: { AADHAAR: File, PAN: File }. Sent as multipart fields "aadhaar" and "pan".
export async function uploadDocuments(id, files) {
  if (USE_MOCK) return mock.uploadDocuments(id, files)
  const formData = new FormData()
  Object.entries(files).forEach(([type, file]) => {
    if (file) formData.append(type.toLowerCase(), file)
  })
  const { data } = await api.post(`/applications/${id}/documents`, formData)
  return normalize(data.application || data)
}

export async function getApplication(id) {
  if (USE_MOCK) return mock.getApplication(id)
  const { data } = await api.get(`/applications/${id}`)
  return normalize(data.application || data)
}
