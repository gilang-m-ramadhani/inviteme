# PRD & Alur Bisnis: Platform Undangan Digital

Versi 1.0 · 19 Oktober 2026 · Stack: Next.js + Supabase · Status: Draft untuk review

## 1. Ringkasan Produk

Platform web self-service yang memungkinkan siapa saja membuat undangan digital sendiri dari template siap pakai, untuk berbagai jenis acara (pernikahan, ulang tahun, khitanan, aqiqah, wisuda, reuni, acara kantor, dan lainnya). Pengguna memiliki dashboard pribadi untuk mengelola semua undangan yang pernah dibuat.

Model bisnis: **freemium berbasis koin**. Setiap akun mendapat 2 undangan gratis dan akses 7 template gratis. Setelah itu, pengguna membeli **koin undangan** untuk membuat undangan baru dan membuka template premium.

**Nama kerja produk:** (inviteme)

## 2. Tujuan dan Metrik Keberhasilan

**Tujuan bisnis**

- Memvalidasi bahwa pengguna mau membayar untuk undangan digital dengan model koin.
- Membangun katalog template yang bisa terus ditambah tanpa mengubah sistem inti.
- Menekan biaya operasional per undangan agar margin sehat walau banyak pengguna gratis.

**Metrik utama (North Star: jumlah undangan yang dipublikasikan dan dibuka tamu)**

| Metrik | Target 3 bulan pertama |
| --- | --- |
| Aktivasi (daftar lalu publish minimal 1 undangan) | ≥ 35% |
| Konversi gratis ke berbayar (beli koin pertama) | ≥ 8% dari pengguna yang menghabiskan kuota gratis |
| Waktu dari daftar sampai publish undangan pertama | < 20 menit |
| LCP halaman undangan publik (4G) | < 2,5 detik |
| Tingkat gagal pembayaran yang tidak terselesaikan | < 2% |
| Refund atau komplain koin | < 1% transaksi |

Target di atas adalah asumsi awal dan perlu disesuaikan setelah ada data nyata.

## 3. Pengguna dan Persona

**Persona 1: Calon pengantin (Rina, 27)** Ingin undangan yang cantik, bisa dibagikan lewat WhatsApp, ada RSVP dan ucapan. Sensitif harga tapi mau bayar kalau hasilnya bagus. Biasanya hanya butuh 1 undangan, sehingga konversi terjadi lewat template premium.

**Persona 2: Penyelenggara acara kecil (Budi, 35)** Membuat undangan ulang tahun anak, aqiqah, arisan, atau acara kantor beberapa kali per tahun. Ini calon pembeli koin berulang.

**Persona 3: Event organizer atau freelancer (Sari, 30)** Membuat banyak undangan untuk klien. Kebutuhan: paket koin besar, dashboard rapi, dan kelak fitur reseller.

**Pengguna pasif: Tamu undangan.** Tidak perlu login. Membuka link, melihat undangan, mengisi RSVP dan ucapan.

**Peran sistem:** Pengguna (pemilik undangan), Tamu (publik), Admin (pengelola platform).

## 4. Ruang Lingkup

**Masuk MVP**

- Registrasi dan login (email + password, Google).
- Katalog template dengan filter kategori acara dan label gratis/premium.
- Editor undangan berbasis form dengan preview langsung.
- Publish undangan dengan link unik (slug).
- Dashboard daftar undangan dengan status dan statistik dasar.
- RSVP dan buku ucapan tamu.
- Sistem koin: beli, saldo, riwayat transaksi, pemakaian.
- Pembayaran lokal (QRIS, VA, e-wallet).
- Admin panel dasar: kelola template, paket koin, pengguna, transaksi.

**Setelah MVP**

- Link personal per tamu (misalnya `?to=Nama Tamu`) dan pembagian massal.
- Voucher, referral, dan promo.
- Custom domain, galeri video, amplop digital (e-gift), live streaming link.
- Paket langganan atau reseller untuk event organizer.
- Aplikasi mobile native (tidak direncanakan, web responsif cukup).

## 5. Alur Bisnis

### 5.1 Aturan dasar model koin

| Aturan | Keputusan yang direkomendasikan |
| --- | --- |
| Kuota gratis | 2 undangan per akun, seumur akun. Menghapus undangan **tidak** mengembalikan kuota. |
| Template gratis | 7 template, bisa dipakai tanpa batas selama masih ada kuota undangan. |
| Kapan kuota atau koin terpakai | Saat **publish**, bukan saat membuat draft. Pengguna bebas mengedit dan preview dulu, sehingga mereka sudah punya investasi usaha sebelum diminta membayar. |
| Biaya undangan baru (setelah kuota gratis habis) | 5 koin per undangan dengan template gratis (setara sekitar Rp 33.000 hingga Rp 50.000, tergantung paket koin yang dibeli). |
| Biaya template premium | Tambahan koin per undangan sesuai tingkat template (Premium = +5 koin dan Premium Plus = +10 koin, sehingga total 10 dan 15 koin per undangan). Lebih sederhana dibanding membuka template secara permanen, dan pendapatan sebanding dengan nilai yang dipakai. |
| Template premium pada kuota gratis | Tetap butuh koin. Pengguna boleh memakai kuota gratis untuk template gratis, atau membayar selisih koin premium. |
| Masa aktif undangan | Aktif sampai 30 hari setelah tanggal acara, lalu diarsipkan (data tetap tersimpan, link menampilkan halaman acara telah selesai). Perpanjangan opsional: 2 koin untuk tambahan 6 bulan. |
| Koin kedaluwarsa | Tidak kedaluwarsa (atau minimal 24 bulan). Lebih aman secara perlindungan konsumen dan meningkatkan kepercayaan. |
| Refund | Koin yang belum terpakai dapat direfund dalam 7 hari setelah pembelian. Koin yang sudah terpakai tidak dapat direfund, kecuali karena kesalahan sistem. |

**Keputusan:** biaya premium berupa tambahan koin per undangan (bukan pembukaan permanen per template). Besaran koin dan harga paket ada di bagian 5.2.

### 5.2 Paket koin (ilustrasi, perlu validasi riset kompetitor)

| Paket | Koin | Harga | Harga per koin | Cukup untuk |
| --- | --- | --- | --- | --- |
| Starter | 5 | Rp 50.000 | Rp 10.000 | 1 undangan dengan template gratis |
| Populer (disorot) | 12 | Rp 99.000 | Rp 8.250 | 1 undangan Premium (10 koin) ditambah 1 perpanjangan |
| Hemat | 25 | Rp 189.000 | Rp 7.560 | 1 undangan Premium Plus ditambah 2 undangan template gratis |
| Pro (EO atau freelancer) | 60 | Rp 399.000 | Rp 6.650 | 6 undangan Premium, atau 12 undangan template gratis |

Aturan harga: **1 koin = Rp 10.000** pada paket terkecil, dan semakin besar paket semakin murah per koin. Paket Populer disorot karena 12 koin pas untuk pembeli yang paling umum (calon pengantin dengan template Premium) dan masih menyisakan 2 koin untuk perpanjangan.

#### Harga koin per aksi

| Aksi | Koin | Setara harga (paket Starter / Populer / Pro) |
| --- | --- | --- |
| Publish undangan baru dengan template gratis (setelah 2 undangan gratis habis) | 5 | Rp 50.000 / Rp 41.250 / Rp 33.250 |
| Template Premium (tambahan di atas biaya undangan) | +5 (total 10) | Rp 100.000 / Rp 82.500 / Rp 66.500 |
| Template Premium Plus (animasi dan fitur lengkap, tambahan) | +10 (total 15) | Rp 150.000 / Rp 123.750 / Rp 99.750 |
| Perpanjang masa aktif 6 bulan | 2 | Rp 20.000 / Rp 16.500 / Rp 13.300 |

#### Dasar penetapan harga

- **Posisi di pasar:** harga undangan digital berbasis website di Indonesia umumnya berkisar sekitar Rp 50.000 hingga Rp 400.000 per undangan, dan paket premium di platform self-service banyak yang berada di rentang Rp 49.000 hingga Rp 200.000. Undangan template gratis seharga Rp 50.000 berada di batas bawah pasar, Premium (Rp 82.500 hingga Rp 100.000) di tengah, dan Premium Plus (Rp 124.000 hingga Rp 150.000) di kelas fitur lengkap.
- **Biaya payment gateway:** tarif publik yang umum adalah QRIS sekitar 0,7% dan virtual account sekitar Rp 4.000 per transaksi (di luar PPN, dan bisa berbeda menurut kontrak Anda). Pada paket Rp 50.000 biaya VA setara sekitar 8%, sedangkan pada paket Rp 399.000 hanya sekitar 1%. Karena itu tidak ada paket di bawah Rp 50.000, dan paket kecil sebaiknya diarahkan ke QRIS.
- **Kenapa 5 koin untuk undangan biasa:** pengguna sudah merasakan produk lewat 2 undangan gratis, jadi harga untuk undangan berikutnya boleh mengikuti harga pasar, bukan lebih murah dari kompetitor.
- **Perlu diuji:** semua angka ini adalah titik awal. Tinjau ulang setelah 2 hingga 3 bulan berdasarkan konversi, paket yang paling laku, dan komplain harga. Biaya pajak (PPN, PPh) tidak dihitung di sini, sebaiknya dikonsultasikan dengan akuntan.

### 5.3 Alur pengguna: dari daftar sampai undangan terbit

1. Pengguna membuka landing page, melihat contoh template, dan klik **Buat Undangan Gratis**.
2. Daftar atau login (Google atau email). Verifikasi email untuk mencegah penyalahgunaan kuota gratis.
3. Masuk dashboard. Sistem menampilkan kuota: *Sisa 2 undangan gratis*.
4. Klik **Buat Undangan Baru**, lalu pilih kategori acara dan template. Template premium tampil dengan label dan harga koin.
5. Isi data di editor (nama, tanggal, lokasi, foto, musik, susunan acara, dll.). Preview langsung di samping form. Draft tersimpan otomatis.
6. Klik **Publish**. Sistem menampilkan ringkasan biaya:
   - Menggunakan kuota gratis, atau
   - Menggunakan X koin (saldo saat ini, saldo setelahnya).
7. Jika kuota atau koin cukup, undangan terbit dan pengguna mendapat link serta tombol bagikan ke WhatsApp. Jika tidak cukup, pengguna diarahkan ke halaman **Beli Koin**, lalu kembali ke editor tanpa kehilangan draft.
8. Pengguna memantau jumlah kunjungan, RSVP, dan ucapan dari dashboard.

### 5.4 Alur pembelian koin

1. Pengguna memilih paket koin.
2. Sistem membuat **order** berstatus `pending` di database dan meminta token pembayaran ke payment gateway (Midtrans atau Xendit).
3. Pengguna membayar (QRIS, VA, e-wallet).
4. Payment gateway mengirim **webhook** ke server.
5. Server memverifikasi tanda tangan webhook, memeriksa order belum pernah diproses (idempotency), lalu mengubah status order menjadi `paid`.
6. Dalam satu transaksi database, server menambah baris **kredit** di ledger koin.
7. Pengguna melihat saldo bertambah dan menerima email bukti pembayaran.
8. Jika pembayaran kedaluwarsa atau gagal, order menjadi `expired` atau `failed` dan tidak ada koin masuk.

**Prinsip penting:** koin hanya bertambah dari webhook yang tervalidasi, bukan dari redirect halaman sukses di browser.

### 5.5 Funnel konversi gratis ke berbayar

| Tahap | Tindakan produk |
| --- | --- |
| Daftar | Tanpa kartu kredit, langsung bisa mencoba. |
| Membuat draft | Semua template boleh dicoba di editor, termasuk premium (preview dengan watermark kecil). |
| Publish pertama | Kuota gratis terpakai, link bisa dibagikan. Momen ini adalah *aha moment*. |
| Undangan kedua | Kuota gratis habis. Tampilkan sisa kuota dan pengingat lembut. |
| Mencoba template premium | Tampilkan harga koin dan bonus paket. Ini pemicu konversi terkuat untuk calon pengantin. |
| Kuota habis | Tawarkan paket koin dengan paket **Populer** disorot. |
| Pasca pembelian | Email bonus atau promo untuk pembelian ulang (misalnya voucher saat saldo koin tinggal 1). |

Taktik tambahan setelah MVP: promo musiman (musim pernikahan), kode referral (undang teman, dapat 1 koin), dan bonus koin pada pembelian pertama.

### 5.6 Ekonomi per undangan (yang perlu dihitung sebelum menetapkan harga)

Biaya yang melekat pada satu undangan:

- Biaya payment gateway (persentase atau biaya tetap per transaksi, cek tarif terbaru).
- Storage dan bandwidth untuk foto, musik, dan video.
- Biaya database dan hosting yang terbagi per pengguna aktif.
- Biaya email dan notifikasi.
- Biaya dukungan pelanggan (pengguna awam sering butuh bantuan).

Mengingat 1 undangan bisa dibuka ratusan tamu dengan banyak foto, **biaya media adalah variabel terbesar**. Batasi ukuran unggahan, kompres otomatis ke WebP, dan batasi jumlah foto serta ukuran musik per undangan.

### 5.7 Siklus hidup undangan

`Draft` → `Published` (memakai kuota atau koin) → `Ended` (lewat masa aktif, dapat diperpanjang) → `Archived` (disembunyikan dari tamu, data tetap ada). Jalur lain: `Suspended` oleh admin bila melanggar kebijakan konten.

## 6. Fitur dan User Story

Prioritas: **P0** wajib di MVP, **P1** segera setelah MVP, **P2** nanti.

### 6.1 Akun dan Dashboard

| ID | User story | Prioritas |
| --- | --- | --- |
| A1 | Sebagai pengguna, saya bisa daftar dan login dengan email atau Google. | P0 |
| A2 | Sebagai pengguna, saya melihat semua undangan saya beserta status, tanggal acara, dan jumlah RSVP. | P0 |
| A3 | Sebagai pengguna, saya melihat sisa kuota gratis dan saldo koin di dashboard. | P0 |
| A4 | Sebagai pengguna, saya bisa menduplikasi undangan lama sebagai draft baru. | P1 |
| A5 | Sebagai pengguna, saya bisa mengelola profil dan menghapus akun. | P1 |

### 6.2 Template dan Editor

| ID | User story | Prioritas |
| --- | --- | --- |
| T1 | Sebagai pengguna, saya bisa menelusuri template berdasarkan kategori acara dan melihat demo langsung. | P0 |
| T2 | Sebagai pengguna, saya bisa mengisi data undangan lewat form dan melihat preview langsung. | P0 |
| T3 | Sebagai pengguna, saya bisa mengunggah foto dan memilih musik dari pustaka. | P0 |
| T4 | Sebagai pengguna, saya bisa mengatur slug link undangan, dan sistem memastikan unik. | P0 |
| T5 | Sebagai pengguna, saya bisa mengganti template setelah mengisi data, selama field-nya kompatibel. | P1 |
| T6 | Sebagai pengguna, saya bisa menyalakan atau mematikan bagian tertentu (galeri, RSVP, amplop digital). | P1 |
| T7 | Sebagai admin, saya bisa menambah template baru hanya dengan menambah komponen dan konfigurasinya. | P0 |

### 6.3 Publik: Halaman Undangan

| ID | User story | Prioritas |
| --- | --- | --- |
| P1 | Sebagai tamu, saya membuka link dan undangan tampil cepat di HP. | P0 |
| P2 | Sebagai tamu, saya bisa konfirmasi kehadiran (RSVP) dan jumlah orang. | P0 |
| P3 | Sebagai tamu, saya bisa menulis ucapan dan membaca ucapan tamu lain. | P0 |
| P4 | Sebagai tamu, saya bisa menyimpan acara ke kalender dan membuka lokasi di peta. | P1 |
| P5 | Sebagai pemilik, saat link dibagikan ke WhatsApp muncul gambar dan judul yang menarik (Open Graph). | P0 |
| P6 | Sebagai pemilik, saya bisa membuat link personal per tamu (`?to=`). | P1 |

### 6.4 Koin dan Pembayaran

| ID | User story | Prioritas |
| --- | --- | --- |
| C1 | Sebagai pengguna, saya bisa membeli koin dengan QRIS, VA, atau e-wallet. | P0 |
| C2 | Sebagai pengguna, saya melihat riwayat pembelian dan pemakaian koin. | P0 |
| C3 | Sebagai pengguna, saya mendapat bukti pembayaran lewat email. | P0 |
| C4 | Sebagai pengguna, saya bisa memakai kode voucher saat membeli. | P1 |
| C5 | Sebagai admin, saya bisa menambah atau mengurangi koin pengguna secara manual (dengan alasan tercatat). | P0 |
| C6 | Sebagai admin, saya bisa memproses refund. | P1 |

### 6.5 Admin Panel

| ID | User story | Prioritas |
| --- | --- | --- |
| M1 | Mengelola template: tambah, publikasi, tandai gratis atau premium, atur harga koin. | P0 |
| M2 | Mengelola paket koin dan harga. | P0 |
| M3 | Melihat daftar pengguna, undangan, dan transaksi. | P0 |
| M4 | Menangguhkan undangan yang melanggar kebijakan. | P0 |
| M5 | Dashboard pendapatan, pengguna baru, dan konversi. | P1 |

## 7. Arsitektur Teknis (Opsi A)

### 7.1 Komponen

| Lapisan | Teknologi | Catatan |
| --- | --- | --- |
| Frontend dan backend | Next.js (App Router), TypeScript, Tailwind CSS | Satu project, Server Actions dan Route Handlers untuk API. |
| Database | Supabase PostgreSQL | Row Level Security aktif di semua tabel pengguna. |
| Autentikasi | Supabase Auth | Email dan Google. |
| Storage media | Supabase Storage, atau Cloudflare R2 bila biaya bandwidth naik | Kompres otomatis ke WebP. |
| Hosting | Vercel | Halaman undangan memakai ISR/cache. |
| Pembayaran | Midtrans atau Xendit | Webhook diverifikasi di server. |
| Email | Resend | Verifikasi, bukti bayar, pengingat. |
| Monitoring | Sentry, PostHog | Error dan funnel konversi. |

### 7.2 Struktur rute

| Rute | Fungsi |
| --- | --- |
| `/` | Landing page dan katalog template |
| `/[slug]` | Halaman undangan publik |
| `/login`, `/register` | Autentikasi |
| `/dashboard` | Daftar undangan, kuota, saldo |
| `/dashboard/new` | Pilih template |
| `/editor/[id]` | Editor dan preview |
| `/dashboard/coins` | Beli koin dan riwayat |
| `/admin/*` | Panel admin (dibatasi role) |
| `/api/webhooks/payment` | Penerima webhook pembayaran |

### 7.3 Sistem template

Setiap template terdiri dari dua bagian:

1. **Komponen React** yang merender tampilan dan membaca data.
2. **Skema konfigurasi (JSON)** yang mendefinisikan field apa saja yang bisa diedit (teks, tanggal, foto, musik, bagian opsional), nilai default, dan kategori acara yang cocok.

Data undangan disimpan sebagai JSON di database, terpisah dari tampilan. Dengan begitu satu template bisa dipakai banyak undangan, dan menambah template baru tidak mengubah sistem inti. Daftar template terdaftar di tabel `templates` dengan kolom `component_key` yang memetakan ke komponen.

### 7.4 Performa halaman undangan

- Render statis atau ISR dengan revalidasi saat pemilik menyimpan perubahan.
- Gambar dioptimalkan dan dimuat bertahap (lazy loading); musik dimuat setelah interaksi pertama.
- Open Graph image dibuat otomatis per undangan.
- RSVP dan ucapan memakai endpoint ringan dengan pembatasan laju (rate limiting) untuk mencegah spam.

### 7.5 Keamanan dan integritas koin

- Pengecekan kuota gratis dan saldo koin **selalu di server**, tidak hanya di UI.
- Pengurangan koin dilakukan lewat **fungsi database (RPC) atomik** dengan penguncian baris, untuk mencegah pemakaian ganda bila dua permintaan datang bersamaan.
- Webhook pembayaran: verifikasi tanda tangan, cek idempotensi dengan `order_id`, catat semua event mentah.
- Row Level Security: pengguna hanya bisa membaca dan mengubah data miliknya.
- Unggahan: validasi tipe dan ukuran file, serta pemindaian dasar.

## 8. Skema Database (Garis Besar)

| Tabel | Kolom penting |
| --- | --- |
| `profiles` | id (= auth user id), nama, email, role, free\_quota\_used, created\_at |
| `categories` | id, nama (wedding, birthday, dll.), slug |
| `templates` | id, nama, category\_ids, component\_key, tier (free, premium\_1, premium\_2), coin\_cost, config\_schema (JSON), preview\_image, is\_active |
| `invitations` | id, user\_id, template\_id, slug (unik), title, event\_date, data (JSON), status (draft, published, ended, archived, suspended), published\_at, expires\_at, paid\_with (free\_quota atau coin) |
| `invitation_assets` | id, invitation\_id, tipe (foto, musik), url, ukuran |
| `guests` | id, invitation\_id, nama, kode\_unik (opsional, P1) |
| `rsvps` | id, invitation\_id, nama, status hadir, jumlah orang, created\_at |
| `wishes` | id, invitation\_id, nama, pesan, is\_visible |
| `coin_packages` | id, nama, jumlah\_koin, harga, is\_active |
| `orders` | id, user\_id, package\_id, jumlah, status (pending, paid, failed, expired, refunded), gateway\_ref |
| `payment_events` | id, order\_id, payload mentah, signature\_valid, processed\_at |
| `coin_ledger` | id, user\_id, tipe (purchase, spend, refund, admin\_adjust, bonus), jumlah (+/−), order\_id atau invitation\_id, catatan, created\_at |
| `vouchers` | id, kode, tipe, nilai, kuota, masa berlaku (P1) |
| `audit_logs` | id, actor\_id, aksi, target, created\_at |

**Saldo koin = jumlah seluruh baris `coin_ledger` milik pengguna.** Bisa dibuat sebagai view atau kolom cache yang diperbarui bersamaan dalam transaksi yang sama. Ledger tidak boleh diubah atau dihapus, koreksi dilakukan dengan baris baru.

## 9. Aturan Bisnis dan Kasus Khusus

| Situasi | Perilaku |
| --- | --- |
| Pengguna menghapus undangan yang sudah publish | Kuota gratis atau koin tidak dikembalikan. Peringatan ditampilkan sebelum menghapus. |
| Pembayaran berhasil tapi webhook terlambat | Order tetap `pending` sampai webhook masuk. Admin bisa memeriksa ulang status lewat API gateway. |
| Webhook dikirim dua kali | Diabaikan berkat idempotensi order. |
| Dua publish bersamaan dengan saldo 1 koin | Satu berhasil, satu ditolak oleh pengecekan atomik. |
| Slug sudah dipakai | Sistem menyarankan alternatif. Slug tidak bisa diubah setelah publish (atau hanya sekali, dengan konsekuensi link lama mati). |
| Template premium dipakai pada draft lalu pengguna tidak jadi membayar | Draft tetap tersimpan, tidak bisa publish. |
| Konten melanggar (SARA, pornografi, penipuan) | Admin menangguhkan, pengguna diberi notifikasi. Koin tidak direfund. |
| Pengguna membuat banyak akun demi kuota gratis | Wajib verifikasi email, batasi per perangkat dan IP, pantau pola mencurigakan. |
| Undangan melewati masa aktif | Otomatis menjadi `ended` oleh job terjadwal. Pemilik diberi pengingat sebelum berakhir dan opsi perpanjang. |

## 10. Kebutuhan Non-Fungsional

- **Performa:** LCP halaman undangan di bawah 2,5 detik pada jaringan 4G; halaman tetap berfungsi saat lonjakan trafik ribuan tamu dalam waktu singkat.
- **Ketersediaan:** target 99,5% untuk halaman publik; webhook pembayaran harus tahan gagal dan dapat dicoba ulang.
- **Responsif:** mobile-first, karena mayoritas tamu membuka dari HP lewat WhatsApp.
- **Keamanan:** HTTPS, RLS, rate limiting, validasi input, penyimpanan kunci rahasia di environment variable.
- **Privasi:** patuhi UU Pelindungan Data Pribadi untuk data tamu (nama, RSVP); sediakan kebijakan privasi, syarat layanan, dan mekanisme hapus data.
- **Aksesibilitas dan bahasa:** antarmuka Bahasa Indonesia sejak awal, struktur siap multi-bahasa.
- **Observabilitas:** pelacakan error, log pembayaran, dan funnel analitik dari daftar sampai beli koin.

## 11. Roadmap Rilis

| Fase | Perkiraan waktu | Isi |
| --- | --- | --- |
| **Fase 0: Persiapan** | 1 hingga 2 minggu | Riset kompetitor dan harga, finalisasi keputusan bisnis, desain UI/UX, setup project, Supabase, dan akun payment gateway (proses verifikasi merchant bisa memakan waktu, mulai lebih awal). |
| **Fase 1: MVP** | 6 hingga 8 minggu | Auth, dashboard, 7 template gratis + 3 template premium, editor, publish, halaman publik, RSVP dan ucapan, sistem koin dan pembayaran, admin dasar. |
| **Fase 2: Pertumbuhan** | 4 hingga 6 minggu | Link personal tamu, voucher dan referral, tambahan template, duplikasi undangan, dashboard analitik, pengingat email. |
| **Fase 3: Ekspansi** | Setelah ada traksi | Custom domain, amplop digital, paket reseller atau langganan, integrasi WhatsApp API, editor lanjutan. |

Estimasi waktu mengasumsikan 1 hingga 2 developer dan 1 desainer; produksi desain template sering menjadi hambatan terbesar.

## 12. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Penyalahgunaan kuota gratis dengan banyak akun | Biaya naik, pendapatan turun | Verifikasi email, pembatasan perangkat/IP, kuota dihitung saat publish. |
| Hak cipta musik | Tuntutan hukum atau penghapusan konten | Sediakan pustaka musik berlisensi atau bebas royalti; unggahan musik pengguna disertai disclaimer tanggung jawab. |
| Bug pada koin dan pembayaran | Kerugian finansial, kepercayaan hilang | Ledger tak berubah, RPC atomik, idempotensi webhook, tes otomatis untuk alur koin. |
| Lonjakan trafik saat undangan disebar | Halaman lambat atau down | ISR dan CDN, kompresi gambar, pembatasan RSVP. |
| Biaya storage dan bandwidth membengkak | Margin tergerus | Batas ukuran file, WebP, pindah ke Cloudflare R2 bila perlu. |
| Konten melanggar hukum atau norma | Risiko reputasi dan hukum | Syarat layanan, fitur laporkan, suspend oleh admin. |
| Kualitas template kurang menarik | Konversi rendah | Mulai dari desain berkualitas, uji dengan calon pengguna, tambah template berdasarkan data pemakaian. |
| Ketergantungan pada Supabase dan Vercel | Biaya atau batasan di masa depan | Logika koin dan pembayaran ditulis rapi dan terpisah agar mudah dipindah ke backend sendiri (Opsi B). |

## 13. Kriteria Penerimaan MVP

- Pengguna baru dapat mendaftar, membuat, dan mempublikasikan 2 undangan dengan template gratis tanpa membayar.
- Percobaan publish undangan ketiga ditolak server dan mengarahkan ke pembelian koin.
- Pembelian koin lewat minimal QRIS dan satu metode VA berhasil dan saldo bertambah hanya setelah webhook valid.
- Publish dengan template premium mengurangi koin sesuai harga template, tepat satu kali.
- Riwayat koin menampilkan setiap pembelian dan pemakaian dan totalnya sama dengan saldo.
- Link undangan publik tampil benar di HP, punya preview WhatsApp, dan RSVP tersimpan.
- Admin dapat menambah template baru, mengubah harga paket, dan menangguhkan undangan.

## 14. Pertanyaan Terbuka (Perlu Keputusan Anda)

1. **Sudah diputuskan:** biaya premium berupa tambahan koin per undangan. Harga dan paket koin ada di bagian 5.2 (1 koin = Rp 10.000, undangan baru 5 koin, Premium +5, Premium Plus +10). Tinggal divalidasi lewat uji pasar.
2. **Masa aktif undangan:** 30 hari setelah acara sebagai standar, perpanjangan 6 bulan seharga 2 koin. Apakah ingin lebih lama sebagai nilai jual?
3. **Payment gateway:** Midtrans atau Xendit? Tarif publik QRIS sekitar 0,7% dan VA sekitar Rp 4.000, tetapi cek penawaran dan proses verifikasi merchant masing-masing.
4. **Jenis acara prioritas:** dari 7 template gratis, berapa untuk wedding dan berapa untuk acara lain? Rekomendasi: 3 wedding, 4 acara lain (ulang tahun, aqiqah atau khitanan, wisuda atau formal).
5. **Musik:** pustaka bebas royalti, atau izinkan unggah sendiri dengan disclaimer?
6. **Nama brand dan domain:** dibutuhkan untuk format link undangan dan identitas visual.

## 15. Langkah Selanjutnya

1. Putuskan pertanyaan terbuka di bagian 14.
2. Daftar akun merchant payment gateway (mulai verifikasi lebih awal).
3. Buat desain UI/UX: landing page, katalog, editor, dashboard, dan 3 sampai 4 template pertama.
4. Siapkan project Next.js dan Supabase, lalu bangun modul pertama: auth, skema database, dan ledger koin.
5. Bangun template engine dan 1 template gratis sebagai uji coba end to end sebelum membuat sisanya.

## 16. Dashboard Admin (Spesifikasi Lengkap)

Bagian ini memperluas poin 6.5 (Admin Panel). Dashboard admin adalah alat operasional harian Anda: memantau bisnis, mengelola template dan koin, menangani pembayaran, dan menjaga konten tetap aman. Dibangun dalam project Next.js yang sama di rute `/admin/*`, dengan akses dibatasi role.

### 16.1 Tujuan

- Memberi satu tempat untuk memantau kesehatan bisnis (pengguna, pendapatan, konversi).
- Memungkinkan tim non-teknis mengelola template, paket koin, dan voucher tanpa mengubah kode.
- Memberi alat untuk menangani masalah pembayaran, refund, dan koin pengguna dengan jejak audit yang jelas.
- Memberi alat moderasi untuk menindak undangan yang melanggar kebijakan.

### 16.2 Peran dan Hak Akses

| Peran | Akses |
| --- | --- |
| **Super Admin** | Semua modul, termasuk pengaturan sistem, manajemen admin lain, dan penyesuaian koin. Disarankan hanya 1 hingga 2 orang. |
| **Admin Operasional** | Pengguna, undangan, moderasi, template, voucher. Tidak bisa mengubah pengaturan sistem atau harga. |
| **Finance** | Pesanan, pembayaran, refund, laporan pendapatan. Hanya baca untuk modul lain. |
| **Customer Support** | Cari pengguna dan undangan, lihat riwayat koin dan pesanan, ajukan penyesuaian koin (perlu persetujuan). Tidak bisa menghapus data. |
| **Content Manager** | Template dan kategori saja. |

Aturan umum: prinsip hak akses minimum, setiap aksi sensitif dicatat di audit log, dan aksi berisiko tinggi (penyesuaian koin besar, refund, suspend massal) memakai konfirmasi dan alasan wajib.

**Untuk peluncuran:** hanya ada satu akun Super Admin (Anda). Peran lain sudah disiapkan di sistem tetapi belum dipakai. Bot pengelola di masa depan diberi peran terpisah dengan hak terbatas, dan tidak boleh menyetujui penyesuaian koin di atas 5 koin.

### 16.3 Struktur Menu

1. Ringkasan (Overview)
2. Pengguna
3. Undangan
4. Moderasi (laporan konten)
5. Template dan Kategori
6. Koin dan Paket
7. Pesanan dan Pembayaran
8. Refund
9. Voucher dan Promo
10. Laporan dan Analitik
11. Pengaturan Sistem
12. Audit Log
13. Manajemen Admin

### 16.4 Spesifikasi per Modul

#### 1. Ringkasan (Overview)

Halaman awal dengan filter periode (hari ini, 7 hari, 30 hari, kustom).

| Komponen | Isi |
| --- | --- |
| Kartu KPI | Pengguna baru, undangan dipublikasikan, pendapatan, koin terjual, koin terpakai, saldo koin beredar |
| Funnel konversi | Daftar, membuat draft, publish pertama, kuota gratis habis, beli koin pertama |
| Grafik tren | Pendapatan harian, pendaftaran harian, undangan terbit harian |
| Template terpopuler | 10 template paling sering dipakai, dengan tanda gratis atau premium |
| Perlu perhatian | Pesanan pending lebih dari 1 jam, laporan konten belum ditinjau, webhook gagal, lonjakan unggahan mencurigakan |

#### 2. Pengguna

| Fitur | Detail |
| --- | --- |
| Daftar pengguna | Pencarian (nama, email), filter (status, tanggal daftar, punya saldo koin, pernah membeli), urut, ekspor CSV |
| Detail pengguna | Profil, status verifikasi email, sisa kuota gratis, saldo koin, daftar undangan, riwayat pesanan, riwayat ledger koin, log aktivitas |
| Aksi | Suspend atau aktifkan akun, kirim ulang verifikasi email, setel ulang kuota gratis (Super Admin, dengan alasan), sesuaikan koin manual, hapus akun (permintaan hapus data) |
| Penanda risiko | Banyak akun dari perangkat atau IP yang sama, banyak undangan dihapus setelah publish, banyak laporan konten |

Catatan: tidak ada fitur masuk sebagai pengguna (impersonate). Untuk dukungan, admin cukup melihat data pengguna secara read-only.

#### 3. Undangan

| Fitur | Detail |
| --- | --- |
| Daftar undangan | Filter status (draft, published, ended, archived, suspended), kategori, template, tanggal acara, dipakai dengan kuota gratis atau koin. Pencarian slug atau judul. |
| Detail undangan | Pratinjau, data JSON, aset (foto, musik), pemilik, statistik kunjungan, jumlah RSVP dan ucapan |
| Aksi | Buka halaman publik, suspend atau aktifkan, perpanjang masa aktif, ubah slug (jika ada permintaan), hapus ucapan atau RSVP spam, arsipkan |

#### 4. Moderasi

Antrean laporan konten yang masuk dari tombol **Laporkan** di halaman undangan atau dari sistem (kata kunci terlarang, unggahan mencurigakan).

| Fitur | Detail |
| --- | --- |
| Antrean laporan | Status: baru, ditinjau, ditindak, ditolak. Urut berdasarkan umur dan jumlah laporan. |
| Tinjau | Tampilkan undangan, alasan pelaporan, riwayat pelanggaran pemilik |
| Tindakan | Abaikan, hapus konten tertentu, suspend undangan, suspend akun. Kirim notifikasi ke pemilik dengan templat alasan. |
| Kebijakan | Syarat layanan menyebut konten SARA, pornografi, penipuan, dan pelanggaran hak cipta dilarang, dan koin tidak dikembalikan jika ditangguhkan karena melanggar. |

#### 5. Template dan Kategori

| Fitur | Detail |
| --- | --- |
| Daftar template | Nama, kategori, tingkat (gratis, premium 1, premium 2), harga koin, status aktif, jumlah pemakaian |
| Tambah atau ubah template | Nama, deskripsi, kategori, tingkat, harga koin, gambar pratinjau, tautan demo, `component_key` (dipilih dari daftar komponen yang sudah ada di kode), skema konfigurasi, status |
| Atur gratis atau premium | Mengubah tingkat template tanpa deploy. Batas **7 template gratis** ditampilkan sebagai peringatan bila dilampaui. |
| Nonaktifkan template | Template yang sudah dipakai undangan tetap tampil di undangan yang ada, hanya hilang dari katalog baru. |
| Urutan dan unggulan | Atur urutan tampil di katalog dan tandai Terlaris atau Baru. |
| Kategori | Tambah, ubah, urutkan kategori acara (wedding, ulang tahun, aqiqah, wisuda, dan lainnya). |

Catatan teknis: komponen template tetap ditulis di kode. Admin hanya mendaftarkan dan mengatur template, bukan mendesainnya. Admin tidak bisa mendaftarkan `component_key` yang belum ada di kode.

#### 6. Koin dan Paket

| Fitur | Detail |
| --- | --- |
| Paket koin | Tambah, ubah, aktif atau nonaktifkan paket (nama, jumlah koin, harga, label Populer atau Hemat, urutan). Riwayat perubahan harga tercatat. |
| Aturan koin | Biaya koin per undangan baru, harga koin per tingkat template premium. Disimpan di pengaturan, bukan hardcode. |
| Ledger koin | Tabel seluruh transaksi koin dengan filter pengguna, jenis (purchase, spend, refund, admin\_adjust, bonus), dan tanggal. Hanya baca, tidak bisa diubah atau dihapus. |
| Penyesuaian manual | Tambah atau kurangi koin pengguna dengan alasan wajib. Batas 5 koin per aksi tanpa persetujuan. Di atas 5 koin perlu persetujuan Super Admin; selama Anda satu-satunya admin, persetujuan berupa konfirmasi ulang (kode 2FA dan alasan wajib) sebelum koin berubah. Tercatat sebagai baris ledger baru jenis `admin_adjust`. |
| Rekonsiliasi | Laporan pembanding total pembelian di ledger dengan total pesanan berstatus paid. Selisih ditandai. |

#### 7. Pesanan dan Pembayaran

| Fitur | Detail |
| --- | --- |
| Daftar pesanan | Filter status (pending, paid, failed, expired, refunded), metode bayar, tanggal, paket. Pencarian nomor pesanan atau email. |
| Detail pesanan | Pengguna, paket, jumlah, metode, referensi gateway, riwayat status, event webhook mentah, apakah koin sudah masuk ledger |
| Aksi | Periksa ulang status ke payment gateway (sinkron manual), proses ulang kredit koin untuk pesanan paid yang koinnya belum masuk (idempoten), kirim ulang bukti pembayaran, ajukan refund |
| Monitor webhook | Daftar event webhook beserta hasil verifikasi tanda tangan dan status pemrosesan. Peringatan untuk event yang gagal diproses. |

#### 8. Refund

| Fitur | Detail |
| --- | --- |
| Alur | Pengajuan (oleh Support atau Finance), tinjau, setujui (Finance atau Super Admin), proses di gateway, koin dikurangi dari saldo lewat ledger jenis `refund`, notifikasi email ke pengguna |
| Aturan | Hanya pesanan paid dalam 7 hari dan koinnya belum terpakai. Pengecualian untuk kesalahan sistem dengan alasan khusus. |
| Data | Alasan, nominal, status, pemroses, waktu |

#### 9. Voucher dan Promo (P1)

| Fitur | Detail |
| --- | --- |
| Voucher | Kode, tipe (diskon persen, diskon nominal, bonus koin), nilai, kuota total, batas per pengguna, masa berlaku, paket yang berlaku, status |
| Pemakaian | Daftar pengguna yang memakai voucher, total diskon, total pendapatan terkait |
| Promo musiman | Bonus koin otomatis pada rentang tanggal tertentu (misalnya musim pernikahan) |
| Referral | Pengaturan hadiah koin untuk pengajak dan yang diajak, serta pemantauan penyalahgunaan |

#### 10. Laporan dan Analitik

| Laporan | Isi |
| --- | --- |
| Pendapatan | Per hari, minggu, bulan; per paket; per metode pembayaran; bersih setelah biaya gateway (jika diisi) |
| Pengguna | Pendaftaran, aktivasi, retensi, pengguna berbayar, pembelian ulang |
| Konversi | Funnel dari daftar sampai beli koin, waktu rata-rata ke publish pertama |
| Produk | Template terpopuler per kategori, rasio gratis dan premium, pemakaian koin per jenis |
| Operasional | Rata-rata ukuran media per undangan, total storage, undangan aktif, undangan akan berakhir |
| Ekspor | CSV untuk semua laporan |

#### 11. Pengaturan Sistem (Super Admin)

| Pengaturan | Contoh |
| --- | --- |
| Kuota dan harga | Jumlah undangan gratis per akun (default 2), biaya koin per undangan (default 5), tambahan koin template Premium (default 5) dan Premium Plus (default 10), ambang persetujuan penyesuaian koin (default 5) |
| Masa aktif | Jumlah hari aktif setelah tanggal acara (default 30), biaya perpanjangan |
| Batas unggahan | Ukuran foto maksimum, jumlah foto per undangan, ukuran musik, jenis file yang diizinkan |
| Pustaka musik | Tambah atau hapus lagu bebas royalti yang tersedia di editor |
| Email | Templat email (verifikasi, bukti bayar, pengingat masa aktif, notifikasi suspend) |
| Mode pemeliharaan | Menonaktifkan pembuatan undangan dan pembelian sementara tanpa mematikan halaman undangan publik |
| Teks hukum | Syarat layanan dan kebijakan privasi (versi dan tanggal berlaku) |

Semua pengaturan disimpan di tabel `app_settings` sehingga perubahan tidak butuh deploy ulang, dan setiap perubahan tercatat di audit log.

#### 12. Audit Log

Catatan tidak bisa diubah untuk setiap aksi admin: siapa, apa, target, nilai sebelum dan sesudah, alasan, waktu, dan alamat IP. Dapat difilter berdasarkan admin, jenis aksi, dan target, serta diekspor.

#### 13. Manajemen Admin (Super Admin)

Undang admin baru lewat email, tetapkan peran, nonaktifkan admin, lihat aktivitas terakhir, dan wajibkan autentikasi dua langkah (2FA).

### 16.5 Keamanan Dashboard Admin

- Rute `/admin/*` dilindungi middleware yang memeriksa role di server, bukan hanya di tampilan.
- Admin menggunakan akun terpisah dari akun pengguna biasa, dengan **2FA wajib** (TOTP).
- Operasi admin berjalan di server memakai kunci service role Supabase yang tidak pernah dikirim ke browser.
- Setiap aksi sensitif memerlukan alasan, dan hasilnya tercatat di audit log.
- Sesi admin berumur lebih pendek, dengan logout otomatis saat tidak aktif.
- Opsional: batasi akses admin ke daftar IP tertentu.
- Ekspor data pengguna hanya untuk peran yang berwenang dan tercatat di audit log (pertimbangan UU PDP).

### 16.6 Tambahan Skema Database untuk Admin

| Tabel | Kolom penting |
| --- | --- |
| `admin_users` | user\_id, role, is\_active, two\_factor\_enabled, last\_login\_at |
| `app_settings` | key, value (JSON), updated\_by, updated\_at |
| `content_reports` | id, invitation\_id, reporter (opsional), alasan, status (baru, ditinjau, ditindak, ditolak), handled\_by, handled\_at, catatan |
| `refunds` | id, order\_id, jumlah, alasan, status, requested\_by, approved\_by, processed\_at |
| `coin_adjustments` | id, user\_id, jumlah, alasan, requested\_by, approved\_by, ledger\_id |
| `audit_logs` | (sudah ada) ditambah kolom sebelum, sesudah, alasan, ip |

### 16.7 Prioritas Rilis Dashboard Admin

| Prioritas | Modul |
| --- | --- |
| **P0 (wajib di MVP)** | Ringkasan sederhana (KPI inti), Pengguna (lihat, suspend), Undangan (lihat, suspend), Template dan Kategori, Paket koin, Pesanan dan Pembayaran (lihat, sinkron manual), Penyesuaian koin manual, Pengaturan kuota dan harga, Audit Log, 2FA admin |
| **P1 (segera setelah MVP)** | Moderasi dengan antrean laporan, Refund, Voucher dan promo, Laporan lengkap dan ekspor CSV, Peran Finance dan Support (diaktifkan saat ada orang lain yang membantu mengelola), Monitor webhook, Rekonsiliasi koin |
| **P2 (nanti)** | Referral, bot pengelola dan notifikasi otomatis ke admin (Slack, Telegram, atau email) untuk anomali, pembatasan IP, laporan biaya dan margin otomatis |

### 16.8 Kriteria Penerimaan

- Admin dengan 2FA dapat masuk ke `/admin`, sedangkan pengguna biasa yang membuka rute itu ditolak oleh server.
- Admin dapat menambah template baru, mengubahnya dari gratis ke premium, dan perubahan langsung tampil di katalog pengguna tanpa deploy.
- Admin dapat mengubah harga paket koin, dan pesanan baru memakai harga baru sementara pesanan lama tidak berubah.
- Penyesuaian koin manual membuat baris ledger baru dan baris audit log, serta saldo pengguna berubah sesuai.
- Pesanan yang sudah dibayar tetapi koinnya belum masuk dapat diproses ulang satu kali saja tanpa menggandakan koin.
- Admin dapat menangguhkan undangan, halaman publiknya langsung menampilkan pesan bahwa undangan tidak tersedia, dan pemilik menerima notifikasi.
- Setiap aksi admin muncul di audit log lengkap dengan pelaku, waktu, dan alasan.

### 16.9 Keputusan untuk Dashboard Admin

1. **Pengelola awal:** hanya Anda sebagai Super Admin. Bot pengelola direncanakan untuk masa depan, dengan peran terbatas dan tanpa hak menyetujui penyesuaian koin besar.
2. **Ambang persetujuan penyesuaian koin:** di atas 5 koin (setara satu undangan template gratis).
3. **Notifikasi anomali ke Telegram, Slack, atau email:** ditunda sampai setelah MVP.
