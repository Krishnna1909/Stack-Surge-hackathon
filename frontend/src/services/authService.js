import api from './api'
import { USE_MOCK } from './config'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export async function login(email, password) {
  if (USE_MOCK) {
    await wait(600)
    if (password === 'wrong') throw new Error('Incorrect email or password.')
    const role = email.toLowerCase().startsWith('employee') ? 'EMPLOYEE' : 'CUSTOMER'
    const name = role === 'EMPLOYEE' ? 'Review Officer' : 'Demo Customer'
    return { token: 'mock-token', user: { id: email, name, email, role } }
  }
  const { data } = await api.post('/auth/login', { email, password })
  return data
}

export async function register(details) {
  if (USE_MOCK) {
    await wait(600)
    return { message: 'Account created.' }
  }
  const { data } = await api.post('/auth/register', details)
  return data
}
