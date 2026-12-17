# 2428240099-frontend

Olivia Wijaya · 2428240099 · SI5B — Pengembangan Aplikasi Web II

Frontend React (Vite) yang mengonsumsi API Bank Sampah (repo `uts-paw2-2428240099`).

## Cara menjalankan

1. Jalankan backend dulu: `cd ../uts-paw2-2428240099 && npm start` (http://localhost:3000)
2. `npm install`
3. Salin `.env.example` menjadi `.env`
4. `npm run dev` → http://localhost:5173

## Struktur

```
src/
├── api.js                 instance axios + token dari localStorage
├── App.jsx                daftar rute
├── components/Layout.jsx  header (NPM tampil) + Outlet
└── pages/
    ├── Setoran.jsx        GET /setoran
    └── PosBankSampah.jsx  GET /pos-bank-sampah
```

## Endpoint yang dipakai

| Halaman | Endpoint |
|---|---|
| Setoran | `GET /setoran`, `GET /setoran?jenisSampah=&sort=beratKg` |
| Pos Bank Sampah | `GET /pos-bank-sampah` |
