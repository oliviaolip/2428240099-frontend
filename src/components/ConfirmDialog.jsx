import { useEffect, useRef } from 'react'

// Dialog konfirmasi memakai elemen <dialog> bawaan (Esc & fokus otomatis gratis).
export default function ConfirmDialog({
  buka,
  judul,
  children,
  labelYa = 'Hapus',
  onYa,
  onTutup,
  sibuk = false,
}) {
  const ref = useRef(null)

  useEffect(() => {
    const dlg = ref.current
    if (!dlg) return
    if (buka && !dlg.open) dlg.showModal()
    if (!buka && dlg.open) dlg.close()
  }, [buka])

  return (
    <dialog
      ref={ref}
      className="dialog"
      onCancel={(e) => {
        e.preventDefault()
        onTutup()
      }}
      onClose={onTutup}
    >
      <h2>{judul}</h2>
      <div className="dialog-isi">{children}</div>
      <div className="aksi-dialog">
        <button type="button" className="tombol tipis" onClick={onTutup} disabled={sibuk}>
          Batal
        </button>
        <button type="button" className="tombol bahaya" onClick={onYa} disabled={sibuk}>
          {sibuk ? 'Menghapus...' : labelYa}
        </button>
      </div>
    </dialog>
  )
}
