// Komponen pertemuan 3: tidak tahu apa pun tentang data yang ditampilkan.
export default function Pagination({
  page,
  totalPages,
  total,
  onChange,
  satuan = 'data',
}) {
  if (!total) return null

  const mulai = Math.max(1, Math.min(page - 2, totalPages - 4))
  const akhir = Math.min(totalPages, mulai + 4)
  const nomor = []
  for (let i = mulai; i <= akhir; i += 1) nomor.push(i)

  return (
    <div className="pagination">
      <span className="redup">
        {total.toLocaleString('id-ID')} {satuan}
      </span>
      <div className="pagination-tombol">
        <button
          type="button"
          className="tombol tipis kecil"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          aria-label="Halaman sebelumnya"
        >
          ‹
        </button>
        <div className="nomor-halaman">
          {nomor.map((n) => (
            <button
              key={n}
              type="button"
              className={`tombol kecil ${n === page ? 'utama' : 'tipis'}`}
              onClick={() => onChange(n)}
              aria-current={n === page ? 'page' : undefined}
            >
              {n}
            </button>
          ))}
        </div>
        <span className="redup">
          Halaman {page} dari {totalPages}
        </span>
        <button
          type="button"
          className="tombol tipis kecil"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Halaman berikutnya"
        >
          ›
        </button>
      </div>
    </div>
  )
}
