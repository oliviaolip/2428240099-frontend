import axios from 'axios'

// Alamat dasar dari .env; '/api' dipakai bila kosong (proxy Vite).
export const BASE = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({ baseURL: BASE })

// Tugas 4: token dari localStorage ikut di setiap request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// 401 pada request bertoken = sesi habis -> token dibersihkan, AuthProvider diberi tahu.
api.interceptors.response.use(
  (respons) => respons,
  (galat) => {
    const url = galat.config?.url || ''
    if (
      galat.response?.status === 401 &&
      localStorage.getItem('token') &&
      !url.includes('/auth/login')
    ) {
      localStorage.removeItem('token')
      window.dispatchEvent(new Event('auth:kedaluwarsa'))
    }
    return Promise.reject(galat)
  },
)

// Menyusun query string sambil membuang nilai kosong (pola pertemuan 3).
export function qs(params) {
  const s = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') s.set(k, v)
  }
  const str = s.toString()
  return str ? `?${str}` : ''
}

// Bentuk galat seragam untuk ErrorBox.
export function pesanError(galat) {
  const r = galat?.response
  return {
    pesan: r?.data?.message || galat?.message || 'Terjadi kesalahan.',
    detail: Array.isArray(r?.data?.detail) ? r.data.detail : [],
    status: r?.status,
  }
}

export default api
