const JALUR = {
  setoran: <><path d="M4 6h16M4 12h16M4 18h10" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  pos: <><path d="M3 21h18M5 21V9l7-5 7 5v12" /><path d="M9 21v-6h6v6" /></>,
  masuk: <><path d="M15 3h4a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1h-4" /><path d="M10 17l5-5-5-5M15 12H3" /></>,
  keluar: <><path d="M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4" /><path d="M16 17l5-5-5-5M21 12H9" /></>,
  timbangan: <><path d="M6 8h12l2 12H4L6 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
  nasabah: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" /></>,
  pin: <><path d="M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></>,
  cari: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></>,
  hapus: <><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" /></>,
  ubah: <><path d="M4 20h4L18 10l-4-4L4 16v4Z" /></>,
  kiri: <><path d="m14 6-6 6 6 6" /></>,
  kanan: <><path d="m10 6 6 6-6 6" /></>,
  close: <><path d="M6 6l12 12M18 6 6 18" /></>,
  check: <><path d="m5 13 4 4L19 7" /></>,
  warning: <><path d="M12 3l9 16H3L12 3Z" /><path d="M12 9v5M12 17h.01" /></>,
  urut: <><path d="M4 7h12M4 12h8M4 17h4" /></>,
  ulang: <><path d="M4 4v5h5M20 20v-5h-5" /><path d="M20 9A8 8 0 0 0 6.3 5.7L4 8M4 15a8 8 0 0 0 13.7 3.3L20 16" /></>,
  daun: <><path d="M4 20c0-8 6-14 16-15 0 10-6 16-14 16H4Z" /><path d="M8 16c2-4 5-7 9-9" /></>,
  mata: <><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="2.6" /></>,
}

export default function Ikon({ nama, size = 18, className = '' }) {
  return (
    <svg
      className={`ikon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {JALUR[nama] || null}
    </svg>
  )
}
