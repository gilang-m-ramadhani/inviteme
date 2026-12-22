# Design Spec: Redesign UI Web inviteme (GreenLeaf Stationery Artisan)

**Tanggal:** 2026-11-23  
**Scope:** Redesign seluruh halaman utama pengguna (`/`, `/dashboard`, `/dashboard/new`, `/dashboard/coins`, `/editor/[id]`, `/[slug]`, `/login`, `/register`) beserta `Navbar`, `Footer`, dan `globals.css`. Logika bisnis, state `InvitmeContext`, API routes, dan skema database tidak diubah.

---

## 1. Design Read, Dials & Direction

- **Design Read (`antislop`):**  
  `Reading this as: Editorial stationery landing page & creator workspace for Indonesian event hosts, in GreenLeaf artisanal letterpress style, dial ENERGY 2 / RHYTHM 3 / MOTION 2.`
- **Landing Page Direction (`design-taste-frontend`):**  
  **The page is the object** (seed `2058237092`, `--keep palette,type`)
  - *Idea sentence:* "Pada halaman ini, **undangan cetak botani GreenLeaf yang disusun gratis sebelum diterbitkan** menjadi **serangkaian artefak kertas nyata: kartu undangan terpotong di hero, slip rincian proses bertepi gerigi, tiket kalkulator koin berperforasi, dan catatan program dua kolom**."
  - *Uji kompetitor:* Aplikasi undangan instan generik menjual diskon berlangganan dalam grid SaaS standar. Artefak kertas berurutan dari draf bebas biaya -> slip proses -> tiket sekali bayar ini khusus memvisualkan mekanisme pay-per-publish berbasis koin milik `inviteme`.
- **App Screens Direction (`design-taste-frontend`):**  
  **Editorial greeting** (seed `477829873`, `--keep palette,type`)
  - *Face:* Menyapa pengguna secara spesifik dengan fakta akun nyata (`Sisa kuota gratis` / `Saldo koin`), angka dalam `tabular-nums` tanpa font monospace dekoratif, dan permukaan warna kertas `#FAFAF5` / `#F5F5EB` / `#FFFFFF` yang datar dengan batas halus.
- **Pengecekan Aturan Proyek (`AGENTS.md` & `greenleaf-DESIGN.md`):**
  1. Warna tetap menggunakan token GreenLeaf (`#FAFAF5`, `#F5F5EB`, `#FFFFFF`, `#1C1917`, `#166534`, `#86A873`, `#A47148` di light mode serta token dark mode yang sudah terdefinisi di `globals.css`).
  2. Tipografi menggunakan **Merriweather** (display & heading) dan **Raleway** (body, UI, dan angka `tabular-nums`). **Fira Code** hanya digunakan pada slug tautan atau ID referensi literal, bukan harga/koin/tanggal.
  3. Elevasi flat dengan border (tanpa drop shadow pada kartu diam).
  4. Maksimal **1 tombol primer (`gl-btn-primary`) per layar**.
  5. Angka batas (`defaultFreeQuota`, `baseInvitationCoinCost`, `premium1CoinSurcharge`, `premium2CoinSurcharge`, `extensionCoinCost`, `extensionMonths`, `activeDaysAfterEvent`, `maxPhotosPerInvitation`, `maxPhotoSizeMb`) selalu dibaca dari `settings` (`app_settings`).
  6. Dilarang memakai em dash (`—`) di teks UI (aturan `antislop` R-02), dilarang memakai karakter emoji/simbol unicode `✓` sebagai ikon UI (gunakan SVG stroke konsisten), dilarang teks di bawah `13px` pada copy/label utama.

---

## 2. Tujuan R-31 (Purpose-Gate Decisions)

| Keputusan | Alasan (Purpose) |
|---|---|
| **Palet `#FAFAF5` + `#F5F5EB` + `#FFFFFF` + `#166534`** | Mematuhi `greenleaf-DESIGN.md` & `AGENTS.md`; warna kertas gading hangat memberi kesan kertas undangan cetak, sementara `#166534` menjadi satu-satunya jangkar aksi utama (<5% luas layar). |
| **Skala 5 langkah tipografi (`13px`, `16px`, `20px`, `clamp(30px..44px)`, `clamp(42px..64px)`)** | Memperbaiki baseline yang memiliki 10 ukuran berdekatan (`11..36px`) dan `54%` teks kecil di dashboard; menciptakan kontras tegas antara judul undangan dan teks baca. |
| **Raleway `tabular-nums` untuk harga & metrik** | Menghilangkan penggunaan Fira Code pada koin/harga/tanggal sehingga hanya 2 typeface utama yang aktif di layar dan angka tabel tetap sejajar rapi. |
| **Gambar koleksi botani terbuka (`Wikimedia Commons` / `Wellcome Collection`)** | Memberi material visual nyata (plat cetakan daun pakis botani abad ke-19) yang selaras dengan tema GreenLeaf, diberi kredit di footer, tanpa foto stok orang palsu. |
| **Variasi komposisi antar-seksi (RHYTHM 3)** | Mencegah pola AI berulang (kartu seragam di semua seksi): Hero kartu terpotong -> Showcase asimetris + katalog -> Slip proses bergerigi -> Tiket kalkulator koin -> Catatan FAQ 2 kolom -> Footer tirai. |
| **Motion terarah (MOTION 2)** | Entrance hero < 1.2 detik, reveal scroll satu kali pada seksi utama, feedback tekan/hover halus, curtain footer, dan fallback penuh untuk `prefers-reduced-motion: reduce`. |

---

## 3. Arsitektur Visual Per Halaman

### A. Token Global & Komponen Bersama (`globals.css`, `Navbar.tsx`, `Footer.tsx`)
- **`globals.css`**:
  - Menambahkan token skala 5 langkah (`--gl-step-sm`, `--gl-step-body`, `--gl-step-lead`, `--gl-step-head`, `--gl-step-display`), token gerak (`--gl-ease-out`, `--gl-ease-expo`, `--gl-t-press`, `--gl-t-hover`), serta kelas utilitas `.gl-nums` (`font-variant-numeric: tabular-nums`), `.gl-card-scalloped` (kartu undangan dengan takik sudut kertas), `.gl-slip-zigzag` (`clip-path` gerigi bawah untuk slip proses), dan `.gl-ticket-perforated` (takik dan titik perforasi tiket).
  - Memastikan `.gl-card` tetap memakai border flat tanpa drop shadow (`1px` + `2px` bottom border) dan fokus keyboard `:focus-visible` kontras tinggi di mode terang maupun gelap.
  - Memastikan `UIStateView.tsx` tetap konsisten dengan token GreenLeaf di light/dark mode tanpa teks di bawah `13px`.
- **`Navbar.tsx`**:
  - Menghilangkan tampilan pill berlebih; bilah navigasi sejajar dengan grid utama, wordmark `inviteme` (monogram daun/kartu SVG konsisten), 4 tautan datar (`Katalog Template`, `Dashboard`, `Buat Undangan`, `Beli Koin`), saldo koin dengan angka `tabular-nums` (tanpa monospace), dan tombol akun/Masuk.
  - Pada layar sempit (`< md`), menu lipat berlabel jelas `Menu` / `Tutup` dengan target sentuh minimal `44px`.
- **`Footer.tsx`**:
  - Mengadopsi blueprint **Invitation over a cropped name** (dengan sentuhan curtain reveal ringan yang aman untuk layout sticky/overflow): blok penutup penuh kontras dengan tautan utama, ringkasan ketentuan aktif & privasi, tombol modal `Syarat Layanan` & `Kebijakan Privasi` (mendukung `Escape`), kredit gambar botani koleksi terbuka, serta wordmark raksasa `inviteme` yang terpotong rapi di tepi bawah.

### B. Beranda (`src/app/page.tsx`)
1. **Hero (`Invitation card, cropped`)**:
   - Latar bidang `#F5F5EB` (di light mode, `#1C221C` di dark mode) yang membingkai **kartu undangan potret kertas `#FFFFFF`** di sisi kanan/tengah-bawah yang terpotong oleh tepi bawah lipatan pertama.
   - Sisi pengarah (kiri): **Headline 2 baris maksimal** dalam Merriweather besar (`Undangan Digital\nRapi dan Siap Bagikan`), 1 paragraf pendukung (`settings.defaultFreeQuota` kuota gratis & `freeTemplatesCount` template dasar), **1 tombol primer** (`Buat Undangan Gratis`), tautan teks ke `#katalog-template`, dan 3 poin ringkas memakai ikon SVG stroke seragam (bukan `✓` unicode).
   - Kartu undangan interaktif (kanan): berlekuk sudut kertas (`scalloped`), memiliki switcher pratinjau (`Pernikahan`, `Ulang Tahun`, `Premium`) yang menampilkan `InvitationPreviewCard` ringkas dengan tautan langsung ke `/rina-adhi?to=Bpk.+Hendra+Wijaya`.
2. **Showcase Botani & Katalog Template (`Square plate, spare text` + Archive Grid)**:
   - Pembuka asimetris: plat cetak botani nyata dari Wellcome Collection (`mix-blend-mode: multiply` di light mode atau bingkai arsip bersih) bersebelahan dengan judul seksi, penjelasan pemisahan data & desain, serta input pencarian.
   - Panel filter kategori acara dan tingkat template (`gl-filter-chip` minimal tinggi 40-44px).
   - Grid katalog 3 kolom dengan `items-start` / tinggi seimbang sehingga tidak ada `panel-void` kosong di dalam kartu, specimen canvas SVG tajam, dan batas kartu yang tidak bersarang.
3. **Cara Kerja (`Itinerary on a slip`)**:
   - Kiri (5 kolom): Judul seksi + ringkasan singkat alur draf tanpa biaya hingga terbit.
   - Kanan (7 kolom): **Slip kertas proses** berujung atas rata dan tepi bawah bergerigi (`clip-path`), berisi 4 tahap berurutan dengan garis titik penghubung (dot leader) ke estimasi biaya/durasi (`0 Koin`, `Kuota / baseCoinCost`, `activeDaysAfterEvent Hari`, `extensionCoinCost Koin`), ditutup pita bawah solid `#166534` bertuliskan hasil akhir (`Siap Dibagikan via WhatsApp`).
4. **Kalkulator & Paket Koin (`The ticket`)**:
   - **Live Thing utama:** Kalkulator kebutuhan koin berbentuk **tiket horizontal 2 bagian (`7fr 3fr`)** di desktop (menumpuk vertikal di ponsel) dengan takik setengah lingkaran atas-bawah dan garis titik perforasi:
     - Badan tiket kiri: pemilih status kuota gratis, pilihan tingkat template (`Dasar`, `Premium`, `Premium Plus`), dan centang perpanjangan masa aktif.
     - Stub tiket kanan: angka total estimasi koin besar (`tabular-nums`), estimasi rupiah pada paket Populer, dan tautan aksi `Mulai Susun Draf`.
   - Di bawahnya: 4 paket koin sekali beli + tabel rincian penggunaan koin dengan kolom rata kanan.
5. **FAQ (`Answers as reading text`)**:
   - Judul di kolom kiri, daftar 5 pertanyaan & jawaban di kolom kanan dalam tata letak baca 2 kolom (`columns-1 md:columns-2`) bergaya catatan program cetak: pertanyaan sebagai pembuka kalimat berhuruf tebal diikuti jawaban dalam satu paragraf rapi (`break-inside-avoid`), tanpa kotak akordeon berulang dan tanpa ikon panah.

### C. Halaman Aplikasi (`Operate` Mode — `/dashboard`, `/dashboard/new`, `/dashboard/coins`, `/editor/[id]`, `/[slug]`, `/login`, `/register`)
- **Seluruh App Screens** memakai ukuran teks minimal `13px` untuk label & data utama, angka dalam `tabular-nums`, dan maksimal 1 tombol primer per layar:
  - **`/dashboard`**: Header sapaan personal dengan fakta akun langsung, strip ringkasan 3 metrik (`Kuota Gratis`, `Saldo Koin`, `Undangan Aktif`) dalam satu kontainer terbagi garis halus, filter status bersih, serta daftar kartu undangan dengan hierarki judul-tindakan yang lebih lega, input nama tamu WhatsApp rapi, dan laci tamu/dialog konfirmasi yang kontras.
  - **`/dashboard/new`**: Bagian atas 2 kolom asimetris (judul acara + filter kategori di kiri, panel estimasi biaya publish & 1 tombol primer `Lanjut ke Editor` di kanan) dengan `align-items: start`, diikuti grid template yang sejajar dan bersih.
  - **`/dashboard/coins`**: Header saldo aktif, form 2 kolom (pilihan 4 paket koin di kiri, daftar metode pembayaran + rincian pesanan + 1 tombol primer `Buat Pesanan Pembayaran` di kanan), serta tabel Pesanan & Riwayat Koin dengan kolom angka rata kanan dan `tabular-nums`.
  - **`/editor/[id]`**: Bilah atas tenang dengan status, pesan simpan otomatis, tautan kembali/lihat tamu, dan 1 tombol primer (`Publish Undangan` / `Bagikan Undangan`). Split 5/7 antara panel editor 4 tab dan panggung `InvitationPreviewCard`. Slot galeri foto kosong diganti latar flat `--gl-bg-alt` dengan ikon garis halus (menghilangkan `linear-gradient` dekoratif!).
  - **`/[slug]`**: Bilah penerima personal (`Kepada Yth.`) dan pratinjau tautan WhatsApp yang bersih di atas panggung kartu undangan `InvitationPreviewCard`.
  - **`/login` & `/register`**: Penataan editorial 2 kolom di `/login` dan kartu terfokus di `/register`, menghapus em dash `—` di baris profil, memperjelas fokus keyboard dan pesan validasi.

---

## 4. Kriteria Selesai (Verification Criteria)

1. `npm run build` dan `npm run lint` lolos tanpa error.
2. `design-taste-frontend/scripts/lint.mjs` menunjukkan **0 FAIL**.
3. `design-taste-frontend/scripts/inspect.mjs` pada `/` (mode page) dan `/dashboard` (mode `--app`) menunjukkan **0 FAIL** di `1440px`, `768px`, dan `390px`.
4. `impeccable.cmd detect --json` bersih pada file yang diubah.
5. Screenshot `.taste-skill/after` dan `.taste-skill/after-dashboard` diperiksa langsung di ketiga lebar viewport serta light/dark mode; tidak ada overflow horizontal, headline tetap `<= 2` baris, maksimal 1 tombol primer per layar, dan seluruh alur interaktif (kalkulator koin, filter katalog, modal pratinjau, switcher hero, switch tema, `UIStateMode`) tetap bekerja.
