import api from './api'
import { USE_MOCK } from './config'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const MOCK_USERS_KEY = 'finbridge_mock_users'

function mockUsers() {
  try {
    return JSON.parse(localStorage.getItem(MOCK_USERS_KEY)) || {}
  } catch {
    return {}
  }
}

// Builds a display name from an email when the account was not registered in mock mode.
function nameFromEmail(email, role) {
  const local = email.split('@')[0].toLowerCase()
  if (local.startsWith('demo')) return 'Rahul Sharma'
  if (role === 'EMPLOYEE') return 'Priya Nair'
  const words = local.replace(/[0-9]/g, '').split(/[._-]+/).filter(Boolean)
  if (!words.length) return 'FinBridge Customer'
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
}

export async function login(email, password) {
  if (USE_MOCK) {
    await wait(600)
    if (password === 'wrong') throw new Error('Incorrect email or password.')
    const key = email.toLowerCase()
    const role = key.startsWith('employee') ? 'EMPLOYEE' : 'CUSTOMER'
    const name = mockUsers()[key]?.fullName || nameFromEmail(key, role)
    return { token: 'mock-token', user: { id: key, name, email: key, role } }
  }
  const { data } = await api.post('/auth/login', { email, password })
  return data
}

export async function register(details) {
  if (USE_MOCK) {
    await wait(600)
    const users = mockUsers()
    users[details.email.toLowerCase()] = { fullName: details.fullName, phone: details.phone }
    localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users))
    return { message: 'Account created.' }
  }
  const { data } = await api.post('/auth/register', details)
  return data
}
