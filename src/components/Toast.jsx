import { useEffect } from 'react'
import Ikon from './Ikon'

// Notifikasi kecil di pojok; hilang sendiri setelah 5 detik.
export default function Toast({ pesan, jenis = 'sukses', onTutup }) {
  useEffect(() => {
    if (!pesan) return undefined
    const timer = setTimeout(onTutup, 5000)
    return () => clearTimeout(timer)
  }, [pesan, onTutup])

  if (!pesan) return null
  return (
    <div className={`toast ${jenis}`} role="status" aria-live="polite">
      <Ikon nama={jenis === 'sukses' ? 'check' : 'warning'} size={18} />
      <span>{pesan}</span>
      <button type="button" onClick={onTutup} aria-label="Tutup notifikasi">
        <Ikon nama="close" size={16} />
      </button>
    </div>
  )
}
