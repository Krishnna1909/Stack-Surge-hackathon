import axios from 'axios'
import { API_URL } from './config'

const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.assign('/login')
    }
    return Promise.reject(error)
  }
)

export function getErrorMessage(err) {
  if (err.response?.data?.message) return err.response.data.message
  if (err.code === 'ECONNABORTED') return 'The server took too long to respond. Try again.'
  if (err.request && !err.response) return 'Cannot reach the FinBridge server. Check your connection and try again.'
  return err.message || 'Something went wrong. Try again.'
}

export default api
