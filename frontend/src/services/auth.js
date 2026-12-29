import axios from 'axios'

export const API_BASE_URL = (
  import.meta.env?.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
).replace(/\/+$/, '')

export const TOKEN_KEY = 'token'
export const USER_KEY = 'user'

export function normalizeRole(role) {
  return String(role || '').trim().toLowerCase() === 'admin' ? 'admin' : 'nasabah'
}

export function roleHomePath(role) {
  return normalizeRole(role) === 'admin' ? '/admin' : '/dashboard'
}

export function normalizeLoginResponse(data) {
  const payload =
    data?.data && typeof data.data === 'object' ? data.data : {}

  const token =
    data?.access_token ||
    data?.token ||
    payload?.access_token ||
    payload?.token ||
    ''

  const rawUser =
    data?.user ||
    payload?.user ||
    (payload && (payload.id || payload.email) ? payload : null) ||
    null

  const role = normalizeRole(data?.role || rawUser?.role || payload?.role)
  const user = { ...(rawUser || {}), role }
  const roleHome = roleHomePath(role)

  const backendRedirect = data?.redirect || payload?.redirect
  const redirect =
    typeof backendRedirect === 'string' &&
    (backendRedirect === roleHome || backendRedirect.startsWith(`${roleHome}/`))
      ? backendRedirect
      : roleHome

  return { token, user, role, redirect }
}

export async function loginUser(email, password) {
  const response = await axios.post(
    `${API_BASE_URL}/login`,
    {
      email: String(email || '').trim().toLowerCase(),
      password: String(password ?? ''),
    },
    {
      headers: { 'Content-Type': 'application/json' },
      timeout: 15000,
    },
  )

  const result = normalizeLoginResponse(response.data)
  if (!result.token) {
    throw new Error('Respons login tidak berisi token.')
  }
  return result
}

export function saveSession({ token, user }) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user || {}))
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

function decodeJwtPayload(token) {
  try {
    const parts = String(token || '').split('.')
    if (parts.length < 2) return null
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '=',
    )
    return JSON.parse(atob(padded))
  } catch {
    return null
  }
}

export function isTokenExpired(token) {
  const payload = decodeJwtPayload(token)
  if (!payload || typeof payload.exp !== 'number') return true
  return payload.exp * 1000 <= Date.now()
}

export function readSession() {
  const token = localStorage.getItem(TOKEN_KEY) || ''
  if (!token || isTokenExpired(token)) {
    if (token) clearSession()
    return null
  }

  const payload = decodeJwtPayload(token)

  let user = null
  try {
    const raw = localStorage.getItem(USER_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') user = parsed
    }
  } catch {
    user = null
  }

  if (!user && payload?.sub) {
    user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
    }
  }

  if (!user) return null

  const role = normalizeRole(payload?.role || user.role)
  return { token, user: { ...user, role }, role }
}

export function getApiErrorMessage(error) {
  const data = error?.response?.data
  const detail = data?.detail ?? data?.message

  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => (typeof item === 'string' ? item : item?.msg))
      .filter(Boolean)
    if (messages.length > 0) return messages.join(', ')
  }

  if (typeof detail === 'string' && detail.trim()) {
    return detail
  }

  if (error?.message === 'Respons login tidak berisi token.') {
    return error.message
  }

  if (!error?.response) {
    return 'Tidak dapat terhubung ke server. Pastikan backend berjalan.'
  }

  if (error.response.status === 401) {
    return 'Email atau password salah.'
  }

  return 'Login gagal. Silakan coba lagi.'
}
