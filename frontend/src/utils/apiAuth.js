import axios from 'axios'
import { API_BASE_URL, TOKEN_KEY } from '../services/auth'

const API_ORIGINS = new Set()

try {
  API_ORIGINS.add(new URL(API_BASE_URL, window.location.origin).origin)
} catch {
  // Abaikan konfigurasi URL yang tidak valid; origin lokal tetap didaftarkan.
}
API_ORIGINS.add('http://localhost:8000')
API_ORIGINS.add('http://127.0.0.1:8000')

function resolveUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return null
  try {
    return new URL(url, window.location.origin)
  } catch {
    return null
  }
}

function isBackendUrl(url) {
  const parsed = resolveUrl(url)
  return Boolean(parsed && API_ORIGINS.has(parsed.origin))
}

function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

axios.interceptors.request.use((config) => {
  if (!config || !isBackendUrl(config.url)) return config

  const token = getToken()
  if (!token) return config

  if (config.headers && typeof config.headers.set === 'function') {
    if (!config.headers.get('Authorization')) {
      config.headers.set('Authorization', `Bearer ${token}`)
    }
  } else {
    config.headers = config.headers || {}
    if (!config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }

  return config
})

function getDownloadFilename(disposition, url) {
  const utf8Match = /filename\*=UTF-8''([^;]+)/i.exec(disposition || '')
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1])
    } catch {
      // Lanjut ke pola filename biasa.
    }
  }

  const plainMatch = /filename="?([^";]+)"?/i.exec(disposition || '')
  if (plainMatch?.[1]) return plainMatch[1].trim()

  const parsed = resolveUrl(url)
  const segment = parsed
    ? parsed.pathname.split('/').filter(Boolean).pop()
    : ''
  if (segment && segment.includes('.')) return segment

  return parsed?.pathname.includes('pdf') ? 'laporan.pdf' : 'laporan.xlsx'
}

async function downloadProtectedExport(url) {
  const token = getToken()
  if (!token) {
    window.location.assign('/login')
    return
  }

  try {
    const response = await axios.get(url, {
      responseType: 'blob',
      timeout: 60000,
      headers: { Authorization: `Bearer ${token}` },
    })

    const blobUrl = URL.createObjectURL(response.data)
    const link = document.createElement('a')
    link.href = blobUrl
    link.download = getDownloadFilename(
      response.headers?.['content-disposition'],
      url,
    )
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000)
  } catch (error) {
    if (error?.response?.status === 401) {
      window.location.assign('/login')
      return
    }
    console.error('Gagal mengunduh laporan:', error)
    window.alert('Gagal mengunduh laporan. Silakan coba lagi.')
  }
}

function isProtectedExportUrl(url) {
  const parsed = resolveUrl(url)
  return Boolean(
    parsed && isBackendUrl(url) && parsed.pathname.startsWith('/export/'),
  )
}

const originalWindowOpen = window.open.bind(window)

window.open = (url, target, features) => {
  if (isProtectedExportUrl(url)) {
    void downloadProtectedExport(url)
    return null
  }
  return originalWindowOpen(url, target, features)
}
