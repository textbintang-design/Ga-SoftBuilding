# GA Maju

Frontend satu file (`public/index.html`) + backend Netlify Functions + Netlify Blobs.
Login hanya memakai **`ADMIN_PIN`**. Tidak ada `TOKEN_SECRET`.

## Struktur
    public/
      index.html            Hanya markup + daftar file CSS/JS
      css/01..09-*.css      Gaya, urut sesuai nomor
      js/<modul>/NN-*.js    Logika frontend, dipecah per modul (lihat ARCHITECTURE.md)
      js/main.js            Titik start, WAJIB dimuat paling akhir
    netlify/functions/      Endpoint tipis: login, data, photo, presence
    netlify/lib/            Logika: auth, rate-limit, validate, *-service, store
    tests/  scripts/        Test dan server uji lokal

File JS adalah script biasa yang berbagi variabel global, BUKAN ES Module.
**Urutan <script> di index.html jangan diubah** (nomor di nama file = urutan muat).
Beberapa file menimpa fungsi dari file sebelumnya.

## Cara kerja login
Token login ditandatangani dengan kunci turunan dari `ADMIN_PIN` (scrypt + HMAC-SHA256), berlaku 30 hari.
Mengganti `ADMIN_PIN` otomatis membuat semua sesi lama keluar. Login dikunci 15 menit setelah 5 kali salah dari IP yang sama.

## SEBELUM DEPLOY KE SITUS YANG SUDAH ADA DATANYA
Data disimpan di Netlify Blobs: ga-maju-data, ga-maju-photos, ga-maju-presence, ga-maju-security.
Backend ini baru, jadi data dari backend lama TIDAK otomatis muncul. Coba dulu di **site Netlify baru**.

## Deploy
Jangan drag-and-drop ZIP/folder; pakai CLI atau Git supaya Functions ikut dibuild.

1. Install Node.js 22, ekstrak ZIP, buka terminal di folder `ga-maju`.
2. `npm install`
3. `npm install -g netlify-cli`
4. `netlify login`
5. `netlify init` (atau `netlify link` bila site sudah dibuat).
6. Di Netlify: Site configuration > Environment variables, isi satu saja:
   - `ADMIN_PIN` : PIN login. **Minimal 6 karakter; makin panjang makin aman** (lihat catatan di bawah).
7. `netlify deploy --prod`

Lewat Git: push folder ini ke repo, "Import from Git" di Netlify, isi `ADMIN_PIN`, deploy.
Setelah mengubah environment variable, deploy ulang.

## Uji lokal
- `npm test` : test backend (penyimpanan tiruan).
- `npm run dev:mock` : buka http://localhost:8888, PIN 123456. Data hilang saat server mati.
- `netlify dev` : uji dengan lingkungan Netlify (isi `.env` dari `.env.example`).

## Perlu diketahui
- **Keamanan PIN:** karena kunci token berasal dari PIN, orang yang memegang satu token valid bisa mencoba menebak PIN
  secara offline. PIN 6 digit cukup mudah ditebak dengan cara itu. Pakai PIN panjang (10+ karakter atau passphrase),
  jangan bagikan token (isi `localStorage` browser).
- Satu PIN dipakai bersama, belum ada hak akses per pengguna di server.
- Alamat foto (`/api/photo/<id>`) bisa dibuka tanpa login oleh siapa pun yang memegang link-nya (ID acak 96-bit).
- Tiap koleksi disimpan sebagai satu berkas (maks ~5 MB per koleksi). Cocok untuk data kecil-menengah.
  Dua orang menyimpan ke koleksi yang sama di detik yang sama bisa saling menimpa (jarang terjadi).
- Situs baru mulai dengan data KOSONG. Data contoh hanya tampil di "mode lokal".
- Ganti `GANTI-DOMAIN-ANDA` di public/index.html dan tambahkan public/og-image.png bila ingin pratinjau link.
