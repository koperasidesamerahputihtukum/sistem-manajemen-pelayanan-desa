# SIP Desa — Sistem Informasi dan Pelayanan Desa

Portal informasi publik dan pelayanan administrasi desa. Tampilan publik tersedia sebagai preview. Fitur transaksi dan pengelolaan data baru dapat digunakan setelah D1, autentikasi operator, dan penyimpanan dokumen dikonfigurasi.

## Stack
- React + TypeScript + Vite
- Cloudflare Pages
- Cloudflare Pages Functions
- Cloudflare D1 (database)
- Cloudflare R2 (tahap penyimpanan dokumen)

## Development
```bash
npm install
npm run dev
```

## Build dan preview
```bash
npm run build
npm run preview
```

Untuk menjalankan Pages Functions secara lokal setelah build:
```bash
npm run pages:dev
```

## Cloudflare Pages
- Build command: `npm run build`
- Build output directory: `dist`
- Production branch: `main`

Pages Functions berada di folder `functions/` dan otomatis dipublikasikan bersama Pages. Endpoint pemeriksaan backend: `/api/health`.

## Menyiapkan database D1
1. Di Cloudflare Dashboard buka **Storage & databases → D1 SQL Database** (nama menu dapat sedikit berbeda).
2. Buat database, misalnya `sip-desa-db`.
3. Buka Pages project → **Settings → Functions → D1 database bindings**.
4. Tambahkan binding dengan variable name **DB** dan pilih database yang baru dibuat.
5. D1 Console hanya menerima SQL, bukan perintah terminal `npx`. Jalankan isi file `migrations/0002_service_tables.sql` di D1 Console untuk menambahkan tabel pelayanan, pengajuan, aspirasi, akun operator, dan audit log. Tabel `warga`, `berita`, dan `pengumuman` sudah dibuat.
6. Buka `/api/health`. Setelah binding aktif, status database harus menunjukkan `connected`.

Jangan membuat akun operator dengan password yang belum di-hash. Autentikasi, session cookie aman, pembatasan akses, validasi input, CSRF protection, rate limiting, dan audit log harus diselesaikan sebelum menerima data warga sungguhan.

## Skema database awal
File `migrations/0001_initial_schema.sql` menyiapkan tabel layanan, pengajuan, dokumen, berita, pengumuman, aspirasi, akun operator, dan audit log.

## Rute preview
- `/` — beranda publik
- `/profil` — profil desa
- `/berita` — berita
- `/pengumuman` — pengumuman
- `/pelayanan` — katalog layanan
- `/aspirasi` — aspirasi
- `/masuk` — tampilan masuk warga (belum aktif)
- `/operator` — dashboard operator (masih data simulasi)

## Keamanan dan status
- Dashboard operator saat ini masih demonstrasi UI dan belum memiliki autentikasi.
- Tabel awal warga, berita, dan pengumuman sudah dibuat melalui D1 Console; tabel tambahan disediakan pada migration 0002.
- Jangan masukkan NIK, KK, kata sandi, atau dokumen asli sampai autentikasi dan keamanan backend selesai diuji.
