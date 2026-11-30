import api from './api'
import { USE_MOCK } from './config'
import * as mock from './mockStore'

export async function getMyApplications() {
  if (USE_MOCK) return mock.listApplications()
  const { data } = await api.get('/applications/my')
  return Array.isArray(data) ? data : data.applications || []
}
