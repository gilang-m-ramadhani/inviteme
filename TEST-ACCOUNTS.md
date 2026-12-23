# Akun Testing InviteMe

Panduan kredensial dan skenario pengujian untuk lingkungan **local development** dan **local production build (`next start`)**.

> **Catatan Keamanan:** Kredensial di bawah ini hanya untuk lingkungan pengujian lokal (seeding `MockDatabase`). Jangan pernah menggunakan kata sandi atau akun demo ini pada lingkungan production publik.

---

## 1. Daftar Akun Terdaftar (Seed Lokal)

Seluruh akun seed menggunakan kata sandi default: **`rahasia123`**

| Peran / Persona | Nama | Email | Password | Role | Kuota Gratis Terpakai | Kegunaan Uji |
| --- | --- | --- | --- | --- | --- | --- |
| **Super Admin** | Admin inviteme | `admin@inviteme.id` | `rahasia123` | `super_admin` | **Unlimited** (bebas semua template) | Akses `/admin`, verifikasi MFA admin, buat & terbitkan undangan gratis tanpa batas, manajemen user/order/refund/settings |
| **Calon Pengantin** | Rina Kartika | `rina.kartika@contoh.id` | `rahasia123` | `user` | `1 / 2` | Punya saldo koin (`+7`), undangan terbit (`/rina-adhi`) & draf (`/ngunduh-mantu-adhi-rina`) |
| **Penyelenggara Keluarga** | Budi Santoso | `budi.santoso@contoh.id` | `rahasia123` | `user` | `2 / 2` | Kuota gratis habis, menguji alur publish berbayar dengan koin |
| **Event Organizer** | Sari Rahmawati | `sari.eo@contoh.id` | `rahasia123` | `user` | `2 / 2` | Punya pesanan pending (`ORD-20261019-003`), menguji top-up koin & banyak undangan |
| **Akun Berisiko (Moderasi)** | warung-undangan99 | `percobaan.kuota99@contoh.id` | `rahasia123` | `user` | `2 / 2` | Email belum terverifikasi, memiliki *risk flags* untuk uji moderasi/suspend di admin |

---

## 2. Akses Panel Admin & Verifikasi Dua Langkah (MFA)

- **Super Admin (`admin@inviteme.id`)** dapat langsung masuk ke `/admin` dan seluruh endpoint `/api/admin/*` **tanpa perlu verifikasi 2FA/MFA**.
- **Sub-role admin lainnya** (`operations`, `finance`, `support`, `content_manager`) tetap memerlukan verifikasi MFA di server (`POST /api/admin/mfa/verify`):
  - **Kode MFA Lokal (Development / `ENABLE_LOCAL_ADMIN_MFA=true`):** `123456`
  - **Kode MFA Staging/Custom:** diatur melalui environment variable `ADMIN_MFA_CODE` (6 digit).
  - **Production (Supabase Auth):** menggunakan Supabase MFA (`aal2`) pada JWT sesi.

---

## 3. Uji Registrasi Akun Baru (Fresh User)

Untuk menguji alur pendaftaran dari nol (sesuai audit `C01` & `C03`):

1. Buka `/register` di profil browser baru (atau mode Incognito).
2. Isi nama lengkap, email baru (misal `tes.baru@contoh.id`), kata sandi minimal 8 karakter, dan centang persetujuan syarat & ketentuan.
3. Setelah mendaftar:
   - Akun baru otomatis mendapat **2 kuota undangan gratis** dan **0 koin**.
   - Sesi tersimpan pada cookie `HttpOnly` (`inviteme_session`).
   - Reload halaman tetap mempertahankan akun baru tersebut (tidak kembali ke akun Rina).

---

## 4. Tautan & Skenario Uji Cepat

| Skenario | URL / Endpoint | Ekspektasi |
| --- | --- | --- |
| Halaman Masuk | `/login` | Login email & password memvalidasi ke `/api/auth/login` |
| Halaman Daftar | `/register` | Checkbox syarat awalnya tidak tercentang; daftar membuat sesi server |
| Dashboard Pengguna | `/dashboard` | Tanpa login tidak boleh memuat data akun demo; setelah login menampilkan undangan milik akun aktif |
| Editor & Upload Foto | `/editor/[id]` | Upload foto sampul/galeri mengirim ke `/api/media/upload` dan menyajikan gambar lewat `/api/media/...` |
| Undangan Publik (Tamu) | `/rina-adhi?to=Bpk.+Hendra` | Dapat dibuka di Incognito tanpa login, sapaan tamu tampil, daftar RSVP individual tidak bocor |
| Panel Admin | `/admin` | Meminta verifikasi MFA 6 digit ke server sebelum membuka panel & API admin |
| Cron Ekspirasi | `POST /api/cron/expire-invitations` | Mengembalikan `503` jika `CRON_SECRET` kosong, `403` jika Bearer token salah |
| Simulasi Pembayaran | `POST /api/orders/[id]/simulate` | Mengembalikan `403` di build production kecuali `ENABLE_PAYMENT_SIMULATOR=true` |

---

## 5. Reset Data Pengujian Lokal

Data runtime lokal disimpan pada file `.inviteme-store.json` (diabaikan oleh Git) dan foto unggahan lokal disimpan pada `public/uploads/`.

Untuk mengembalikan seluruh akun dan undangan ke kondisi seed awal:

```powershell
Remove-Item .inviteme-store.json -ErrorAction SilentlyContinue
Remove-Item public\uploads -Recurse -Force -ErrorAction SilentlyContinue
```
