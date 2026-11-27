# Arsitektur modular GA Maju

## Backend (Netlify Functions, ES Module)
    functions/*.mjs   adapter tipis: cek method, auth, validasi, panggil service, bentuk respons
    lib/http.mjs      json(), fail(), readJson(), handle() (tangkap error jadi JSON)
    lib/auth.mjs      token HMAC dari ADMIN_PIN, requireAuth()
    lib/rate-limit    kunci login per IP
    lib/validate.mjs  nama koleksi, ID, baris, foto (satu-satunya tempat aturan input)
    lib/*-service     data / photo / presence: satu-satunya kode yang menyentuh storage
    lib/store.mjs     satu pintu ke Netlify Blobs (bisa diganti tiruan untuk test)
Aturan: function tidak boleh menyentuh storage langsung; service tidak tahu soal Request/Response.
Endpoint baru = 1 file di functions/ + 1 service di lib/ + test.

## Frontend (script klasik, berbagi global; urutan = nomor file)
| Modul | File | Isi |
|---|---|---|
| core | 01-loading, 19-first-render | bar loading, render pertama |
| model | 02-model | helper, definisi menu `M`, data contoh `D` |
| views | 03-render, 04-form | tabel, filter, router hash, modal form |
| ui | 05-toast-seed, 08-dropdown, 17-ux-a11y, 18-perf-images | toast, menu, aksesibilitas, lazy image |
| excel | 06-xlsx-images, 07-excel | ekspor/impor Excel |
| photos | 09-upload, 11-interact | unggah foto ke /api/photo, galeri |
| net | 10-net | login, `api()`, sinkron data, presence |
| features | 12-custom-menu, 13-extras, 15-tasks, 16-dashboard, 20-addon-v2, 21-patch-v3-ui, 22-patch-v4, 23-documents, 24-sheets | fitur tambahan |
| data | 14-quotes | data banner |
| (root) | main.js | `boot()`, harus terakhir |

CSS: 01-tokens (warna, ubah di sini) → 02-base → 03-neumorphism → 04..09 per fitur.

## Menambah fitur
1. Buat `js/features/NN-nama.js` dengan NN di antara file yang sudah ada (mis. 25) dan daftarkan di index.html
   SEBELUM `main.js`.
2. Gaya baru: tambah `css/NN-nama.css` lalu daftarkan di index.html.
3. Jangan menaruh `<script>`/`<style>` inline di index.html (dijaga oleh `tests/frontend.test.mjs`).

## Catatan jujur
File `20-addon-v2`, `21-patch-v3-ui`, `22-patch-v4` adalah patch bertumpuk yang menimpa fungsi lama; dipecah apa adanya agar
perilaku tidak berubah. `css/06` dan `css/08` isinya identik (duplikat bawaan); dibiarkan karena urutan cascade.
Langkah refaktor berikutnya: gabungkan patch ke modul aslinya satu per satu dengan bantuan test.
