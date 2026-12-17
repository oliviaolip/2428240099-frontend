import axios from 'axios'

// Satu pintu ke backend. Alamat dasar dari .env, proxy Vite meneruskan ke localhost:3000.
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL })

// Tugas 4: token disimpan di localStorage dan otomatis ikut di setiap request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api
