# inviteme UI Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign seluruh tampilan web utama `inviteme` (`/`, `/dashboard`, `/dashboard/new`, `/dashboard/coins`, `/editor/[id]`, `/[slug]`, `/login`, `/register`, serta `Navbar`, `Footer`, dan `globals.css`) dengan gaya Editorial Undangan Cetak / Stationery Artisan di dalam koridor sistem desain GreenLeaf dan bebas pola AI slop.

**Architecture:** Mempertahankan seluruh logika bisnis di `InvitmeContext`, API routes, dan skema database (`AGENTS.md`). Pembaruan dilakukan pada token tipografi/komposisi di `globals.css`, pengadaan aset plat botani koleksi terbuka ke `public/assets/botanical/`, lalu membangun ulang presentasi JSX per halaman mengikuti blueprint `page-is-the-object` (landing page) dan `editorial-greeting` (app screens) dengan `tabular-nums`, satu tombol primer per layar, dan variasi ritme antar-seksi.

**Tech Stack:** Next.js 15 App Router, React 19, Tailwind CSS v4, TypeScript, GreenLeaf tokens (`Merriweather`, `Raleway`, `Fira Code`).

**Spec:** [2026-11-23-inviteme-redesign-design.md](file:///D:/Gilang/gilangdev/Invitme/docs/superpowers/specs/2026-11-23-inviteme-redesign-design.md)

## Global Constraints

- Wajib memakai palet warna, font (`Merriweather`, `Raleway`, `Fira Code` khusus kode/slug), spasi, dan flat-border elevation dari `greenleaf-DESIGN.md`.
- Maksimal **1 tombol primer (`gl-btn-primary`)** per layar.
- Seluruh angka batas & biaya dibaca dari `settings` (`app_settings`), tidak ditulis statis.
- Tidak mengubah logika bisnis atau skema database (`InvitmeContext`, `/api/*`, `schema.sql`).
- Dilarang menampilkan istilah dokumen internal ("PRD", "User Story", "Aturan R-") atau teks "PLACEHOLDER" di UI.
- Bebas em dash (`—`) di teks UI (`antislop` R-02), bebas emoji/unicode `✓` sebagai ikon, teks terbaca minimal `13px`, kontras WCAG AA `>= 4.5:1` pada light dan dark mode.

## Review Focus

- **Overflow horizontal di mobile (`390px`):** Tiket kalkulator 2-bagian, slip proses bergerigi, dan wordmark footer terpotong wajib reflow rapi tanpa scroll horizontal (`scrollWidth <= innerWidth`).
- **Kontras teks di dark mode (`[data-theme="dark"]`):** Bidang warna kertas, slip proses, dan gambar botani ber-`mix-blend-mode` tetap harus terbaca jelas di mode gelap.
- **Batas 2 baris headline di semua viewport (`1440px`, `768px`, `390px`):** `h1` dan seluruh `h2` tidak boleh membungkus ke baris ke-3.
- **Tidak ada `panel-void` atau `heavy-borders`:** Kartu di grid katalog/template tidak meregang meninggalkan ruang kosong > 40px, dan border dekoratif tidak membuat halaman seperti kotak bertumpuk.
- **Keutuhan fungsi interaktif:** Switcher hero, filter kategori/tier/pencarian, modal pratinjau template, kalkulator koin, modal legal footer (`Escape`), tab editor, galeri editor, dan alur RSVP/ucapan tamu tetap berjalan normal.

---

### Task 1: Aset Botani Koleksi Terbuka & Fondasi Token CSS (`globals.css`)

**Files:**
- Create: `public/assets/botanical/*` (via `assets.mjs --get`)
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx` (hanya jika perlu penyesuaian kelas body/skip-link tanpa mengubah struktur provider)
- Modify: `src/components/UIStateView.tsx`

- [ ] **Step 1: Unduh plat botani koleksi terbuka & catat kredit**
  Run: `node ".agents/skills/design-taste-frontend/scripts/assets.mjs" --get commons:60495178,commons:36655023,commons:36654838,commons:16000421 --to public/assets/botanical`
  Expected: 4 berkas gambar botani terunduh di `public/assets/botanical/` dan `public/assets/botanical/credits.json` tercipta.

- [ ] **Step 2: Perbarui `src/app/globals.css` dengan skala 5 langkah, token motion, utilitas `.gl-nums`, dan bentuk artefak kertas**
  Tambahkan `--gl-step-sm` (`13px`–`14px`), `--gl-step-body` (`16px`), `--gl-step-lead` (`20px`), `--gl-step-head` (`clamp(1.75rem, 2.8vw, 2.5rem)`), `--gl-step-display` (`clamp(2.5rem, 4.6vw, 4rem)`), kelas `.gl-nums`, `.gl-card-scalloped`, `.gl-slip-zigzag`, `.gl-ticket-notch`, dan motion entrance/reveal yang menghormati `prefers-reduced-motion: reduce`.

- [ ] **Step 3: Selaraskan `src/components/UIStateView.tsx`**
  Pastikan tipografi memakai minimal `13px`–`14px`, ikon status sederhana non-emoji, dan warna bekerja di light dan dark mode.

- [ ] **Step 4: Verifikasi lint CSS & build**
  Run: `node ".agents/skills/design-taste-frontend/scripts/lint.mjs" src/app/globals.css src/components/UIStateView.tsx`
  Expected: 0 FAIL.

---

### Task 2: Redesign Shell Global (`Navbar.tsx` dan `Footer.tsx`)

**Files:**
- Modify: `src/components/Navbar.tsx`
- Modify: `src/components/Footer.tsx`

- [ ] **Step 1: Redesign `src/components/Navbar.tsx`**
  Gunakan navigasi sejajar bidang halaman tanpa chrome berlebih, monogram `inviteme` yang halus, saldo koin dengan `.gl-nums` (tanpa `font-mono-code`), tombol `Masuk` / nama akun, dan laci menu mobile berlabel `Menu` dengan tap target minimal `44px`. Pastikan banner `maintenanceMode` dan `storageError` tetap memakai token warna valid (`--gl-chip-error-*`).

- [ ] **Step 2: Redesign `src/components/Footer.tsx`**
  Implementasikan penutup editorial **Invitation over a cropped name**: informasi inti produk, tautan navigasi, ringkasan aturan aktif dari `settings`, tombol modal `Syarat Layanan` & `Kebijakan Privasi` (`Escape` close tetap berfungsi), kredit gambar botani (`Wikimedia Commons` / `Wellcome Collection`), dan wordmark raksasa `inviteme` terpotong rapi di tepi bawah dengan `overflow-hidden`.

- [ ] **Step 3: Verifikasi `lint.mjs` pada Navbar & Footer**
  Run: `node ".agents/skills/design-taste-frontend/scripts/lint.mjs" src/components/Navbar.tsx src/components/Footer.tsx`
  Expected: 0 FAIL.

---

### Task 3: Redesign Landing Page (`src/app/page.tsx`) dengan Blueprint `page-is-the-object`

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Bangun Hero `Invitation card, cropped`**
  - Bidang latar `#F5F5EB` (light) / `#1C221C` (dark) dengan kartu undangan potret di kanan yang terpotong di tepi bawah.
  - Headline 2 baris maksimal (`<= 32` karakter/baris), 1 kalimat pendukung, 1 tombol primer `Buat Undangan Gratis`, 1 tautan `#katalog-template`, dan 3 poin ringkas berikon SVG stroke (hapus semua `✓` unicode dan monospace non-kode).
  - Switcher tab template hero (`Pernikahan`, `Ulang Tahun`, `Premium`) merender `InvitationPreviewCard` ringkas.

- [ ] **Step 2: Bangun Showcase Botani + Katalog Template (`Square plate, spare text` + Archive Grid)**
  - Pembuka split dengan gambar plat botani nyata (`public/assets/botanical/...`) dan penjelasan sistem draf/template.
  - Panel filter kategori & tingkat template + pencarian.
  - Grid katalog dengan `items-start` dan tinggi konten rata agar tidak muncul `panel-void`, tanpa nested border berlebih, serta specimen canvas dan tombol `Pratinjau` / `Pakai Template`.

- [ ] **Step 3: Bangun Cara Kerja `Itinerary on a slip`**
  - Split 5/7: judul & pengantar di kiri, slip kertas bertepi bawah zigzag (`clip-path`) di kanan dengan 4 langkah bertitik penghubung (dot leader) dan pita hasil akhir berwarna `#166534`.

- [ ] **Step 4: Bangun Kalkulator Biaya & Paket Koin `The ticket`**
  - Tiket dua bagian (`7fr 3fr` desktop, bertumpuk di mobile) dengan takik setengah lingkaran dan titik perforasi tengah untuk kalkulator biaya koin interaktif (`settings`).
  - Di bawahnya: 4 paket koin sekali beli + tabel rincian biaya dengan `.gl-nums` rata kanan.

- [ ] **Step 5: Bangun FAQ `Answers as reading text` & Modal Pratinjau**
  - Daftar pertanyaan-jawaban 2 kolom bergaya catatan program cetak (tanpa kotak akordeon berulang, pertanyaan bold run-in + jawaban langsung).
  - Modal pratinjau template tetap mendukung `Escape` dan hanya menampilkan 1 tombol primer saat terbuka.

- [ ] **Step 6: Verifikasi `lint.mjs` pada `src/app/page.tsx`**
  Run: `node ".agents/skills/design-taste-frontend/scripts/lint.mjs" src/app/page.tsx`
  Expected: 0 FAIL.

---

### Task 4: Redesign App Screens (`dashboard`, `dashboard/new`, `dashboard/coins`, `editor/[id]`)

**Files:**
- Modify: `src/app/dashboard/page.tsx`
- Modify: `src/app/dashboard/new/page.tsx`
- Modify: `src/app/dashboard/coins/page.tsx`
- Modify: `src/app/editor/[id]/page.tsx`

- [ ] **Step 1: Redesign `src/app/dashboard/page.tsx` (`Editorial greeting`)**
  Header sapaan personal + strip KPI terbagi 1px (`Kuota Gratis`, `Saldo Koin`, `Undangan Dikelola`) dengan `.gl-nums` dan label `>= 13px`, 1 tombol primer (`Buat Undangan Baru`), filter status bersih, daftar kartu undangan tanpa border berlebih, generator tautan tamu WhatsApp, serta laci RSVP/ucapan & dialog konfirmasi.

- [ ] **Step 2: Redesign `src/app/dashboard/new/page.tsx`**
  Split 7/5 (`items-start`) untuk judul acara, kategori, dan panel estimasi biaya terbit (`1` tombol primer `Lanjut ke Editor`), diikuti grid pilihan template bebas `panel-void`.

- [ ] **Step 3: Redesign `src/app/dashboard/coins/page.tsx`**
  Ringkasan saldo aktif, grid pilih paket & metode pembayaran (`.gl-nums` pada angka/harga, label `>= 13px`), 1 tombol primer `Buat Pesanan Pembayaran`, serta tabel Pesanan & Riwayat Koin beralignment kanan untuk angka.

- [ ] **Step 4: Redesign `src/app/editor/[id]/page.tsx`**
  Header editor bersih dengan 1 tombol primer (`Publish Undangan` / `Bagikan Undangan`), split 5/7 antara panel tab editor dan `InvitationPreviewCard`, serta slot galeri foto kosong berpermukaan datar `--gl-bg-alt` (tanpa `linear-gradient`).

- [ ] **Step 5: Verifikasi `lint.mjs --app` pada keempat halaman app**
  Run: `node ".agents/skills/design-taste-frontend/scripts/lint.mjs" --app src/app/dashboard/page.tsx src/app/dashboard/new/page.tsx src/app/dashboard/coins/page.tsx src/app/editor/[id]/page.tsx`
  Expected: 0 FAIL.

---

### Task 5: Redesign Halaman Tamu (`/[slug]`), Autentikasi (`/login`, `/register`), dan Penyempurnaan Kartu Undangan

**Files:**
- Modify: `src/app/[slug]/page.tsx`
- Modify: `src/app/login/page.tsx`
- Modify: `src/app/register/page.tsx`
- Modify: `src/components/InvitationPreviewCard.tsx` (hanya pembersihan kecil jika ada em dash / token kontras / font-mono non-kode)

- [ ] **Step 1: Perbarui `src/app/[slug]/page.tsx`, `src/app/login/page.tsx`, `src/app/register/page.tsx`**
  - Halaman tamu `/[slug]`: bilah penerima (`Kepada Yth.`) dan pratinjau WhatsApp yang tenang di atas panggung kartu undangan, serta halaman 404 undangan yang rapi.
  - Halaman `/login` dan `/register`: tata letak editorial bersih, hapus karakter `—` di daftar profil, gunakan `.gl-nums` pada angka kuota, pastikan 1 tombol primer per halaman.

- [ ] **Step 2: Audit cepat `InvitationPreviewCard.tsx` terhadap aturan `antislop` R-02 & font**
  Pastikan tidak ada em dash UI yang melanggar R-02 atau label di bawah batas keterbacaan di shell kartu undangan tanpa mengubah struktur 4 arketipe desainnya.

---

### Task 6: Verifikasi Menyeluruh, Inspeksi Browser & Look-and-Fix Loop

**Files:**
- Verify only (fixes applied to any touched UI file if `inspect.mjs` / critique finds issues)

- [ ] **Step 1: Build & Next Lint**
  Run: `npm run lint; if ($LASTEXITCODE -eq 0) { npm run build }`
  Expected: Build dan lint sukses tanpa error TypeScript/ESLint.

- [ ] **Step 2: Jalankan `inspect.mjs` pada `/` (Page) dan `/dashboard` (App) ke `.taste-skill/after` dan `.taste-skill/after-dashboard`**
  Pastikan `draw.mjs` di-set ke page saat mengecek `/` dan `--app` saat mengecek `/dashboard`, dan kumpulkan screenshot 1440px, 768px, 390px.
  Expected: **0 FAIL** pada kedua inspeksi.

- [ ] **Step 3: Jalankan `impeccable.cmd detect --json` pada seluruh file yang diubah**
  Run: `.agent/skills/impeccable/scripts/impeccable.cmd detect --json src/app/globals.css src/app/page.tsx src/components/Navbar.tsx src/components/Footer.tsx src/app/dashboard/page.tsx src/app/dashboard/new/page.tsx src/app/dashboard/coins/page.tsx src/app/editor/[id]/page.tsx src/app/login/page.tsx src/app/register/page.tsx src/app/[slug]/page.tsx`
  Expected: `[]` (tidak ada temuan).

- [ ] **Step 4: Review visual screenshot (1440 / 768 / 390 + Dark Mode) & Critique Round (`references/critique.md`)**
  Buka screenshot `.taste-skill/after/*` dan `.taste-skill/after-dashboard/*`, perbaiki maksimal 3 temuan teratas bila ada, lalu verifikasi ulang dan susun laporan akhir lengkap (termasuk PASS/FAIL Delivery Gate `antislop`, kredit aset `assets.mjs --credits`, dan ringkasan before vs after).
