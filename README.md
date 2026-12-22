# 2428240099-frontend

Olivia Wijaya · 2428240099 · SI5B — Pengembangan Aplikasi Web II
Frontend React (Vite) untuk API Bank Sampah (`uts-paw2-2428240099`).

## Cara menjalankan

1. Jalankan backend dulu: `cd ../uts-paw2-2428240099 && npm start` (http://localhost:3000)
2. `npm install`
3. Salin `.env.example` menjadi `.env`
4. `npm run dev` → http://localhost:5173

`.env` hanya berisi `VITE_API_URL=/api`. Tanpa `.env`, `api.js` otomatis memakai `/api`.

## Peta tugas

| Tugas | Yang ditunjukkan di kode |
|---|---|
| **Kuis 2** — build tools & routing | Vite, `.env` + proxy `vite.config.js`, `App.jsx` (rute + 404), `Layout.jsx` (`Outlet`), `useApi.js` (custom hook), `ErrorBox.jsx`, tabel data dari API |
| **Kuis 3** — form & validasi | `Register.jsx` (username, password, konfirmasi, meter kekuatan), `FormSetoran.jsx` (validasi per isian, *state* bersarang `lokasi.rt` / `lokasi.kelurahan`, `aria-invalid`, **no setoran otomatis** dari server) |
| **Tugas 4** — Axios & JWT | `api.js` (axios + interceptor token), `auth.jsx` (context, `localStorage`, 401 → keluar), `RequireAuth.jsx`, CRUD setoran, hapus khusus admin, **admin bisa tambah pos** lewat dialog |
| Bonus pertemuan 3 | Filter jenis, urutan, pencarian, dan pagination — status tersimpan di URL (`useSearchParams`) |

## Struktur

```
src/
├── api.js                  instance axios + token + helper qs()/pesanError()
├── auth.jsx                AuthProvider, useAuth, token localStorage
├── useApi.js               custom hook loading/error/data
├── components/
│   ├── Layout.jsx          header (NPM tampil) + Outlet + footer
│   ├── RequireAuth.jsx     rute wajib login
│   ├── ErrorBox.jsx        kotak galat seragam
│   ├── Pagination.jsx      komponen halaman
│   ├── ConfirmDialog.jsx   dialog konfirmasi hapus
│   ├── Toast.jsx           notifikasi
│   ├── Ikon.jsx            ikon SVG inline
│   └── IlustrasiSampah.jsx ilustrasi hero & latar
├── pages/
│   ├── Setoran.jsx         daftar + filter + pagination + hapus (admin)
│   ├── FormSetoran.jsx     tambah/ubah setoran (wajib login)
│   ├── PosBankSampah.jsx   master pos
│   ├── Register.jsx        form register
│   └── Login.jsx           form login JWT
└── index.css               tema hijau, mode gelap otomatis, responsif
```

## Endpoint yang dipakai

| Halaman | Endpoint |
|---|---|
| Setoran | `GET /setoran`, `GET /setoran?jenisSampah=&sort=-createdAt`, `POST /setoran`, `PUT /setoran/:id`, `DELETE /setoran/:id` |
| Setoran saya | `GET /setoran/saya` |
| Pos Bank Sampah | `GET /pos-bank-sampah`, `POST /pos-bank-sampah` (admin) |
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |

Backend mendukung awalan `-` pada `sort` (mis. `-beratKg`), mem-*populate* `posBankSampahId`, dan membuat `noSetoran` otomatis (`ST011`, `ST012`, ...) bila tidak dikirim. Nomor manual tetap dihormati untuk uji Postman.

## Catatan tampilan

- NPM `2428240099` tampil di header dan footer setiap halaman → aman untuk screenshot.
- Mode gelap mengikuti pengaturan sistem.
- Filter, urutan, pencarian, dan halaman disimpan di URL sehingga bisa di-*refresh* / dibagikan.
