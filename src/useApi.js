import { useCallback, useEffect, useState } from 'react'
import api from './api'

// Custom hook pertemuan 2: loading/error/data dalam satu tempat.
// Kirim path = null untuk melewati pengambilan data.
export function useApi(path) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(Boolean(path))
  const [versi, setVersi] = useState(0)

  useEffect(() => {
    if (!path) {
      setData(null)
      setError(null)
      setLoading(false)
      return
    }
    let batal = false
    setLoading(true)
    api
      .get(path)
      .then((res) => {
        if (!batal) {
          setData(res.data)
          setError(null)
        }
      })
      .catch((err) => {
        if (!batal) setError(err)
      })
      .finally(() => {
        if (!batal) setLoading(false)
      })
    // respons lama yang datang terlambat diabaikan (race condition)
    return () => {
      batal = true
    }
  }, [path, versi])

  const reload = useCallback(() => setVersi((v) => v + 1), [])
  return { data, error, loading, reload }
}
