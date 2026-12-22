import { Link } from 'react-router'
import { useApi } from '../useApi'
import IlustrasiSampah from '../components/IlustrasiSampah'
import ErrorBox from '../components/ErrorBox'
import Ikon from '../components/Ikon'
import TagTugas from '../components/TagTugas'

const angka = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })

export default function PosBankSampah() {
  const { data: pos, error, loading } = useApi('/pos-bank-sampah')
  const { data: setoran } = useApi('/setoran')

  const ringkas = new Map()
  for (const s of Array.isArray(setoran) ? setoran : []) {
    const id =
      typeof s.posBankSampahId === 'object' && s.posBankSampahId
        ? s.posBankSampahId._id
        : s.posBankSampahId
    const lama = ringkas.get(id) || { jumlah: 0, kg: 0 }
    ringkas.set(id, {
      jumlah: lama.jumlah + 1,
      kg: lama.kg + Number(s.beratKg || 0),
    })
  }

  const daftar = Array.isArray(pos) ? pos : []
  const maks = Math.max(1, ...daftar.map((p) => ringkas.get(p._id)?.kg || 0))

  return (
    <>
      <section className="hero hero-ringkas">
        <div className="hero-isi">
          <div className="tag-baris">
            <TagTugas tugas="Kuis 2">routing · data API</TagTugas>
          </div>
          <span className="eyebrow">
            <Ikon nama="pos" size={14} /> Master data
          </span>
          <h1>Titik setor warga, dalam satu tampilan.</h1>
          <p>
            Setiap setoran merujuk ke satu pos. Kode pos dipakai sebagai rujukan
            singkat di lapangan.
          </p>
          <div className="aksi-hero">
            <Link className="tombol tipis" to="/">
              <Ikon nama="setoran" size={18} />
              Lihat setoran
            </Link>
          </div>
        </div>
        <IlustrasiSampah className="hero-art" />
      </section>

      <ErrorBox error={error} />

      {loading && (
        <div className="pos-grid" aria-hidden="true">
          <span className="skeleton kartu" />
          <span className="skeleton kartu" />
        </div>
      )}

      {!loading && !error && (
        <section className="pos-grid" aria-label="Daftar pos bank sampah">
          {daftar.map((p) => {
            const r = ringkas.get(p._id) || { jumlah: 0, kg: 0 }
            return (
              <article className="kartu pos-kartu" key={p._id}>
                <div className="pos-kepala">
                  <span className="pos-kode">{p.kode}</span>
                  <span className="pos-bulat" aria-hidden="true">
                    <Ikon nama="pos" size={20} />
                  </span>
                </div>
                <h2>{p.nama}</h2>
                <p className="redup">
                  {r.jumlah > 0
                    ? `${r.jumlah} setoran tercatat di pos ini.`
                    : 'Belum ada setoran di pos ini.'}
                </p>
                <div className="pos-meta">
                  <span>
                    <Ikon nama="timbangan" size={16} />
                    {angka.format(r.kg)} kg
                  </span>
                  <span>
                    <Ikon nama="setoran" size={16} />
                    {r.jumlah} setoran
                  </span>
                </div>
                <div className="bar besar">
                  <span
                    className="organik"
                    style={{ width: `${Math.max(3, (r.kg / maks) * 100)}%` }}
                  />
                </div>
              </article>
            )
          })}

          {daftar.length === 0 && (
            <div className="kosong panel">
              <Ikon nama="pos" size={30} />
              <b>Belum ada pos bank sampah.</b>
              <p className="redup">
                Pos dibuat oleh admin lewat endpoint <code>POST /pos-bank-sampah</code>.
              </p>
            </div>
          )}
        </section>
      )}
    </>
  )
}
