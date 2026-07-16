// The Colab backend gives a new ngrok URL every session, so we keep it
// in localStorage rather than hardcoding it at build time.

const BASE_URL_KEY = 'studio_api_base_url'
const TOKEN_KEY = 'studio_token'

export function getBaseUrl() {
  return localStorage.getItem(BASE_URL_KEY) || ''
}

export function setBaseUrl(url) {
  localStorage.setItem(BASE_URL_KEY, url.replace(/\/+$/, ''))
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

async function request(path, options = {}) {
  const base = getBaseUrl()
  if (!base) {
    throw new Error('No backend URL set. Open Settings and paste today\'s Colab link.')
  }
  const headers = options.headers || {}
  headers['ngrok-skip-browser-warning'] = 'true'
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${base}${path}`, { ...options, headers })
  if (!res.ok) {
    let detail = res.statusText
    try {
      const body = await res.json()
      detail = body.detail || detail
    } catch (_) {}
    throw new Error(detail)
  }
  return res.json()
}

export async function login(username, password) {
  const base = getBaseUrl()
  if (!base) throw new Error('Set the backend URL first (Settings).')
  const form = new URLSearchParams()
  form.append('username', username)
  form.append('password', password)
  const res = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    body: form,
    headers: { 'ngrok-skip-browser-warning': 'true' },
  })
  if (!res.ok) throw new Error('Incorrect username or password')
  const data = await res.json()
  setToken(data.access_token)
  return data
}

export async function checkConnection() {
  const base = getBaseUrl()
  if (!base) return false
  try {
    const res = await fetch(`${base}/`, {
      headers: { 'ngrok-skip-browser-warning': 'true' },
    })
    return res.ok
  } catch (_) {
    return false
  }
}

function uploadRequest(path, formData) {
  return request(path, { method: 'POST', body: formData })
}

export const endpoints = {
  faceSwap: (source, target) => {
    const fd = new FormData()
    fd.append('source', source)
    fd.append('target', target)
    return uploadRequest('/api/face-swap', fd)
  },
  faceEnhance: (target) => {
    const fd = new FormData()
    fd.append('target', target)
    return uploadRequest('/api/face-enhance', fd)
  },
  ageModify: (target, direction) => {
    const fd = new FormData()
    fd.append('target', target)
    fd.append('direction', direction)
    return uploadRequest('/api/age-modify', fd)
  },
  backgroundRemove: (target) => {
    const fd = new FormData()
    fd.append('target', target)
    return uploadRequest('/api/background-remove', fd)
  },
  voiceTranslateClone: (audio, targetLang) => {
    const fd = new FormData()
    fd.append('audio', audio)
    fd.append('target_lang', targetLang)
    return uploadRequest('/api/voice-translate-clone', fd)
  },
  voiceClone: (speakerSample, text, language) => {
    const fd = new FormData()
    fd.append('speaker_sample', speakerSample)
    fd.append('text', text)
    fd.append('language', language)
    return uploadRequest('/api/voice-clone', fd)
  },
  lipSync: (video, audio) => {
    const fd = new FormData()
    fd.append('video', video)
    fd.append('audio', audio)
    return uploadRequest('/api/lip-sync', fd)
  },
  addBgm: (video, music, volume) => {
    const fd = new FormData()
    fd.append('video', video)
    fd.append('music', music)
    fd.append('music_volume', volume)
    return uploadRequest('/api/add-bgm', fd)
  },
  exportGif: (video, start, end) => {
    const fd = new FormData()
    fd.append('video', video)
    fd.append('start', start)
    fd.append('end', end)
    return uploadRequest('/api/export-gif', fd)
  },
}

export function resolveFileUrl(path) {
  if (!path) return ''
  const base = getBaseUrl()
  const filename = path.split(/[\\/]/).pop()
  return `${base}/files/${filename}`
}
