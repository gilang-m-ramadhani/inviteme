# Dokumentasi Skema Database: Platform Undangan Digital

Target: Supabase (PostgreSQL 15+) · Selaras dengan `schema.sql` v1.0 dan PRD v1.0 (termasuk Bagian 16 Dashboard Admin)

Dokumen ini adalah referensi untuk developer atau agent yang membangun aplikasi. Sumber kebenaran tetap `schema.sql`; kalau ada perbedaan, ikuti file SQL.

---

## 1. Ringkasan Desain

| Prinsip | Penjelasan |
|---|---|
| Ledger sebagai sumber kebenaran | Saldo koin = jumlah seluruh baris `coin_ledger`. `coin_wallets` hanya cache saldo yang dikunci (`FOR UPDATE`) saat transaksi agar tidak terjadi double spend. |
| Append-only | `coin_ledger` dan `audit_logs` menolak `UPDATE` dan `DELETE` lewat trigger. Koreksi dilakukan dengan baris baru. |
| Idempoten | Setiap baris ledger punya `idempotency_key` unik (`purchase:<order_id>`, `publish:<invitation_id>`, dst.), sehingga webhook ganda atau klik ganda tidak menggandakan koin. |
| Klien tidak bisa memanipulasi | Kuota gratis, saldo, dan status undangan hanya berubah lewat fungsi RPC `security definer`. Kolom yang boleh diubah klien dibatasi lewat column-level grant. |
| Admin dicek di database | Fungsi admin memeriksa `is_admin()` dari JWT pengguna dan mewajibkan 2FA (`aal2`). `service_role` hanya untuk webhook, cron, dan pemrosesan ulang pesanan. |
| Template = komponen + data | Template mendaftarkan `component_key` (komponen React di kode) dan `config_schema`. Isi undangan disimpan sebagai JSON di `invitations.data`, terpisah dari tampilan. |
| Hapus akun = anonimisasi | Profil tidak di-`DELETE` karena ledger dan pesanan harus tetap ada. Pakai `anonymize_account()` lalu ban pengguna di Supabase Auth. |

---

## 2. Diagram Relasi (ERD)

```mermaid
erDiagram
    profiles ||--|| coin_wallets : "punya"
    profiles ||--o| admin_users : "bisa jadi"
    profiles ||--o{ invitations : "membuat"
    profiles ||--o{ orders : "membeli"
    profiles ||--o{ coin_ledger : "mutasi koin"

    templates ||--o{ invitations : "dipakai"
    templates ||--o{ template_categories : ""
    categories ||--o{ template_categories : ""
    categories ||--o{ invitations : ""

    invitations ||--o{ invitation_assets : "foto, musik"
    invitations ||--o{ guests : ""
    invitations ||--o{ rsvps : ""
    invitations ||--o{ wishes : ""
    invitations ||--o{ invitation_view_stats : "per hari"
    invitations ||--o{ content_reports : "dilaporkan"

    coin_packages ||--o{ orders : "dibeli"
    vouchers ||--o{ orders : "dipakai"
    vouchers ||--o{ voucher_redemptions : ""
    orders ||--o{ payment_events : "webhook"
    orders ||--o{ coin_ledger : "kredit koin"
    orders ||--o{ refunds : ""
    coin_adjustments }o--o| coin_ledger : "hasil"
```

---

## 3. Enum

| Enum | Nilai |
|---|---|
| `admin_role` | `super_admin`, `operations`, `finance`, `support`, `content_manager` |
| `account_status` | `active`, `suspended` |
| `template_tier` | `free`, `premium`, `premium_plus` |
| `invitation_status` | `draft`, `published`, `ended`, `archived`, `suspended` |
| `invitation_paid_with` | `free_quota`, `coins`, `free_quota_and_coins` |
| `order_status` | `pending`, `paid`, `failed`, `expired`, `refunded` |
| `ledger_type` | `purchase`, `spend`, `refund`, `admin_adjust`, `bonus` |
| `rsvp_status` | `attending`, `not_attending`, `maybe` |
| `asset_type` | `photo`, `music`, `video`, `other` |
| `report_status` | `new`, `reviewed`, `actioned`, `rejected` |
| `refund_status` | `requested`, `approved`, `rejected`, `processed` |
| `adjustment_status` | `pending`, `approved`, `rejected`, `applied` |
| `voucher_type` | `percent_discount`, `fixed_discount`, `bonus_coins` |

---

## 4. Tabel

### 4.1 Pengaturan dan Akun

#### `app_settings`
Pengaturan sistem yang bisa diubah dari dashboard admin tanpa deploy ulang. Hanya baris dengan `is_public = true` yang terbaca klien.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `key` | text, PK | Nama pengaturan |
| `value` | jsonb | Nilai (angka, boolean, dll.) |
| `description` | text | Penjelasan |
| `is_public` | boolean, default false | Boleh dibaca klien |
| `updated_by` | uuid | Admin pengubah |
| `updated_at` | timestamptz | Otomatis |

Isi awal (seed):

| Key | Default | Publik | Arti |
|---|---|---|---|
| `free_invitation_quota` | 2 | ya | Undangan gratis per akun (seumur akun) |
| `coin_cost_invitation` | 5 | ya | Koin per undangan setelah kuota gratis habis |
| `coin_cost_premium_default` | 5 | ya | Default tambahan koin template Premium (untuk form admin) |
| `coin_cost_premium_plus_default` | 10 | ya | Default tambahan koin template Premium Plus |
| `coin_cost_extension` | 2 | ya | Koin untuk perpanjang masa aktif |
| `extension_months` | 6 | ya | Lama perpanjangan (bulan) |
| `active_days_after_event` | 30 | ya | Masa aktif setelah tanggal acara (hari) |
| `archive_after_days` | 90 | tidak | Undangan berakhir diarsipkan setelah N hari |
| `coin_adjust_approval_threshold` | 5 | tidak | Penyesuaian koin di atas ini perlu persetujuan super admin |
| `allow_self_approval` | true | tidak | Peminta boleh menyetujui sendiri (true selama admin hanya satu) |
| `refund_window_days` | 7 | ya | Batas hari refund sejak dibayar |
| `max_drafts_per_user` | 10 | tidak | Batas draft per pengguna |
| `upload_max_photo_mb` | 5 | ya | Ukuran maksimum foto (MB) |
| `upload_max_photos` | 20 | ya | Jumlah foto maksimum per undangan |
| `order_expiry_minutes` | 1440 | tidak | Masa berlaku pesanan sebelum kedaluwarsa |
| `maintenance_mode` | false | ya | Nonaktifkan publish dan pembelian sementara |

#### `profiles`
Satu baris per pengguna, dibuat otomatis oleh trigger saat user baru mendaftar di `auth.users`.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | = `auth.users.id`, `ON DELETE CASCADE` |
| `email` | text | Unik (case-insensitive) bila tidak kosong |
| `full_name`, `phone`, `avatar_url` | text | Boleh diubah pengguna |
| `status` | account_status | Default `active` |
| `suspended_reason`, `suspended_at` | text, timestamptz | Diisi saat suspend |
| `free_quota_used` | int, default 0, ≥ 0 | Kuota gratis yang sudah terpakai. **Tidak bisa diubah klien.** |
| `signup_ip_hash`, `device_hash` | text | Untuk deteksi penyalahgunaan kuota gratis (di-hash, bukan IP mentah) |
| `created_at`, `updated_at` | timestamptz | |

#### `coin_wallets`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `user_id` | uuid, PK → `profiles` | |
| `balance` | int, default 0, **≥ 0** | Cache saldo. Hanya berubah lewat `apply_coin_ledger()` |
| `updated_at` | timestamptz | |

#### `admin_users`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `user_id` | uuid, PK → `profiles` | |
| `role` | admin_role | |
| `is_active` | boolean, default true | |
| `two_factor_enabled` | boolean, default false | Informasi saja; enforcement lewat JWT `aal2` |
| `last_login_at` | timestamptz | |
| `created_by` | uuid → `profiles` | |
| `created_at` | timestamptz | |

### 4.2 Katalog Template

#### `categories`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `name` | text | Contoh: Pernikahan |
| `slug` | text, unik | |
| `sort_order` | int | |
| `is_active` | boolean | |
| `created_at` | timestamptz | |

#### `templates`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `name`, `slug` | text | `slug` unik |
| `description` | text | |
| `tier` | template_tier, default `free` | |
| `coin_cost` | int, default 0 | **Tambahan** koin di atas biaya undangan |
| `component_key` | text, unik | Memetakan ke komponen React di kode |
| `config_schema` | jsonb | Field yang bisa diedit (teks, tanggal, foto, bagian opsional) |
| `default_data` | jsonb | Nilai awal editor |
| `preview_image_url`, `demo_url` | text | |
| `is_active`, `is_featured` | boolean | |
| `badge` | text | Contoh: Baru, Terlaris |
| `sort_order` | int | |
| `created_at`, `updated_at` | timestamptz | |

Constraint: `tier = 'free'` harus `coin_cost = 0`; tier lain harus `coin_cost > 0`.

#### `template_categories`
PK gabungan `(template_id, category_id)`. Menghubungkan template ke kategori acara (satu template bisa cocok untuk beberapa kategori).

#### `music_library`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `title`, `artist` | text | |
| `storage_path`, `url` | text | Lokasi file di bucket `music-library` |
| `duration_seconds` | int | |
| `license_note` | text | Bukti lisensi atau bebas royalti |
| `is_active` | boolean | |
| `created_at` | timestamptz | |

#### `reserved_slugs`
`slug` (PK). Daftar slug yang tidak boleh dipakai undangan karena bentrok dengan rute aplikasi (`admin`, `api`, `dashboard`, `login`, dst.).

### 4.3 Undangan

#### `invitations`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `user_id` | uuid → `profiles`, default `auth.uid()` | Pemilik |
| `template_id` | uuid → `templates` | |
| `category_id` | uuid → `categories`, nullable | |
| `slug` | text, unik | Huruf kecil, angka, tanda hubung; 3 sampai 60 karakter (`^[a-z0-9]+(-[a-z0-9]+)*$`) |
| `title` | text | |
| `event_date` | timestamptz | Wajib diisi sebelum publish |
| `data` | jsonb | Isi undangan (nama, lokasi, susunan acara, dll.) |
| `cover_image_url` | text | Untuk Open Graph (preview WhatsApp) |
| `language` | text, default `id` | |
| `status` | invitation_status, default `draft` | **Tidak bisa diubah klien** |
| `paid_with` | invitation_paid_with | Diisi saat publish |
| `coins_spent` | int | Koin yang dipakai saat publish |
| `published_at`, `expires_at`, `ended_at`, `archived_at` | timestamptz | Siklus hidup |
| `suspended_at`, `suspended_reason` | timestamptz, text | Moderasi |
| `created_at`, `updated_at` | timestamptz | |

Kolom yang boleh diisi atau diubah klien: `template_id`, `category_id`, `slug`, `title`, `event_date`, `data`, `cover_image_url`, `language`.

Aturan yang dijaga trigger `invitations_guard` (untuk pengguna biasa; admin dikecualikan):

- Slug tidak boleh ada di `reserved_slugs`.
- Slug terkunci setelah undangan tidak lagi `draft`.
- Template terkunci setelah undangan tidak lagi `draft` (agar pembayaran premium tidak bisa dilewati).
- Undangan `suspended` tidak bisa diedit pemilik.
- Batas jumlah draft per pengguna (`max_drafts_per_user`).
- Bila `event_date` berubah pada undangan `published`, `expires_at` dihitung ulang.

#### `invitation_assets`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `invitation_id` | uuid → `invitations`, cascade | |
| `type` | asset_type | foto, musik, video, lainnya |
| `storage_path`, `url` | text | |
| `mime_type` | text | |
| `size_bytes` | bigint | |
| `sort_order` | int | |
| `created_at` | timestamptz | |

#### `guests` (P1: link personal tamu)
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `invitation_id` | uuid → `invitations`, cascade | |
| `name`, `phone` | text | |
| `code` | text, otomatis | Unik per undangan, dipakai untuk `?to=` |
| `created_at` | timestamptz | |

#### `rsvps`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `invitation_id` | uuid → `invitations`, cascade | |
| `guest_id` | uuid → `guests`, nullable | |
| `name` | text, 1 sampai 100 karakter | |
| `status` | rsvp_status | |
| `guest_count` | int, 1 sampai 20 | |
| `ip_hash` | text | Untuk rate limit atau deteksi spam |
| `created_at` | timestamptz | |

#### `wishes`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `invitation_id` | uuid → `invitations`, cascade | |
| `guest_id` | uuid → `guests`, nullable | |
| `name` | text, 1 sampai 100 karakter | |
| `message` | text, 1 sampai 1000 karakter | |
| `is_visible` | boolean, default true | Pemilik atau admin bisa menyembunyikan |
| `ip_hash` | text | |
| `created_at` | timestamptz | |

#### `invitation_view_stats`
PK `(invitation_id, day)`. Kolom `views` (int). Statistik kunjungan harian, diisi lewat `record_invitation_view()`.

### 4.4 Koin, Paket, Pesanan

#### `coin_packages`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `name` | text | |
| `coins` | int, > 0 | |
| `price_idr` | int, > 0 | |
| `badge` | text | Populer, Hemat |
| `sort_order`, `is_active` | int, boolean | |
| `created_at`, `updated_at` | timestamptz | |

Seed: Starter 5 koin Rp 50.000 · Populer 12 koin Rp 99.000 · Hemat 25 koin Rp 189.000 · Pro 60 koin Rp 399.000.

#### `vouchers` (P1)
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `code` | text | Unik (tidak peka huruf besar/kecil) |
| `type` | voucher_type | Diskon persen, diskon nominal, atau bonus koin |
| `value` | int, > 0 | Persen, rupiah, atau jumlah koin |
| `max_redemptions` | int | Null = tanpa batas |
| `per_user_limit` | int, default 1 | |
| `starts_at`, `ends_at` | timestamptz | |
| `applicable_packages` | uuid[] | Null = semua paket |
| `is_active` | boolean | |
| `created_at` | timestamptz | |

#### `orders`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `order_code` | text, unik, otomatis | Format `ORD-YYMMDD-XXXXXX` |
| `user_id` | uuid → `profiles` | |
| `package_id` | uuid → `coin_packages` | |
| `coins`, `bonus_coins` | int | **Snapshot** saat order dibuat |
| `amount_idr`, `discount_idr`, `total_idr` | int | Snapshot; constraint `total = amount - discount` |
| `voucher_id` | uuid → `vouchers` | |
| `status` | order_status, default `pending` | |
| `gateway`, `gateway_ref` | text | `midtrans` atau `xendit`; unik per pasangan bila terisi |
| `payment_method`, `payment_url` | text | |
| `expires_at`, `paid_at` | timestamptz | |
| `created_at`, `updated_at` | timestamptz | |

Harga dan jumlah koin disimpan sebagai snapshot, jadi mengubah harga paket tidak mengubah pesanan lama.

#### `voucher_redemptions`
`id`, `voucher_id`, `user_id`, `order_id` (unik), `created_at`. Diisi saat pesanan dibayar.

#### `payment_events`
Event webhook mentah dari payment gateway, untuk idempotensi dan audit.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `order_id` | uuid → `orders`, nullable | |
| `gateway`, `event_id` | text | Pasangan unik, mencegah event diproses dua kali |
| `payload` | jsonb | Isi webhook mentah |
| `signature_valid` | boolean | Hasil verifikasi tanda tangan |
| `processed`, `processed_at` | boolean, timestamptz | |
| `error` | text | |
| `received_at` | timestamptz | |

#### `coin_ledger` (append-only)
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | bigint, PK, identity | |
| `user_id` | uuid → `profiles`, `ON DELETE RESTRICT` | |
| `type` | ledger_type | |
| `amount` | int, ≠ 0 | Positif = masuk, negatif = keluar |
| `balance_after` | int, ≥ 0 | Saldo setelah transaksi |
| `idempotency_key` | text, unik | Mencegah transaksi ganda |
| `order_id` | uuid → `orders` | |
| `invitation_id` | uuid | Sengaja **tanpa FK** agar ledger tidak ikut berubah saat undangan dihapus |
| `note` | text | |
| `created_by` | uuid | Pengguna atau admin pelaku |
| `created_at` | timestamptz | |

Aturan tanda: `purchase` dan `bonus` harus positif; `spend` dan `refund` harus negatif; `admin_adjust` bebas.

Format `idempotency_key`:

| Peristiwa | Key |
|---|---|
| Pembelian | `purchase:<order_id>` |
| Bonus koin | `bonus:<order_id>` |
| Publish undangan | `publish:<invitation_id>` |
| Perpanjang | `extend:<request_id>` |
| Penyesuaian admin | `adjust:<adjustment_id>` |
| Refund | `refund:<refund_id>` |

### 4.5 Refund, Penyesuaian, Moderasi, Audit

#### `refunds`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `order_id` | uuid → `orders` | Hanya satu refund terbuka (`requested` atau `approved`) per pesanan |
| `amount_idr`, `coins` | int | |
| `reason` | text | |
| `status` | refund_status | |
| `requested_by`, `approved_by` | uuid → `profiles` | |
| `gateway_refund_ref` | text | |
| `processed_at` | timestamptz | |
| `created_at`, `updated_at` | timestamptz | |

#### `coin_adjustments`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `user_id` | uuid → `profiles` | |
| `amount` | int, ≠ 0 | |
| `reason` | text | Wajib (minimal 5 karakter di fungsi) |
| `status` | adjustment_status | |
| `requested_by`, `approved_by` | uuid → `profiles` | |
| `ledger_id` | bigint → `coin_ledger` | Terisi setelah diterapkan |
| `note` | text | |
| `created_at`, `decided_at` | timestamptz | |

#### `content_reports`
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | uuid, PK | |
| `invitation_id` | uuid → `invitations`, cascade | |
| `reporter_contact` | text | Opsional |
| `reason` | text, 5 sampai 1000 karakter | |
| `status` | report_status, default `new` | |
| `handled_by`, `handled_at`, `note` | | Diisi admin |
| `ip_hash` | text | |
| `created_at` | timestamptz | |

#### `audit_logs` (append-only)
| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | bigint, PK, identity | |
| `actor_id` | uuid | Admin pelaku (null untuk sistem) |
| `action` | text | Contoh: `coin_adjustment_requested`, `UPDATE` |
| `target_type`, `target_id` | text | Tabel dan id sasaran |
| `before`, `after` | jsonb | Nilai sebelum dan sesudah |
| `reason` | text | |
| `ip` | inet | Opsional, diisi dari aplikasi |
| `created_at` | timestamptz | |

Audit otomatis lewat trigger untuk perubahan di: `templates`, `categories`, `coin_packages`, `vouchers`, `app_settings`, `admin_users`.

---

## 5. Fungsi (RPC)

### 5.1 Dipanggil pengguna

| Fungsi | Pemanggil | Fungsi |
|---|---|---|
| `publish_invitation(p_invitation_id uuid)` → jsonb | pengguna login | Menerbitkan draft. Memakai kuota gratis atau koin, mengisi `published_at`, `expires_at`, `paid_with`, `coins_spent`. |
| `extend_invitation(p_invitation_id uuid, p_request_id uuid)` → jsonb | pengguna login | Perpanjang masa aktif (default 2 koin untuk 6 bulan). `p_request_id` dikirim klien agar klik ganda tidak memotong koin dua kali. |
| `get_public_invitation(p_slug text)` → jsonb | publik | Data lengkap undangan berstatus `published` atau `ended` beserta template dan aset, untuk render halaman `/[slug]`. |
| `record_invitation_view(p_invitation_id uuid)` | publik | Menambah hitungan kunjungan harian (hanya undangan `published`). |

**Aturan biaya publish:**

| Kondisi | Biaya |
|---|---|
| Kuota gratis masih ada, template gratis | 0 koin (`free_quota`) |
| Kuota gratis masih ada, template premium | koin tambahan template saja (`free_quota_and_coins`) |
| Kuota gratis habis, template gratis | 5 koin (`coins`) |
| Kuota gratis habis, template premium | 5 koin + koin tambahan template (`coins`) |

Prasyarat publish: status `draft`, `event_date` terisi, akun `active`, template aktif, mode pemeliharaan mati. Bila koin kurang, seluruh transaksi dibatalkan (kuota gratis tidak ikut terpakai).

### 5.2 Dipanggil admin (dicek `is_admin()` di dalam fungsi)

| Fungsi | Peran | Fungsi |
|---|---|---|
| `admin_request_coin_adjustment(user, amount, reason)` | operations, finance, support, super_admin | Jumlah ≤ ambang (default 5) langsung berlaku; di atasnya berstatus `pending`. Alasan wajib. |
| `admin_decide_coin_adjustment(id, approve, note)` | super_admin | Setujui atau tolak. Peminta tidak boleh menyetujui sendiri bila `allow_self_approval = false`. |
| `admin_create_refund(order, reason)` | finance, support, operations | Mengajukan refund untuk pesanan `paid`. |
| `admin_decide_refund(refund, approve, override_window)` | finance (override: super_admin) | Menyetujui: mengurangi koin lewat ledger, pesanan menjadi `refunded`. Gagal bila koin sudah terpakai atau melewati batas hari. |
| `admin_set_invitation_status(id, status, reason)` | operations | Suspend, aktifkan, arsipkan, atau akhiri undangan. Alasan wajib. |
| `admin_set_user_status(user, status, reason)` | operations | Suspend atau aktifkan akun. |
| `admin_set_free_quota_used(user, value, reason)` | super_admin | Setel ulang kuota gratis. Tercatat di audit. |

Semua fungsi admin menulis ke `audit_logs`.

### 5.3 Internal dan terjadwal (hanya `service_role`)

| Fungsi | Fungsi |
|---|---|
| `process_paid_order(order, payment_method, paid_at)` | Menandai pesanan `paid` dan mengkredit koin (dan bonus) ke ledger. Idempoten: aman dipanggil berulang untuk webhook ganda atau reprocess admin. |
| `expire_invitations()` | Undangan `published` yang lewat `expires_at` menjadi `ended`; `ended` lewat N hari menjadi `archived`; pesanan `pending` yang kedaluwarsa menjadi `expired`. Jadwalkan tiap jam. |
| `anonymize_account(user)` | Menghapus undangan beserta data turunannya dan mengosongkan data pribadi profil. Ledger dan pesanan tetap. |
| `apply_coin_ledger(...)` | Satu-satunya jalan mengubah saldo. Mengunci dompet, memeriksa idempotensi, memperbarui saldo, menulis ledger. **Tidak boleh dipanggil dari klien.** |
| `write_audit(...)` | Menulis audit log. |

### 5.4 Helper

`is_admin(allowed admin_role[])` · `owns_invitation(uuid)` · `is_invitation_published(uuid)` · `get_setting_int(key, default)` · `get_setting_bool(key, default)` · `set_updated_at()` · `prevent_mutation()` · `handle_new_user()` · `audit_row_change()` · `invitations_guard()`

`is_admin()`: tanpa argumen = semua admin aktif; `array[]::admin_role[]` = hanya super_admin; `array['finance']` = finance atau super_admin. Selalu mensyaratkan JWT `aal2` (MFA terverifikasi).

### 5.5 Kode error

Fungsi melempar exception dengan pesan berikut. Petakan ke pesan UI di aplikasi.

| Kode | Arti |
|---|---|
| `not_authenticated` | Belum login |
| `maintenance_mode` | Publish dan pembelian dimatikan sementara |
| `invitation_not_found` | Undangan tidak ada atau bukan milik pemanggil |
| `invalid_status` | Status tidak sesuai untuk aksi ini |
| `event_date_required` | Tanggal acara belum diisi |
| `account_suspended` | Akun ditangguhkan |
| `template_unavailable` | Template dinonaktifkan |
| `insufficient_coins` | Saldo koin tidak cukup |
| `wallet_not_found` | Dompet tidak ada |
| `order_not_found`, `order_not_payable`, `order_not_refundable` | Masalah status pesanan |
| `slug_reserved`, `slug_locked` | Slug dilarang atau terkunci setelah publish |
| `draft_limit_reached` | Batas draft tercapai |
| `invitation_suspended` | Undangan ditangguhkan, tidak bisa diedit |
| `template_locked` | Template tidak bisa diganti setelah publish |
| `forbidden` (SQLSTATE `42501`) | Tidak punya hak akses |
| `amount_must_not_be_zero`, `reason_required`, `invalid_value` | Input tidak valid |
| `adjustment_not_found`, `refund_not_found`, `user_not_found` | Data tidak ditemukan |
| `self_approval_not_allowed` | Peminta tidak boleh menyetujui sendiri |
| `refund_window_expired`, `override_requires_super_admin` | Aturan refund |

---

## 6. View

| View | Untuk | Isi |
|---|---|---|
| `v_invitation_stats` | Dashboard pengguna | Per undangan: total kunjungan, jumlah RSVP, total tamu hadir, jumlah ucapan. Mengikuti RLS pemanggil. |
| `v_coin_reconciliation` | Admin | Pengguna yang saldo dompetnya tidak sama dengan jumlah ledger. **Harus selalu kosong.** |
| `v_orders_missing_credit` | Admin | Pesanan `paid` yang koinnya belum masuk ledger. Proses ulang dengan `process_paid_order()`. |

---

## 7. Hak Akses dan RLS

Semua tabel memakai Row Level Security. Role `anon` ditutup total, lalu dibuka seperlunya.

### 7.1 Matriks akses

| Tabel | Publik (anon) | Pengguna login | Admin |
|---|---|---|---|
| `profiles` | tidak | baca milik sendiri; ubah `full_name`, `phone`, `avatar_url` | baca semua |
| `coin_wallets`, `coin_ledger`, `orders`, `voucher_redemptions` | tidak | baca milik sendiri | baca semua |
| `categories`, `templates`, `template_categories`, `music_library`, `coin_packages` | baca yang aktif | baca yang aktif | baca semua; ubah template, kategori, musik (content_manager, operations); ubah paket (super_admin) |
| `app_settings` | baca yang `is_public` | baca yang `is_public` | baca semua; ubah (super_admin) |
| `invitations` | tidak (pakai `get_public_invitation`) | baca, buat, ubah (kolom terbatas), hapus milik sendiri | baca semua; status lewat RPC |
| `invitation_assets`, `guests` | tidak | kelola milik sendiri | baca semua |
| `rsvps` | kirim ke undangan `published` | baca dan hapus milik sendiri | baca; hapus spam (operations) |
| `wishes` | kirim; baca yang terlihat | kirim; baca semua milik sendiri; sembunyikan dan hapus | baca; moderasi (operations) |
| `invitation_view_stats` | tidak | baca milik sendiri | baca |
| `content_reports` | kirim laporan | kirim laporan | baca; tangani (operations) |
| `vouchers` | tidak | tidak | baca; kelola (finance, operations) |
| `payment_events`, `audit_logs` | tidak | tidak | baca (finance, super_admin) |
| `refunds`, `coin_adjustments` | tidak | tidak | baca; tulis hanya lewat RPC (finance menandai refund `processed`) |
| `admin_users` | tidak | baca baris sendiri | baca; kelola (super_admin) |
| `reserved_slugs` | tidak | tidak | baca; kelola (operations) |

### 7.2 Hal yang tidak bisa dilakukan klien

- Mengubah `free_quota_used`, `status`, `paid_with`, `coins_spent`, atau `expires_at` secara langsung.
- Menulis ke `coin_wallets`, `coin_ledger`, `orders`, atau `payment_events`.
- Memanggil `apply_coin_ledger`, `process_paid_order`, `expire_invitations`, atau `anonymize_account`.

---

## 8. Storage

| Bucket | Publik | Batas ukuran | Tipe file | Akses tulis |
|---|---|---|---|---|
| `invitation-assets` | baca | 5 MB | jpeg, png, webp | Pemilik, hanya di folder `{user_id}/...` |
| `music-library` | baca | 10 MB | mp3, mp4, ogg | Admin (content_manager, operations) |
| `template-previews` | baca | 5 MB | jpeg, png, webp | Admin (content_manager, operations) |

Path aset pengguna: `invitation-assets/{user_id}/{invitation_id}/{nama-file}`. Kompresi ke WebP dilakukan di aplikasi sebelum atau saat unggah.

---

## 9. Alur Utama

### 9.1 Pendaftaran
1. Pengguna mendaftar lewat Supabase Auth.
2. Trigger `on_auth_user_created` membuat baris `profiles` dan `coin_wallets` (saldo 0).

### 9.2 Membuat dan menerbitkan undangan
1. Klien `INSERT` ke `invitations` (status `draft`). Slug dicek unik, format, dan terlarang.
2. Klien mengedit `data`, mengunggah aset, mengisi `event_date`.
3. Klien memanggil `publish_invitation(id)`.
4. Fungsi mengunci undangan dan profil, menghitung biaya, memotong koin lewat `apply_coin_ledger`, menaikkan `free_quota_used` bila memakai kuota, lalu mengubah status menjadi `published`.
5. Bila saldo kurang, hasilnya error `insufficient_coins` dan klien mengarahkan pengguna ke halaman beli koin tanpa kehilangan draft.

### 9.3 Pembelian koin
1. Server membuat baris `orders` (status `pending`) dengan snapshot paket, lalu meminta token pembayaran ke gateway dan menyimpan `gateway_ref`.
2. Pengguna membayar.
3. Gateway mengirim webhook. Server memverifikasi tanda tangan, menyimpan ke `payment_events` (unik per `gateway + event_id`).
4. Server memanggil `process_paid_order(order_id)` dengan `service_role`.
5. Fungsi menandai pesanan `paid` dan menulis ledger `purchase` (dan `bonus` bila ada). Pemanggilan ulang tidak menggandakan koin.
6. Koin hanya bertambah dari webhook yang valid, bukan dari halaman sukses di browser.

### 9.4 Refund
1. `admin_create_refund` (status `requested`).
2. `admin_decide_refund(approve = true)` memeriksa batas 7 hari dan koin belum terpakai, mengurangi koin lewat ledger `refund`, dan mengubah pesanan menjadi `refunded`.
3. Server memproses pengembalian dana di gateway, lalu finance menandai refund `processed` dan mengisi `gateway_refund_ref`.

### 9.5 Penyesuaian koin manual
1. `admin_request_coin_adjustment`: jumlah ≤ 5 langsung berlaku.
2. Jumlah > 5 berstatus `pending` sampai `admin_decide_coin_adjustment` oleh super_admin.
3. Setiap langkah tercatat di `audit_logs`.

### 9.6 Siklus hidup undangan

```mermaid
stateDiagram-v2
    [*] --> draft
    draft --> published: publish_invitation()
    published --> ended: expire_invitations() (lewat expires_at)
    ended --> published: extend_invitation()
    published --> published: extend_invitation()
    ended --> archived: expire_invitations() (setelah 90 hari)
    published --> suspended: admin_set_invitation_status
    ended --> suspended: admin_set_invitation_status
    suspended --> published: admin_set_invitation_status
    archived --> [*]
```

---

## 10. Indeks Penting

| Tabel | Indeks | Tujuan |
|---|---|---|
| `invitations` | unik `slug` | Lookup halaman publik |
| `invitations` | `(user_id, created_at desc)` | Daftar undangan di dashboard |
| `invitations` | `(status, expires_at)` | Job kedaluwarsa |
| `coin_ledger` | `(user_id, created_at desc)` | Riwayat koin |
| `orders` | `(user_id, created_at desc)`, `(status, created_at)` | Riwayat dan job pesanan |
| `orders` | unik `(gateway, gateway_ref)` | Cegah referensi gateway ganda |
| `payment_events` | unik `(gateway, event_id)` | Idempotensi webhook |
| `rsvps`, `wishes` | `(invitation_id, created_at desc)` | Daftar tamu dan ucapan |
| `content_reports` | `(status, created_at)` | Antrean moderasi |
| `audit_logs` | `(created_at desc)`, `(actor_id, created_at desc)`, `(target_type, target_id)` | Penelusuran audit |

---

## 11. Catatan Operasional

- Jalankan `schema.sql` sekali pada database baru.
- Aktifkan MFA untuk akun admin sebelum mencoba dashboard admin; tanpa `aal2`, semua fungsi admin menolak.
- Buat akun admin pertama dengan insert manual ke `admin_users` (contoh ada di akhir `schema.sql`).
- Aktifkan `pg_cron` dan jadwalkan `expire_invitations()` tiap jam.
- Template baru: tambahkan komponen React dengan `component_key` yang sama, lalu daftarkan lewat dashboard admin.
- Setelah skema berjalan, buat tipe TypeScript dengan `supabase gen types typescript`.
- Harga dan angka di seed bersifat awal; ubah lewat `app_settings` dan `coin_packages`, bukan di kode.
