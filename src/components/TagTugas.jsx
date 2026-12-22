const WARNA = { 'Kuis 2': 'k2', 'Kuis 3': 'k3', 'Tugas 4': 't4' }

// Penanda tugas kuliah: membuat jelas bagian mana milik Kuis 2 / Kuis 3 / Tugas 4.
export default function TagTugas({ tugas, children }) {
  return (
    <span className={`tag-tugas ${WARNA[tugas] || ''}`}>
      {tugas}
      {children ? ` · ${children}` : ''}
    </span>
  )
}
