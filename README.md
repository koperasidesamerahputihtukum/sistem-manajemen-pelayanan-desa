# SIP Desa — Sistem Informasi dan Pelayanan Desa

Portal informasi publik dan pelayanan administrasi desa. Versi ini adalah **preview UI** dengan data contoh; belum untuk menyimpan data warga sebenarnya.

## Stack
- React + TypeScript + Vite
- Tailwind CSS
- Cloudflare Workers Static Assets
- Cloudflare D1 dan R2 akan ditambahkan pada tahap backend

## Development
```bash
npm install
npm run dev
```

## Build dan preview lokal
```bash
npm run build
npm run preview
```

## Deploy ke Cloudflare
1. Hubungkan repository ini di Cloudflare Workers & Pages.
2. Pilih deploy dari Git / Workers Builds.
3. Build command: `npm run build`
4. Deploy command: `npx wrangler deploy`
5. Gunakan konfigurasi `wrangler.jsonc` di root.

Untuk deploy manual:
```bash
npx wrangler login
npm run deploy
```

## Rute preview
- `/` — beranda publik
- `/profil` — profil desa
- `/berita` — berita
- `/pengumuman` — pengumuman
- `/pelayanan` — katalog layanan
- `/aspirasi` — informasi aspirasi
- `/masuk` — tampilan masuk warga (belum aktif)
- `/operator` — dashboard operator (data simulasi)

## Status keamanan
- Dashboard operator dan login pada versi ini **hanya demonstrasi antarmuka**.
- Belum ada autentikasi, database, penyimpanan dokumen, maupun API pelayanan.
- Jangan masukkan NIK, KK, kata sandi, atau dokumen asli.
- D1, R2, autentikasi aman, audit log, pembatasan akses, dan backup wajib ditambahkan sebelum penggunaan nyata.
