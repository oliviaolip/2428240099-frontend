import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(null)
  const [memeriksa, setMemeriksa] = useState(
    Boolean(localStorage.getItem('token')),
  )

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    setMemeriksa(false)
  }, [])

  // Token ada -> tanya profil ke server supaya token kedaluwarsa cepat ketahuan.
  useEffect(() => {
    if (!token) {
      setUser(null)
      setMemeriksa(false)
      return
    }
    let batal = false
    setMemeriksa(true)
    api
      .get('/auth/me')
      .then((res) => {
        if (!batal) setUser(res.data)
      })
      .catch(() => {
        if (!batal) logout()
      })
      .finally(() => {
        if (!batal) setMemeriksa(false)
      })
    return () => {
      batal = true
    }
  }, [token, logout])

  // Dipicu api.js saat request bertoken dibalas 401.
  useEffect(() => {
    const tangkap = () => logout()
    window.addEventListener('auth:kedaluwarsa', tangkap)
    return () => window.removeEventListener('auth:kedaluwarsa', tangkap)
  }, [logout])

  async function login(username, password) {
    const res = await api.post('/auth/login', { username, password })
    localStorage.setItem('token', res.data.token)
    setToken(res.data.token)
    return res.data
  }

  const punyaRole = (...roles) => Boolean(user && roles.includes(user.role))

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        memeriksa,
        login,
        logout,
        sudahLogin: Boolean(token),
        punyaRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
