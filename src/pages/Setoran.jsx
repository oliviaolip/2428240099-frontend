import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import api, { qs } from '../api'
import { useAuth } from '../auth'
import { useApi } from '../useApi'
import IlustrasiSampah from '../components/IlustrasiSampah'
import ErrorBox from '../components/ErrorBox'
import Pagination from '../components/Pagination'
import Toast from '../components/Toast'
import ConfirmDialog from '../components/ConfirmDialog'
import Ikon from '../components/Ikon'
import TagTugas from '../components/TagTugas'

const OPSI_JENIS = [
  { nilai: '', label: 'Semua jenis' },
  { nilai: 'plastik', label: 'Plastik' },
  { nilai: 'kertas', label: 'Kertas' },
  { nilai: 'organik', label: 'Organik' },
  { nilai: 'logam', label: 'Logam' },
]

const OPSI_URUT = [
  { nilai: '-createdAt', label: 'Terbaru dulu' },
  { nilai: 'createdAt', label: 'Terlama dulu' },
  { nilai: 'noSetoran', label: 'No setoran A–Z' },
  { nilai: '-beratKg', label: 'Berat terbesar' },
  { nilai: 'beratKg', label: 'Berat terkecil' },
  { nilai: 'namaNasabah', label: 'Nama A–Z' },
]

const KELAS_JENIS = ['plastik', 'kertas', 'organik', 'logam']
function hitungKomposisi(daftar) {
  const map = new Map()
  for (const s of daftar) {
    const jenis = (s.jenisSampah || 'lain').toLowerCase()
    map.set(jenis, (map.get(jenis) || 0) + Number(s.beratKg || 0))
  }
  const jumlah = [...map.values()].reduce((a, b) => a + b, 0) || 1
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([jenis, kg]) => ({
      jenis,
      kg,
      persen: Math.max(4, Math.round((kg / jumlah) * 100)),
    }))
}

const tanggal = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})
const angka = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })

export default function Setoran() {
  const { state } = useLocation()
  const { user, sudahLogin } = useAuth()
  const [params, setParams] = useSearchParams()
  const [mode, setMode] = useState('semua') // 'semua' | 'saya'
  const [toast, setToast] = useState(null)
  const [hapusItem, setHapusItem] = useState(null)
  const [sibukHapus, setSibukHapus] = useState(false)

  const q = {
    cari: params.get('cari') || '',
    jenis: params.get('jenis') || '',
    sort: params.get('sort') || '-createdAt',
    limit: params.get('limit') || '8',
    page: params.get('page') || '1',
  }
  const [cariInput, setCariInput] = useState(q.cari)
  useEffect(() => setCariInput(q.cari), [q.cari])

  // Filter jenis & urutan dikerjakan backend lewat query string.
  const path =
    mode === 'saya'
      ? '/setoran/saya'
      : `/setoran${qs({ jenisSampah: q.jenis, sort: q.sort })}`

  const { data, error, loading, reload } = useApi(path)
  const { data: posList } = useApi('/pos-bank-sampah')

  const tutupToast = useCallback(() => setToast(null), [])

  // Pesan sukses yang dikirim halaman formulir.
  useEffect(() => {
    if (state?.sukses) {
      setToast({ pesan: state.sukses, jenis: 'sukses' })
    }
  }, [state])

  const setQ = (perubahan) => {
    const baru = { ...q, ...perubahan }
    if (!('page' in perubahan)) baru.page = '1'
    setParams(Object.fromEntries(Object.entries(baru).filter(([, v]) => v !== '')))
  }

  const posById = new Map()
  for (const p of posList ?? []) posById.set(p._id, p)

  const baris = Array.isArray(data) ? data : []

  const cari = q.cari.trim().toLowerCase()
  const tersaring = cari
    ? baris.filter((s) =>
        [s.noSetoran, s.namaNasabah, s.lokasi?.kelurahan]
          .filter(Boolean)
          .some((nilai) => String(nilai).toLowerCase().includes(cari)),
      )
    : baris

  const total = tersaring.length
  const limit = Number(q.limit)
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const page = Math.min(Math.max(1, Number(q.page)), totalPages)
  const tampil = tersaring.slice((page - 1) * limit, page * limit)

  const totalKg = tersaring.reduce((jml, s) => jml + Number(s.beratKg || 0), 0)
  const jumlahNasabah = new Set(tersaring.map((s) => s.namaNasabah)).size
  const jumlahPos = new Set(
    tersaring.map((s) =>
      typeof s.posBankSampahId === 'object'
        ? s.posBankSampahId?._id
        : s.posBankSampahId,
    ),
  ).size

  const komposisi = hitungKomposisi(tersaring)

  async function konfirmasiHapus() {
    if (!hapusItem) return
    setSibukHapus(true)
    try {
      await api.delete(`/setoran/${hapusItem._id}`)
      setToast({
        pesan: `Setoran ${hapusItem.noSetoran} dihapus.`,
        jenis: 'sukses',
      })
      setHapusItem(null)
      reload()
    } catch (err) {
      const status = err.response?.status
      setToast({
        pesan:
          status === 403
            ? 'Hapus hanya boleh dilakukan admin.'
            : err.response?.data?.message || err.message,
        jenis: 'galat',
      })
      setHapusItem(null)
    } finally {
      setSibukHapus(false)
    }
  }

  const adaFilter = Boolean(q.cari || q.jenis)
  const posDari = (s) =>
    typeof s.posBankSampahId === 'object' && s.posBankSampahId
      ? s.posBankSampahId
      : posById.get(s.posBankSampahId)

  return (
    <>
      <section className="hero">
        <div className="hero-isi">
          <div className="tag-baris">
            <TagTugas tugas="Kuis 2">Vite · routing · data API</TagTugas>
            <TagTugas tugas="Tugas 4">tabel CRUD · ubah/hapus</TagTugas>
          </div>
          <span className="eyebrow">
            <Ikon nama="daun" size={14} /> Topik 27 · Setoran Sampah
          </span>
          <h1>
            Catat setoran warga,
            <br />
            <span className="sorot">langsung rapi dan terukur.</span>
          </h1>
          <p>
            Satu tempat untuk nomor setoran, nasabah, jenis sampah, berat, pos,
            dan lokasi RT. Semua angka di halaman ini dihitung dari API Bank
            Sampah.
          </p>
          <div className="aksi-hero">
            <Link className="tombol utama" to="/setoran/baru">
              <Ikon nama="plus" size={18} />
              Tambah setoran
            </Link>
            <Link className="tombol tipis" to="/pos-bank-sampah">
              <Ikon nama="pos" size={18} />
              Lihat pos
            </Link>
          </div>
        </div>
        <IlustrasiSampah className="hero-art" />
      </section>

      <section className="statistik" aria-label="Ringkasan setoran">
        <div className="kartu kartu-stat">
          <span className="kartu-ikon hijau">
            <Ikon nama="timbangan" size={20} />
          </span>
          <div>
            <span className="kartu-label">Total berat</span>
            <strong className="kartu-nilai">{angka.format(totalKg)} kg</strong>
            <small className="kartu-sub">{total} setoran tercatat</small>
          </div>
        </div>
        <div className="kartu kartu-stat">
          <span className="kartu-ikon biru">
            <Ikon nama="nasabah" size={20} />
          </span>
          <div>
            <span className="kartu-label">Nasabah</span>
            <strong className="kartu-nilai">{jumlahNasabah}</strong>
            <small className="kartu-sub">nama unik</small>
          </div>
        </div>
        <div className="kartu kartu-stat">
          <span className="kartu-ikon kuning">
            <Ikon nama="pos" size={20} />
          </span>
          <div>
            <span className="kartu-label">Pos terpakai</span>
            <strong className="kartu-nilai">{jumlahPos}</strong>
            <small className="kartu-sub">dari {posList?.length ?? 0} pos</small>
          </div>
        </div>
        <div className="kartu kartu-stat">
          <span className="kartu-ikon ungu">
            <Ikon nama="daun" size={20} />
          </span>
          <div>
            <span className="kartu-label">Jenis sampah</span>
            <strong className="kartu-nilai">{komposisi.length}</strong>
            <small className="kartu-sub">jenis berbeda</small>
          </div>
        </div>
      </section>

      <section className="peta-tugas" aria-label="Peta tugas">
        <Link className="peta-item" to="/">
          <TagTugas tugas="Kuis 2" />
          <b>Vite, routing, ambil data API</b>
          <small>Struktur halaman, layout, hook useApi, tabel setoran</small>
        </Link>
        <Link className="peta-item" to="/register">
          <TagTugas tugas="Kuis 3" />
          <b>Form register &amp; form data</b>
          <small>Validasi klien, state bersarang lokasi.rt / lokasi.kelurahan</small>
        </Link>
        <Link className="peta-item" to="/login">
          <TagTugas tugas="Tugas 4" />
          <b>Login JWT &amp; CRUD</b>
          <small>Token localStorage, rute wajib login, tambah/ubah/hapus</small>
        </Link>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <div className="panel-judul">
              <h2>{mode === 'saya' ? 'Setoran Saya' : 'Daftar Setoran Sampah'}</h2>
              <TagTugas tugas="Kuis 2">tabel dari API</TagTugas>
            </div>
            <p className="panel-sub" aria-live="polite">
              {loading ? 'Memuat data…' : `${total} baris ditampilkan`}
              {adaFilter && !loading ? ' (difilter)' : ''}
            </p>
          </div>
          <div className="tab" role="tablist" aria-label="Sumber data">
            {sudahLogin && (
              <>
                <button
                  className={mode === 'semua' ? 'aktif' : ''}
                  type="button"
                  role="tab"
                  aria-selected={mode === 'semua'}
                  onClick={() => setMode('semua')}
                >
                  Semua orang
                </button>
                <button
                  className={mode === 'saya' ? 'aktif' : ''}
                  type="button"
                  role="tab"
                  aria-selected={mode === 'saya'}
                  onClick={() => setMode('saya')}
                >
                  Punya saya
                </button>
              </>
            )}
          </div>
        </div>

        <form
          className="filter"
          onSubmit={(e) => {
            e.preventDefault()
            setQ({ cari: cariInput.trim() })
          }}
        >
          <label className="field field-cari">
            <span>Cari</span>
            <span className="input-ikon">
              <Ikon nama="cari" size={17} />
              <input
                value={cariInput}
                onChange={(e) => setCariInput(e.target.value)}
                onBlur={() =>
                  cariInput.trim() !== q.cari && setQ({ cari: cariInput.trim() })
                }
                placeholder="No setoran, nama nasabah, kelurahan"
                type="search"
              />
            </span>
          </label>

          <label className="field">
            <span>Jenis</span>
            <select
              value={q.jenis}
              onChange={(e) => setQ({ jenis: e.target.value })}
            >
              {OPSI_JENIS.map((o) => (
                <option key={o.nilai} value={o.nilai}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Urutkan</span>
            <select
              value={q.sort}
              onChange={(e) => setQ({ sort: e.target.value })}
            >
              {OPSI_URUT.map((o) => (
                <option key={o.nilai} value={o.nilai}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field field-kecil">
            <span>Per halaman</span>
            <select
              value={q.limit}
              onChange={(e) => setQ({ limit: e.target.value })}
            >
              {['8', '15', '25'].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>

          <button
            className="tombol tipis kecil tombol-reset"
            type="button"
            onClick={() => setParams({})}
          >
            <Ikon nama="ulang" size={16} />
            Atur ulang
          </button>
        </form>

        {komposisi.length > 0 && (
          <div className="komposisi">
            <div className="komposisi-head">
              <h3>Komposisi jenis sampah</h3>
              <span className="redup">diukur dari berat (kg)</span>
            </div>
            <ul>
              {komposisi.map((k) => (
                <li key={k.jenis}>
                  <span className="komposisi-nama">
                    <i
                      className={`titik ${
                        KELAS_JENIS.includes(k.jenis) ? k.jenis : 'lain'
                      }`}
                    />
                    {k.jenis}
                  </span>
                  <span className="bar">
                    <span
                      className={KELAS_JENIS.includes(k.jenis) ? k.jenis : 'lain'}
                      style={{ width: `${k.persen}%` }}
                    />
                  </span>
                  <b>{angka.format(k.kg)} kg</b>
                </li>
              ))}
            </ul>
          </div>
        )}

        <ErrorBox error={error} />

        {loading && (
          <div className="skeleton-wrap" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="skeleton" />
            ))}
          </div>
        )}

        {!loading && !error && tampil.length > 0 && (
          <div className="tabel-wrap">
            <table className="tabel-setoran">
              <thead>
                <tr>
                  <th>No Setoran</th>
                  <th>Nasabah</th>
                  <th>Jenis</th>
                  <th className="kanan">Berat</th>
                  <th>Pos</th>
                  <th>Lokasi</th>
                  {sudahLogin && <th className="kanan">Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {tampil.map((s) => {
                  const pos = posDari(s)
                  const kelas = KELAS_JENIS.includes(
                    String(s.jenisSampah).toLowerCase(),
                  )
                    ? String(s.jenisSampah).toLowerCase()
                    : 'lain'
                  return (
                    <tr key={s._id}>
                      <td data-label="No setoran">
                        <div className="sel">
                          <span className="kode-setoran">{s.noSetoran}</span>
                        </div>
                      </td>
                      <td data-label="Nasabah">
                        <div className="sel">
                          <span className="sel-nama">{s.namaNasabah}</span>
                          <span className="sel-sub">
                            {s.createdAt
                              ? tanggal.format(new Date(s.createdAt))
                              : '—'}
                          </span>
                        </div>
                      </td>
                      <td data-label="Jenis">
                        <div className="sel">
                          <span className={`badge ${kelas}`}>{s.jenisSampah}</span>
                        </div>
                      </td>
                      <td data-label="Berat" className="kanan angka">
                        <div className="sel">{angka.format(s.beratKg)} kg</div>
                      </td>
                      <td data-label="Pos">
                        <div className="sel">
                          {pos ? (
                            <>
                              <span className="kode-pos">{pos.kode}</span>
                              <span className="sel-sub">{pos.nama}</span>
                            </>
                          ) : (
                            <span className="redup">—</span>
                          )}
                        </div>
                      </td>
                      <td data-label="Lokasi">
                        <div className="sel">
                          {s.lokasi?.rt ? `RT ${s.lokasi.rt}` : '—'}
                          {s.lokasi?.kelurahan && (
                            <span className="sel-sub">{s.lokasi.kelurahan}</span>
                          )}
                        </div>
                      </td>
                      {sudahLogin && (
                        <td className="kanan aksi-baris">
                          <Link
                            className="tombol tipis kecil"
                            to={`/setoran/${s._id}/ubah`}
                          >
                            <Ikon nama="ubah" size={15} />
                            Ubah
                          </Link>
                          {user?.role === 'admin' && (
                            <button
                              className="tombol bahaya kecil"
                              type="button"
                              onClick={() => setHapusItem(s)}
                            >
                              <Ikon nama="hapus" size={15} />
                              Hapus
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && total === 0 && (
          <div className="kosong">
            <Ikon nama={adaFilter ? 'cari' : 'daun'} size={30} />
            <b>{adaFilter ? 'Tidak ada setoran yang cocok.' : 'Belum ada setoran.'}</b>
            <p className="redup">
              {adaFilter
                ? 'Coba kata kunci lain atau atur ulang filter.'
                : 'Mulai dari mencatat setoran pertama warga.'}
            </p>
            {adaFilter ? (
              <button
                className="tombol tipis"
                type="button"
                onClick={() => setParams({})}
              >
                Atur ulang filter
              </button>
            ) : (
              <Link className="tombol utama" to="/setoran/baru">
                <Ikon nama="plus" size={16} />
                Tambah setoran
              </Link>
            )}
          </div>
        )}

        {!loading && total > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            satuan="setoran"
            onChange={(p) => setQ({ page: String(p) })}
          />
        )}
      </section>

      <Toast pesan={toast?.pesan} jenis={toast?.jenis} onTutup={tutupToast} />

      <ConfirmDialog
        buka={Boolean(hapusItem)}
        judul="Hapus setoran?"
        labelYa="Hapus"
        sibuk={sibukHapus}
        onYa={konfirmasiHapus}
        onTutup={() => setHapusItem(null)}
      >
        Setoran <b>{hapusItem?.noSetoran}</b> atas nama{' '}
        <b>{hapusItem?.namaNasabah}</b> akan dihapus permanen. Tindakan ini tidak
        bisa dibatalkan.
      </ConfirmDialog>
    </>
  )
}
