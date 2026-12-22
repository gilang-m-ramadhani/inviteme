# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Calon pengantin (Rina):** Membuat 1 undangan pernikahan yang rapi dan layak dibagikan lewat WhatsApp, lengkap dengan RSVP dan buku ucapan tamu.
- **Penyelenggara acara kecil (Budi):** Membuat undangan ulang tahun, aqiqah, arisan, atau acara keluarga beberapa kali per tahun.
- **Event organizer / freelancer (Sari):** Mengelola banyak undangan untuk klien, membutuhkan daftar undangan yang rapi dan paket koin bervolume besar.
- **Tamu undangan:** Pengguna pasif tanpa login yang membuka tautan undangan personal (`/[slug]?to=...`), melihat jadwal dan peta, lalu mengisi RSVP dan ucapan doa.

## Product Purpose

**inviteme** adalah platform web self-service untuk membuat, menyunting, menerbitkan, dan membagikan undangan digital berbagai jenis acara (pernikahan, ulang tahun, aqiqah, wisuda, acara kantor/reuni). Keberhasilan produk diukur dari kelancaran pengguna menyusun draf secara gratis hingga menerbitkan undangan publik yang siap dibuka tamu.

## Positioning

Model freemium berbasis koin tanpa langganan: setiap akun memperoleh kuota undangan gratis (`defaultFreeQuota` dari `app_settings`) dan akses penuh ke seluruh template saat menyusun draf. Kuota gratis atau saldo koin hanya digunakan saat undangan diterbitkan (`publish`), diperpanjang masa aktifnya, atau saat memilih tingkat template premium.

## Operating Context

1. Pengguna memilih template dari katalog (`/`) atau halaman buat undangan (`/dashboard/new`).
2. Pengguna menyusun seluruh detail acara, jadwal, galeri foto, musik latar, dan tautan unik (`slug`) di `/editor/[id]` dengan simpan otomatis dan pratinjau langsung.
3. Saat siap, pengguna menerbitkan undangan dengan rincian biaya transparan dari `app_settings`.
4. Undangan publik (`/[slug]`) dapat dibuka tamu melalui WhatsApp dengan sapaan personal `?to=Nama+Tamu`, dilengkapi konfirmasi kehadiran (RSVP) dan ucapan tamu yang dapat dipantau di `/dashboard`.
5. Pembelian paket koin dan riwayat transaksi tersedia di `/dashboard/coins` (QRIS, Virtual Account, e-wallet).

## Capabilities and Constraints

- **Stack:** Next.js 15 (App Router), React 19, Tailwind CSS v4, TypeScript, Supabase / mock-db fallback.
- **Aturan Bisnis & Data:** Tidak boleh mengubah logika bisnis, alur API/context, maupun skema database selama redesign UI.
- **Sumber Nilai Batas:** Seluruh angka batas (kuota gratis, biaya dasar koin, biaya tambahan template premium, biaya & durasi perpanjangan, batas ukuran/jumlah foto, hari aktif pasca acara) wajib dibaca dari `app_settings` (`settings` di `InvitmeContext`), tidak boleh di-hardcode.
- **Kebersihan Istilah:** Dilarang menampilkan istilah dokumen internal ("PRD", "User Story", "Aturan R-") maupun teks "PLACEHOLDER" di UI.
- **Batasan Aksi:** Maksimal satu tombol primer (`gl-btn-primary`) per layar.
- **Build Path (diinferensi untuk sesi ini karena tidak ada tool generasi gambar otomatis yang dipilih):** `code-first` untuk landing page dan app screens.

## Brand Commitments

- **Nama Produk:** `inviteme`
- **Design System Wajib:** GreenLeaf ([greenleaf-DESIGN.md](greenleaf-DESIGN.md))
  - Palet inti: Primary `#166534` (Forest green), Secondary `#86A873` (Sage), Tertiary `#A47148` (Clay), Background `#FAFAF5` (Warm off-white), Surface `#FFFFFF`, Text `#1C1917` (tidak memakai `#000000` murni), plus varian mode gelap (`[data-theme="dark"]`).
  - Tipografi: **Merriweather** (heading), **Raleway** (body & UI), **Fira Code** (khusus elemen kode/slug teknis).
  - Elevasi: **Flat with borders** — tanpa drop shadow pada elemen diam; kedalaman disampaikan lewat perbedaan tone permukaan dan bobot border (`2px` border bawah pada kartu).
  - Pengecualian domain: Abaikan bagian eco-certification, jejak karbon, dan foto produk toko dari dokumen referensi karena ini aplikasi undangan digital.

## Evidence on Hand

- 10 template undangan aktif lintas 5 kategori acara beserta 4 arketipe tata letak di `InvitationPreviewCard.tsx`.
- Contoh undangan publik langsung (`/rina-adhi`), paket koin aktif, kalkulator biaya koin berbasis `app_settings`, dan data demo persona di `InvitmeContext`.
- Tidak ada testimoni pelanggan nyata atau statistik pengguna terverifikasi; jangan pernah memalsukan testimoni, angka pengguna, atau logo klien.

## Product Principles

1. **Transparansi sebelum komitmen:** Rincian biaya koin dan pratinjau penuh selalu terlihat sebelum menerbitkan undangan.
2. **Tenang dan terbaca:** Tata letak memberi ruang bernapas seperti kertas undangan cetak, tanpa kepadatan berlebih.
3. **Satu fokus per layar:** Setiap halaman hanya menonjolkan satu tindakan utama yang paling relevan dengan pekerjaan pengguna.
4. **Kesiapan setiap keadaan:** Tampilan wajib tangguh di mode terang/gelap, layar ponsel 390px, serta state `normal`, `loading`, `empty`, dan `error`.
