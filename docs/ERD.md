# 📘 DOKUMEN SPESIFIKASI ARSITEKTUR BASIS DATA & ENTITY RELATIONSHIP DIAGRAM (ERD)
## SISTEM INTEGRASI PEMBAYARAN PAJAK KENDARAAN BERMOTOR (PKB) PROVINSI D.I. YOGYAKARTA
> **Pemerintah Daerah D.I. Yogyakarta — Dinas Komunikasi dan Informatika (Jogja Smart Service / JSS) × Badan Pengelola Keuangan dan Aset Daerah (BPKAD / Samsat DIY) × Bank BPD DIY**  
> **Basis Rujukan**: Kontrak API & Skema Optimal `docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md` (v1.0) & Live Payload Tracing Antarmuka `prototype_mobile_pkb.html` (Executive UI v2.0)  
> **Standar Basis Data**: PostgreSQL 16+ (Clean Architecture, Normalisasi 3NF, Kedaulatan Data 3 Pihak, Kepatuhan UU PDP No. 27/2022, Standardisasi Atribut Domain Bahasa Indonesia & Konvensi Sistem `is_*` / Timestamps `TIMESTAMPTZ`)

---

## 1. Informasi Dokumen & Prinsip Arsitektur

| Field | Keterangan |
|---|---|
| **Judul Dokumen** | Spesifikasi Arsitektur Basis Data & ERD Sistem Integrasi Pembayaran Pajak Kendaraan Bermotor (PKB) JSS × Samsat DIY × Bank BPD DIY |
| **Versi Dokumen** | `1.0.0` (Canonical Baseline — Skema Optimal *Kominfo-as-Portal / Samsat-Orchestrated Chain*) |
| **Target Pengguna** | Tim Programmer Backend (Kominfo JSS, Samsat DIY, Bank BPD DIY), Database Administrator (DBA), Arsitek Keamanan & Tim Audit |
| **DBMS Target** | PostgreSQL 16+ dengan Connection Pool (`pgxpool` / PgBouncer Transaction Mode) & Ekstensi `pgcrypto` |
| **Total Tabel** | **27 Tabel** (Tergolong ke dalam **6 Kategori Prefiks Baku** & **6 Swimlane Alur Optimal**; Distribusi Kedaulatan: 4 Kominfo/JSS, 14 Samsat DIY, 2 Bank BPD DIY, 7 Infrastruktur Integrasi Bersama/Tereplikasi) |
| **Status Desain** | `APPROVED FOR IMPLEMENTATION` |

### 🏛️ Ringkasan Kedaulatan Data 3 Institusi (Data Sovereignty Breakdown)

| Institusi Pemilik | Peran Arsitektur | Jumlah Tabel | Daftar Tabel Otoritatif |
|---|---|---:|---|
| **`KOMINFO/JSS`** | Portal Warga, Identity Provider SSO, Server-Side Encrypted Session, Read-Only Webhook Consumer *(Bukan PJP)* | **4** | `ms_akun_warga_jss`, `sys_sesi_jss`, `trx_transaksi_jss`, `trx_notifikasi_warga_jss` |
| **`SAMSAT DIY`** | *Single Source of Truth* Pajak, FIFO Biller, Atomic Billing Lock Manager, Merchant Resmi Pemda DIY, Penerbit NTPN & e-SKKP, Rekonsiliasi EOD | **14** | `ref_komponen_pajak`, `ref_status_pajak_tahunan`, `ms_wajib_pajak_samsat`, `ms_kendaraan_samsat`, `cfg_parameter_biller_samsat`, `trx_tagihan_pajak_tahunan`, `trx_rincian_komponen_tagihan`, `trx_billing_samsat`, `trx_billing_item_tahun`, `trx_eskkp_dokumen`, `trx_rekonsiliasi_eod`, `trx_detail_rekonsiliasi_eod`, `log_transisi_status_billing`, `log_eksekusi_cron_unlock` |
| **`BPD DIY`** | Pemilik Kebenaran Finansial, Dynamic QRIS ASPI Acquirer, Core Banking Settlement RKUD Pemda DIY, Publisher Laporan EOD | **2** | `ms_merchant_bpd`, `trx_qris_bpd` |
| **`SHARED/INFRA`** | Referensi Global, Keamanan mTLS/HMAC, Guard Idempotency, Transactional Webhook Outbox/DLQ & Jejak Audit API *(direplikasi pada klaster masing-masing pihak)* | **7** | `ref_institusi`, `ref_status_transaksi`, `sys_kredensial_integrasi`, `sys_kunci_idempotensi`, `cfg_kebijakan_integrasi`, `trx_antrean_webhook`, `log_jejak_api` |
| **TOTAL** | **Ekosistem Terpadu PKB Pemda DIY** | **27** | **100% Tercakup di Diagram Mermaid, Kamus Data, Skrip DDL & Matriks Ketertelusuran** |

---

### 🎯 12 Keputusan Kunci Desain Basis Data (Design Principles):

1. **Kedaulatan Data 3 Pihak (*3-Party Data Sovereignty*) & Kepatuhan Regulasi Bank Indonesia**:
   - **Kominfo (JSS) = Portal, Bukan Orchestrator & Bukan PJP**: Hanya mengelola identitas warga (`ms_akun_warga_jss`), sesi terenkripsi (`sys_sesi_jss`), cermin transaksi lokal (`trx_transaksi_jss`), dan notifikasi push (`trx_notifikasi_warga_jss`). Kominfo **tidak pernah** menghubungi Bank BPD DIY secara langsung, tidak menghitung tagihan, dan tidak mengubah status pajak menjadi `PAID`/`SETTLED` tanpa konfirmasi webhook terverifikasi dari Samsat DIY.
   - **Samsat DIY (BPKAD) = *Single Source of Truth* Pajak & Merchant Resmi Pemda DIY**: Pemilik otoritatif master wajib pajak, kendaraan, ledger ketetapan tahunan, aturan FIFO, penguncian billing (*distributed lock*), penerbitan NTPN/e-SKKP, dan orkestrasi webhook berantai. Samsat bertindak sebagai Merchant resmi BPD DIY (`merchant_id = 'BPD-DIY-SAMSAT-01'`, `NMID = 'ID1020039281920'`).
   - **Bank BPD DIY = Pemilik Kebenaran Finansial**: Pemilik eksklusif mesin Dynamic QRIS ASPI (`trx_qris_bpd`), settlement dana ke Rekening Kas Umum Daerah (RKUD) Pemda DIY, pengiriman *single webhook* ke Samsat, serta penerbitan Laporan Harian EOD.
   - **Penerapan Fisik vs Logis**: Pada produksi, masing-masing institusi mengoperasikan klaster/skema PostgreSQL terisolasi (`kominfo_jss`, `samsat_diy`, `bpd_diy`) di mana relasi lintas-institusi disinkronkan melalui *correlation key* kanonis (`trx_kominfo_id`, `billing_samsat_id`, `bpd_trx_id`, `ntpn`) via REST mTLS & Webhook HMAC. Pada dokumen ERD & Skrip DDL terpadu ini, tabel-tabel disusun secara topologis tanpa *circular foreign key* agar skrip DDL dapat dieksekusi utuh dari atas ke bawah untuk validasi arsitektur end-to-end.

2. **Kepatuhan Mutlak UU PDP No. 27/2022 untuk Perlindungan Data NIK**:
   - NIK merupakan data pribadi spesifik/sensitif yang **dilarang keras** disimpan dalam bentuk *plaintext* pada JWT klien, parameter URL yang tercatat di log, payload trace, maupun kolom teks biasa tanpa proteksi.
   - Pola tiga kolom keamanan diterapkan pada `ms_akun_warga_jss` dan `ms_wajib_pajak_samsat`:
     1. `nik_encrypted BYTEA NOT NULL`: Ciphertext enkripsi *at-rest* **AES-256** (kunci dikelola di Secrets Manager/KMS).
     2. `nik_hash TEXT UNIQUE NOT NULL`: *Deterministic blind index* (HMAC-SHA256 dengan *server-side pepper*) untuk pencarian cepat terindeks B-tree tanpa dekripsi tabel penuh.
     3. `nik_masked TEXT NOT NULL`: Representasi tersamar permanen berpola ketat `^[0-9]{6}\*{6}[0-9]{4}$` (contoh wajib: `347101******0002`) untuk tampilan UI, e-SKKP, dan audit log.
   - Pada `sys_sesi_jss`, NIK terenkripsi terikat pada TTL sesi *server-side* (`HttpOnly`, `Secure`, `SameSite=Strict`) dan dihapus otomatis ketika sesi berakhir.

3. **Penegakan Aturan FIFO (*First In, First Out*) & Normalisasi 3NF Rincian Komponen Pajak**:
   - Wajib pajak tidak diperbolehkan melompati tahun pajak tertunggak (misal: membayar 2026 tanpa melunasi 2025). Ledger ketetapan pajak per tahun (`trx_tagihan_pajak_tahunan`) mengurutkan tagihan belum lunas (`TERTUNGGAK`, `BERJALAN`) secara sekuensial berdasarkan `tahun_pajak ASC` dan menggabungkannya dalam satu kode billing akumulasi melalui tabel pivot `trx_billing_item_tahun` (`urutan_fifo = 1, 2, ...`).
   - Rincian biaya dinormalisasi ke tabel `trx_rincian_komponen_tagihan` yang merujuk pada `ref_komponen_pajak` (`PKB`, `SWDKLLJ`, `PNBP_STNK`) dengan pemisahan eksplisit `nominal_pokok` dan `nominal_denda` (serta kolom *generated stored* `nominal_jumlah = nominal_pokok + nominal_denda`). Pemisahan ini secara tepat memenuhi kebutuhan tabel keuangan e-SKKP (`prototype_mobile_pkb.html`: Denda PKB Rp 40.000 + Denda SWDKLLJ Rp 10.000 = `denda_akumulasi` Rp 50.000) sekaligus tetap fleksibel bila di masa depan regulasi daerah menambahkan komponen baru tanpa perubahan DDL (*zero-migration extensibility*).
   - **Zero-Hallucination API Note**: Komponen **Opsen PKB** tidak tercantum pada spesifikasi Blueprint maupun Prototype saat ini sehingga tidak difabrikasi pada pemetaan payload JSS; **Biaya Admin Kanal JSS** bernilai eksplisit `Rp 0.00` (`Bebas Biaya Admin Kanal JSS`).

4. **Penguncian Tagihan Atomik (`BILLING_LOCKED`) & Pencegahan *Double-Payment* di Tingkat Mesin Basis Data**:
   - Untuk mencegah pembayaran ganda dari kanal berbeda (JSS, loket Samsat fisik, ATM, maupun klik berulang), PostgreSQL menegakkan **Partial Unique Index** pada `trx_billing_samsat`:
     `CREATE UNIQUE INDEX uq_trx_billing_samsat_active_lock ON trx_billing_samsat (id_kendaraan) WHERE status_transaksi IN ('BILLING_LOCKED', 'QRIS_GENERATED');`
   - Setiap upaya pembuatan billing kedua saat lock masih aktif akan ditolak secara atomik oleh PostgreSQL (`SQLSTATE 23505`) dan diterjemahkan layanan Samsat menjadi respons resmi `HTTP 409 Conflict { existing_billing_id, expired_at }`.
   - Dilengkapi kolom *optimistic locking* (`lock_version`) untuk mencegah *race condition* antara kedatangan webhook BPD, pembatalan manual (`DELETE /api/v2/billing/{id}`), dan eksekusi cron *auto-unlock*.

5. **Penegakan Formal State Machine 9 Status via Tabel Referensi & Trigger Basis Data**:
   - Seluruh institusi mengacu pada satu daftar 9 status resmi di `ref_status_transaksi` (`INITIATED`, `BILLING_LOCKED`, `QRIS_GENERATED`, `PAID`, `SETTLED`, `EXPIRED`, `CANCELLED`, `PAID_PENDING_SETTLE`, `MANUAL_REVIEW`).
   - Trigger basis data `trg_trx_billing_samsat_state_guard` (`BEFORE UPDATE OF status_transaksi`) memvalidasi setiap transisi status secara deterministik di PostgreSQL mengikuti 11 panah resmi Blueprint §4 sehingga transisi ilegal mustahil terjadi, dan setiap perpindahan status terekam *append-only* pada `log_transisi_status_billing`. Status `MANUAL_REVIEW` bersifat *ops-terminal* (`is_terminal = TRUE`) dalam mesin status otomatis Blueprint §4, di mana tindak lanjut penyelesaian operasionalnya dilacak pada `trx_detail_rekonsiliasi_eod.status_investigasi = 'RESOLVED_OPS'`.
   - **Catatan Rekonsiliasi Kontrak Wire vs Internal State**: Sesuai Blueprint §5.3 & §6.3.C serta `prototype_mobile_pkb.html`, respons sinkron `200 OK` dari `POST /api/v2/billing/create` mengembalikan field JSON `"status": "BILLING_LOCKED"` sebagai penanda kunci aktif, sementara state internal Samsat & Kominfo setelah menerima `qr_string` dari BPD langsung bertransisi dari `BILLING_LOCKED` ke `QRIS_GENERATED`.

6. **Integrasi Dynamic QRIS Standar ASPI & TTL Otomatis 15 Menit**:
   - Tabel `trx_qris_bpd` menyimpan payload EMVCo Dynamic QRIS (`qr_string`), `merchant_id`, `expired_minutes = 15`, `expired_at`, status inquiry (`UNPAID`, `PAID`, `EXPIRED`), status webhook BPD (`SUCCESS`), serta referensi settlement perbankan (`ref_number`, `paid_at`).
   - Samsat menjalankan Scheduler Cron setiap 1 menit (`log_eksekusi_cron_unlock`) yang memanfaatkan **Partial Index** `idx_trx_billing_samsat_expired_cron` pada `trx_billing_samsat(expired_at) WHERE status_transaksi IN ('BILLING_LOCKED', 'QRIS_GENERATED')` untuk melakukan verifikasi akhir status BPD (mencegah *premature expire*) lalu melepaskan lock kedaluwarsa secara efisien tanpa *full table scan*.

7. **Keamanan Berlapis 5 Lapisan (*Defense-in-Depth*) & Idempotency Guard Kanonis**:
   - Tabel `sys_kredensial_integrasi` menyimpan sidik jari sertifikat mTLS (`mtls_cert_fingerprint`), hash API Key (`api_key_hash`), referensi path Secrets Manager untuk HMAC Secret Key per pasangan institusi (`hmac_secret_vault_ref` — **bukan** nilai rahasia *plaintext*), daftar IP Whitelist (`allowed_ip_cidrs`), serta jendela anti-replay (`300` detik / 5 menit).
   - Tabel `sys_kunci_idempotensi` mengunci duplikasi permintaan lintas seluruh tahap kanonis Blueprint §6.2 sekaligus memisahkan scope event webhook (`WEBHOOK_SAMSAT_TO_KOMINFO` vs `WEBHOOK_BILLING_EXPIRED` yang sama-sama menggunakan `billing_samsat_id`) melalui `UNIQUE (id_institusi_penerima, tahap_integrasi, idempotency_key)` sehingga tidak terjadi bentrokan kunci antar-event dan *double webhook* mengembalikan `HTTP 200 OK` secara idempoten tanpa *double settlement*.

8. **Antrean Webhook Asinkron Non-Blocking (`SKIP LOCKED`), Exponential Backoff & DLQ**:
   - Tabel `trx_antrean_webhook` menerapkan pola *Transactional Outbox & Retry Queue* yang dioptimalkan untuk konkurensi tinggi menggunakan `SELECT ... FOR UPDATE SKIP LOCKED` dan **Partial Index** pada `(next_retry_at, created_at) WHERE status_antrean IN ('PENDING', 'RETRYING')`.
   - Mendukung kebijakan retry Blueprint §7.2: 5× *exponential backoff* (`2, 4, 8, 16, 32` detik) untuk `payment-notification` & `payment-success`, 3× *exponential backoff* untuk `billing-expired`, eskalasi otomatis ke status `DLQ`, serta pelacakan SLA alert tim operasional `< 30 menit` (`ops_alerted_at`).

9. **Rekonsiliasi Harian EOD (*Self-Healing* Pukul 23:00 WIB)**:
   - Tabel `trx_rekonsiliasi_eod` dan `trx_detail_rekonsiliasi_eod` merekam hasil pencocokan harian laporan settlement BPD DIY (`GET /api/v1/eod-report?date=YYYY-MM-DD` / SFTP Terenkripsi) terhadap database Samsat DIY.
   - Memisahkan tiga klasifikasi hasil secara tegas: `MATCH` (bersih), `ORPHAN` (ada di BPD namun belum `SETTLED` di Samsat — beroperasi ketat di dalam State Machine Blueprint §4 karena cron 1-menit memverifikasi status BPD terlebih dahulu sebelum menandai `EXPIRED`, sehingga transaksi orphan pada `QRIS_GENERATED` / `PAID_PENDING_SETTLE` dapat di-*auto-settle* sebelum pukul 06:00 WIB untuk menerbitkan NTPN/e-SKKP & mengirim webhook ke Kominfo), dan `GHOST` (ada di Samsat namun tidak ada di BPD $\rightarrow$ wajib ditandai `MANUAL_REVIEW` dan diinvestigasi ops melalui `trx_detail_rekonsiliasi_eod`, **dilarang** *auto-settle*).

10. **Penerbitan Dokumen Sah Elektronik e-SKKP & Immutability Snapshot Hukum**:
    - Tabel `trx_eskkp_dokumen` menyimpan arsip permanen e-SKKP berkekuatan hukum penuh (UU ITE No. 1/2024 & Pergub DIY), mencakup `nomor_dokumen`, `ntpn`, rincian 6 komponen pokok & denda (`pkb_pokok`, `pkb_denda`, `swdkllj_pokok`, `swdkllj_denda`, `pnbp_pokok`, `pnbp_denda`), token verifikasi barcode kepolisian (`qr_verifikasi_token`), hash Tanda Tangan Elektronik (`tte_signature_hash`), dan `skkp_download_url`.
    - Kolom *snapshot* identitas kendaraan dan pemilik (`nopol_snapshot`, `nama_pemilik_snapshot`, `nik_masked_snapshot`, `merk_model_snapshot`) sengaja dibekukan pada saat penerbitan agar bukti hukum pelunasan masa lalu tidak pernah berubah meski kendaraan mengalami balik nama atau mutasi nopol di kemudian hari.

11. **Pemilihan Tipe Data PostgreSQL 16+ Presisi Tinggi & Indeks Komprehensif**:
    - **Moneter (`NUMERIC(15,2)`)**: Seluruh nominal rupiah (PKB, SWDKLLJ, PNBP, denda, akumulasi, amount QRIS, total e-SKKP) menggunakan `NUMERIC(15,2)` dengan `CHECK (>= 0)` — mematuhi ketiga standar (*postgresql-table-design*, *supabase-postgres-best-practices*, *database-schema-designer*), menghindari *floating-point rounding error* (`FLOAT`/`REAL`) dan jebakan lokalitas tipe `MONEY`, serta menampung nominal hingga Rp 9,99 Triliun dengan presisi desimal akuntansi RKUD yang eksak.
    - **Teks (`TEXT` + `CHECK`)**: Menggunakan `TEXT` disertai `CHECK (LENGTH(col) <= n)` / `CHECK (col IN (...))` / regex alih-alih `VARCHAR(n)` arbitrer.
    - **Waktu (`TIMESTAMPTZ` & `DATE`)**: Seluruh timestamp sistem menggunakan `TIMESTAMPTZ` (UTC-aware); tanggal jatuh tempo dan masa pajak menggunakan `DATE`.
    - **Kunci Primer & Indeks**: Kunci primer memakai `UUID` (`DEFAULT gen_random_uuid()`, direkomendasikan **UUIDv7** *time-ordered* dari lapisan aplikasi untuk mencegah fragmentasi B-tree pada tabel bervolume tinggi) atau natural key domain (`kode_status`, `id_jss`, `merchant_id`). **100% kolom Foreign Key memiliki indeks B-tree eksplisit**, ditambah indeks GIN untuk `JSONB` dan BRIN untuk log *time-series* `log_*`.

12. **Taksonomi 6 Prefiks Baku, Konvensi Penamaan Hibrida & Immutability Log Audit**:
    - **6 Prefiks Wajib (`ErdCanvasPage`)**: `ref_` (Referensi), `ms_` (Master Data), `sys_` (Sistem/Sesi/Keamanan), `cfg_` (Konfigurasi Kebijakan & Biller), `trx_` (Transaksi, Billing, QRIS, Webhook, e-SKKP, Rekonsiliasi), `log_` (Log Audit *Append-Only*).
    - **Konvensi Penamaan Hibrida**: Atribut domain bisnis menggunakan **Bahasa Indonesia baku** selaras kontrak JSS/Samsat (`nopol`, `nama_pemilik`, `tahun_pajak`, `jatuh_tempo`, `masa_pajak_baru`, `nominal_pokok`, `nominal_denda`, `ntpn`), sedangkan atribut teknis/sistem menggunakan **konvensi standar Bahasa Inggris** (`is_*`, `created_at`, `updated_at`, `locked_at`, `expired_at`, `paid_at`, `settled_at`, `idempotency_key`, `request_id`, `source_ip`, `latency_ms`, `lock_version`).
    - Seluruh tabel `log_*` dilindungi trigger `fn_prevent_log_mutation()` (`BEFORE UPDATE OR DELETE`) sehingga bersifat *strictly append-only* (anti-tamper).

---

## 2. Diagram Hubungan Entitas Global (Mermaid ERD)

```mermaid
erDiagram
    %% ==========================================
    %% 1. TABEL REFERENSI (ref_)
    %% ==========================================
    ref_institusi {
        uuid id PK
        text kode_institusi UK
        text nama_institusi
        text peran_arsitektur
        boolean is_pjp_berizin_bi
        boolean is_active
        timestamptz created_at
    }

    ref_status_transaksi {
        text kode_status PK
        text label_status
        integer urutan_tahap
        boolean is_active_lock
        boolean is_terminal
        text aktor_berwenang
        text deskripsi
        timestamptz created_at
    }

    ref_komponen_pajak {
        text kode_komponen PK
        text nama_komponen
        text instansi_penerima
        integer urutan_tampilan
        boolean is_wajib_tahunan
        boolean is_active
        timestamptz created_at
    }

    ref_status_pajak_tahunan {
        text kode_status PK
        text label_status
        boolean is_unpaid
        integer urutan_fifo
        text deskripsi
        timestamptz created_at
    }

    %% ==========================================
    %% 2. TABEL DATA INDUK (ms_)
    %% ==========================================
    ms_akun_warga_jss {
        text id_jss PK
        bytea nik_encrypted
        text nik_hash UK
        text nik_masked
        text nama_lengkap
        text inisial_avatar
        text unit_portal
        boolean is_nik_verified
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    ms_wajib_pajak_samsat {
        uuid id PK
        bytea nik_encrypted
        text nik_hash UK
        text nik_masked
        text nama_pemilik
        text alamat_domisili
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    ms_kendaraan_samsat {
        uuid id PK
        uuid id_wajib_pajak FK
        text nopol UK
        text nopol_normalized UK
        text merk
        text tipe
        integer tahun_rakit
        text no_rangka UK
        text no_mesin UK
        date masa_pajak
        text status_tagihan
        integer jumlah_tahun_menunggak
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    ms_merchant_bpd {
        text merchant_id PK
        uuid id_institusi FK
        text nmid UK
        text nama_merchant
        text nama_tampilan_qris
        text pjp_nama
        text nomor_rekening_rkud
        integer qris_ttl_menit_default
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    %% ==========================================
    %% 3. TABEL SISTEM, SESI & KEAMANAN (sys_)
    %% ==========================================
    sys_sesi_jss {
        text session_id_hash PK
        text id_jss FK
        bytea nik_encrypted_session
        inet ip_address
        text user_agent
        boolean is_revoked
        timestamptz expires_at
        timestamptz created_at
        timestamptz last_accessed_at
    }

    sys_kredensial_integrasi {
        uuid id PK
        uuid id_institusi_pengirim FK
        uuid id_institusi_penerima FK
        text api_key_hash UK
        text hmac_secret_vault_ref
        text mtls_cert_fingerprint
        jsonb allowed_ip_cidrs
        integer anti_replay_window_detik
        boolean is_active
        timestamptz expired_at
        timestamptz created_at
        timestamptz updated_at
    }

    sys_kunci_idempotensi {
        uuid id PK
        uuid id_institusi_penerima FK
        text tahap_integrasi
        text idempotency_key
        text request_hash_sha256
        integer response_status_code
        jsonb response_snapshot
        text status_proses
        timestamptz expires_at
        timestamptz created_at
        timestamptz updated_at
    }

    %% ==========================================
    %% 4. TABEL KONFIGURASI INTEGRASI & BILLER (cfg_)
    %% ==========================================
    cfg_kebijakan_integrasi {
        uuid id PK
        text kode_kebijakan UK
        uuid id_institusi_pengirim FK
        uuid id_institusi_penerima FK
        text endpoint_path
        text http_method
        text api_version
        integer timeout_detik
        integer max_retry
        text strategi_retry
        integer backoff_awal_detik
        boolean is_idempotent
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    cfg_parameter_biller_samsat {
        uuid id PK
        uuid id_institusi FK
        text kode_konfigurasi UK
        boolean is_fifo_enforced
        boolean is_akumulasi_multi_tahun
        integer billing_ttl_menit
        integer cron_unlock_interval_detik
        time eod_recon_jam_wib
        time sla_orphan_resolve_jam_wib
        numeric biaya_admin_kanal_jss
        integer dlq_alert_sla_menit
        text dasar_hukum_eskkp
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    %% ==========================================
    %% 5. TABEL TRANSAKSI & OPERASIONAL (trx_)
    %% ==========================================
    trx_tagihan_pajak_tahunan {
        uuid id PK
        uuid id_kendaraan FK
        integer tahun_pajak
        text status_pajak FK
        date jatuh_tempo
        date masa_pajak_berakhir
        integer bulan_tunggakan
        numeric nominal_subtotal
        date tanggal_bayar
        text ntpn
        timestamptz created_at
        timestamptz updated_at
    }

    trx_rincian_komponen_tagihan {
        uuid id PK
        uuid id_tagihan_tahunan FK
        text kode_komponen FK
        numeric nominal_pokok
        numeric nominal_denda
        numeric nominal_jumlah
        timestamptz created_at
        timestamptz updated_at
    }

    trx_transaksi_jss {
        uuid id PK
        text trx_kominfo_id UK
        text id_jss FK
        text nopol
        text periode_label
        numeric total_nominal
        text status_transaksi FK
        text billing_samsat_id
        text qr_string
        timestamptz expired_at
        text ntpn
        date masa_pajak_baru
        text skkp_download_url
        timestamptz settled_at
        timestamptz created_at
        timestamptz updated_at
    }

    trx_billing_samsat {
        uuid id PK
        text billing_samsat_id UK
        text trx_kominfo_id FK
        uuid id_kendaraan FK
        uuid id_wajib_pajak FK
        uuid id_parameter_biller FK
        text periode_label
        numeric total_pkb_pokok
        numeric total_swdkllj_pokok
        numeric total_pnbp
        numeric total_denda_pkb
        numeric total_denda_swdkllj
        numeric total_denda_akumulasi
        numeric biaya_admin
        numeric total_nominal
        date masa_pajak_baru
        text status_transaksi FK
        timestamptz locked_at
        timestamptz expired_at
        text bpd_trx_id
        text bpd_ref_number
        timestamptz paid_at
        timestamptz settled_at
        timestamptz cancelled_at
        text alasan_pembatalan
        integer settlement_retry_count
        integer lock_version
        timestamptz created_at
        timestamptz updated_at
    }

    trx_billing_item_tahun {
        uuid id PK
        uuid id_billing_samsat FK
        uuid id_tagihan_tahunan FK
        integer tahun_pajak
        integer urutan_fifo
        numeric nominal_pokok_pkb
        numeric nominal_pokok_swdkllj
        numeric nominal_pnbp
        numeric nominal_denda_pkb
        numeric nominal_denda_swdkllj
        numeric nominal_subtotal
        timestamptz created_at
    }

    trx_qris_bpd {
        uuid id PK
        text bpd_trx_id UK
        text merchant_id FK
        text billing_samsat_id FK
        numeric amount
        text qr_string
        integer expired_minutes
        timestamptz expired_at
        text status_qris
        text status_webhook_bpd
        text ref_number
        text kanal_pembayaran
        timestamptz paid_at
        timestamptz created_at
        timestamptz updated_at
    }

    trx_antrean_webhook {
        uuid id PK
        uuid id_kebijakan FK
        uuid id_institusi_pengirim FK
        uuid id_institusi_penerima FK
        uuid id_billing_samsat FK
        text jenis_event
        text idempotency_key
        text target_endpoint
        jsonb payload_body
        text signature_hmac
        bigint header_timestamp_unix
        text status_antrean
        integer jumlah_percobaan
        integer max_percobaan
        timestamptz next_retry_at
        integer http_status_terakhir
        text ack_status_terakhir
        text error_terakhir
        timestamptz delivered_at
        timestamptz dlq_entered_at
        timestamptz ops_alerted_at
        timestamptz created_at
        timestamptz updated_at
    }

    trx_notifikasi_warga_jss {
        uuid id PK
        text id_jss FK
        uuid id_transaksi_jss FK
        text kanal_push
        text jenis_notifikasi
        text judul_notifikasi
        jsonb payload_push
        text status_kirim
        timestamptz sent_at
        timestamptz created_at
    }

    trx_eskkp_dokumen {
        uuid id PK
        uuid id_billing_samsat FK
        uuid id_kendaraan FK
        text nomor_dokumen UK
        text ntpn UK
        text nopol_snapshot
        text nama_pemilik_snapshot
        text nik_masked_snapshot
        text merk_model_snapshot
        text periode_pajak_label
        date masa_pajak_baru
        numeric pkb_pokok
        numeric pkb_denda
        numeric swdkllj_pokok
        numeric swdkllj_denda
        numeric pnbp_pokok
        numeric pnbp_denda
        numeric total_pelunasan
        text bank_persepsi
        text status_legalitas
        text qr_verifikasi_token UK
        text tte_signature_hash
        text skkp_download_url UK
        timestamptz issued_at
        timestamptz created_at
    }

    trx_rekonsiliasi_eod {
        uuid id PK
        text merchant_id FK
        date tanggal_rekonsiliasi UK
        text sumber_laporan_bpd
        text nama_berkas_atau_ref
        text checksum_laporan_sha256
        text status_batch
        integer total_transaksi_bpd
        integer total_transaksi_samsat
        integer jumlah_match
        integer jumlah_orphan_autosettled
        integer jumlah_ghost_manual_review
        numeric total_nominal_bpd
        numeric total_nominal_samsat
        timestamptz mulai_pada
        timestamptz selesai_pada
        timestamptz created_at
    }

    trx_detail_rekonsiliasi_eod {
        uuid id PK
        uuid id_rekonsiliasi_eod FK
        uuid id_billing_samsat FK
        text bpd_trx_id
        text billing_samsat_id_ref
        text bpd_ref_number
        numeric nominal_bpd
        numeric nominal_samsat
        text klasifikasi_hasil
        text tindakan_sistem
        text status_investigasi
        text catatan_exception
        timestamptz resolved_at
        timestamptz created_at
    }

    %% ==========================================
    %% 6. TABEL LOG AUDIT & JEJAK FORENSIK (log_)
    %% ==========================================
    log_transisi_status_billing {
        uuid id PK
        uuid id_billing_samsat FK
        text status_dari FK
        text status_ke FK
        text trigger_event
        uuid id_institusi_aktor FK
        boolean is_valid_transition
        text keterangan
        timestamptz created_at
    }

    log_jejak_api {
        uuid id PK
        text request_id
        uuid id_institusi_pengirim FK
        uuid id_institusi_penerima FK
        text http_method
        text endpoint_path
        text api_version
        text idempotency_key
        integer http_status_code
        integer latency_ms
        boolean is_mtls_verified
        boolean is_hmac_verified
        boolean is_replay_rejected
        inet source_ip
        jsonb request_payload_masked
        jsonb response_payload_masked
        text error_message
        timestamptz created_at
    }

    log_eksekusi_cron_unlock {
        uuid id PK
        uuid id_parameter_biller FK
        timestamptz mulai_pada
        timestamptz selesai_pada
        integer jumlah_billing_kedaluwarsa
        integer jumlah_lock_dilepas
        integer jumlah_webhook_expired_antre
        text status_eksekusi
        text error_message
        timestamptz created_at
    }

    %% ==========================================
    %% DEFINISI RELASI ANTAR ENTITAS
    %% ==========================================
    ref_institusi ||--o{ ms_merchant_bpd : "mendaftar_merchant_rkud"
    ref_institusi ||--o{ sys_kredensial_integrasi : "mengirim_kredensial"
    ref_institusi ||--o{ sys_kredensial_integrasi : "menerima_kredensial"
    ref_institusi ||--o{ sys_kunci_idempotensi : "menyimpan_idempotency"
    ref_institusi ||--o{ cfg_kebijakan_integrasi : "kebijakan_pengirim"
    ref_institusi ||--o{ cfg_kebijakan_integrasi : "kebijakan_penerima"
    ref_institusi ||--o{ cfg_parameter_biller_samsat : "memiliki_parameter_biller"
    ref_institusi ||--o{ trx_antrean_webhook : "mengirim_webhook"
    ref_institusi ||--o{ trx_antrean_webhook : "menerima_webhook"
    ref_institusi ||--o{ log_transisi_status_billing : "aktor_transisi"
    ref_institusi ||--o{ log_jejak_api : "pengirim_request_api"
    ref_institusi ||--o{ log_jejak_api : "penerima_request_api"

    ref_status_transaksi ||--o{ trx_transaksi_jss : "status_lokal_jss"
    ref_status_transaksi ||--o{ trx_billing_samsat : "status_resmi_billing"
    ref_status_transaksi ||--o{ log_transisi_status_billing : "transisi_dari_status"
    ref_status_transaksi ||--o{ log_transisi_status_billing : "transisi_ke_status"

    ref_komponen_pajak ||--o{ trx_rincian_komponen_tagihan : "mengklasifikasi_komponen"
    ref_status_pajak_tahunan ||--o{ trx_tagihan_pajak_tahunan : "menentukan_status_tahun"

    ms_akun_warga_jss ||--o{ sys_sesi_jss : "memiliki_sesi_terenkripsi"
    ms_akun_warga_jss ||--o{ trx_transaksi_jss : "menginisiasi_transaksi"
    ms_akun_warga_jss ||--o{ trx_notifikasi_warga_jss : "menerima_push_notif"

    ms_wajib_pajak_samsat ||--o{ ms_kendaraan_samsat : "memiliki_kendaraan"
    ms_wajib_pajak_samsat ||--o{ trx_billing_samsat : "subjek_billing_pajak"

    ms_kendaraan_samsat ||--o{ trx_tagihan_pajak_tahunan : "memiliki_ketetapan_tahun"
    ms_kendaraan_samsat ||--o{ trx_billing_samsat : "terkunci_pada_billing"
    ms_kendaraan_samsat ||--o{ trx_eskkp_dokumen : "memiliki_arsip_eskkp"

    ms_merchant_bpd ||--o{ trx_qris_bpd : "menerbitkan_qris_dinamis"
    ms_merchant_bpd ||--o{ trx_rekonsiliasi_eod : "menerbitkan_laporan_eod"

    cfg_kebijakan_integrasi ||--o{ trx_antrean_webhook : "mengatur_retry_webhook"
    cfg_parameter_biller_samsat ||--o{ trx_billing_samsat : "mengatur_ttl_dan_fifo"
    cfg_parameter_biller_samsat ||--o{ log_eksekusi_cron_unlock : "menjalankan_cron_unlock"

    trx_tagihan_pajak_tahunan ||--o{ trx_rincian_komponen_tagihan : "merinci_pokok_denda"
    trx_tagihan_pajak_tahunan ||--o{ trx_billing_item_tahun : "tercakup_dalam_akumulasi"

    trx_transaksi_jss ||--o| trx_billing_samsat : "korelasi_billing_samsat"
    trx_transaksi_jss ||--o{ trx_notifikasi_warga_jss : "memicu_notifikasi_push"

    trx_billing_samsat ||--o{ trx_billing_item_tahun : "mengakumulasi_tahun_fifo"
    trx_billing_samsat ||--o| trx_qris_bpd : "menghasilkan_transaksi_qris"
    trx_billing_samsat ||--o{ trx_antrean_webhook : "mengantrekan_chain_webhook"
    trx_billing_samsat ||--o| trx_eskkp_dokumen : "menerbitkan_eskkp_sah"
    trx_billing_samsat ||--o{ trx_detail_rekonsiliasi_eod : "direkonsiliasi_pada_eod"
    trx_billing_samsat ||--o{ log_transisi_status_billing : "merekam_riwayat_state"

    trx_rekonsiliasi_eod ||--o{ trx_detail_rekonsiliasi_eod : "memuat_rincian_pencocokan"
```

---

## 3. Kamus Data Komprehensif (Data Dictionary)

> **Konvensi Penandaan Asal Atribut**:
> - **[API / UI Verbatim]**: Dipetakan langsung ke field JSON payload kontrak API (`BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md`) atau elemen antarmuka (`prototype_mobile_pkb.html`).
> - **[Internal DB]**: Kolom persistence/normalisasi/keamanan/konkurensi internal PostgreSQL 16+ (tidak selalu terekspos langsung pada payload API publik).

### 3.1 Kategori Tabel Referensi (`ref_`)

#### 1. Tabel `ref_institusi` — `[SHARED/INFRA]`
Tabel referensi tiga pihak institusi dalam ekosistem integrasi PKB Pemda DIY beserta mandat arsitekturnya (Blueprint §1–§2).
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik institusi.
- `kode_institusi` (TEXT, UK, NOT NULL): **[Internal DB]** Kode baku institusi (`KOMINFO_JSS`, `SAMSAT_DIY`, `BPD_DIY`).
- `nama_institusi` (TEXT, NOT NULL): **[UI/Blueprint]** Nama resmi institusi (misal: `Kominfo - Jogja Smart Service (JSS)`, `BPKAD - Samsat Provinsi DIY`, `Bank BPD DIY`).
- `peran_arsitektur` (TEXT, NOT NULL): **[Internal DB]** Mandat arsitektur (`PORTAL_IDENTITY`, `TAX_AUTHORITY_MERCHANT`, `PAYMENT_GATEWAY_ACQUIRER`).
- `is_pjp_berizin_bi` (BOOLEAN, NOT NULL, DEFAULT FALSE): **[Internal DB]** Penanda izin Penyelenggara Jasa Pembayaran BI (`TRUE` hanya untuk `BPD_DIY`; `FALSE` untuk `KOMINFO_JSS` dan `SAMSAT_DIY`).
- `is_active` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Internal DB]** Status keaktifan institusi dalam mesh integrasi.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pencatatan referensi.

#### 2. Tabel `ref_status_transaksi` — `[SHARED/INFRA]`
Tabel referensi State Machine Resmi 9 status transaksi lintas Kominfo, Samsat, dan BPD DIY (Blueprint §4).
- `kode_status` (TEXT, PK): **[API / UI Verbatim]** Kode status resmi (`INITIATED`, `BILLING_LOCKED`, `QRIS_GENERATED`, `PAID`, `SETTLED`, `EXPIRED`, `CANCELLED`, `PAID_PENDING_SETTLE`, `MANUAL_REVIEW`).
- `label_status` (TEXT, NOT NULL): **[UI]** Label deskriptif status untuk antarmuka/monitoring.
- `urutan_tahap` (INTEGER, NOT NULL): **[Internal DB]** Urutan progres siklus hidup transaksi (1 s.d. 9).
- `is_active_lock` (BOOLEAN, NOT NULL, DEFAULT FALSE): **[Internal DB]** Penanda status yang memegang kunci tagihan kendaraan (`TRUE` khusus `BILLING_LOCKED` dan `QRIS_GENERATED`).
- `is_terminal` (BOOLEAN, NOT NULL, DEFAULT FALSE): **[Internal DB]** Penanda status akhir yang tidak memiliki transisi keluar otomatis pada State Machine Blueprint §4 (`TRUE` untuk `SETTLED`, `EXPIRED`, `CANCELLED`, serta `MANUAL_REVIEW` sebagai *ops-terminal* yang penyelesaian investigasinya dicatat pada `trx_detail_rekonsiliasi_eod.status_investigasi = 'RESOLVED_OPS'`).
- `aktor_berwenang` (TEXT, NOT NULL): **[Blueprint §4]** Aktor berwenang melakukan transisi (`KOMINFO`, `SAMSAT`, `BPD`, `SAMSAT_CRON`, `SYSTEM_OPS`).
- `deskripsi` (TEXT): **[Internal DB]** Uraian semantik status sesuai Blueprint §4.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pencatatan referensi.

#### 3. Tabel `ref_komponen_pajak` — `[SAMSAT DIY]`
Tabel referensi komponen penerimaan resmi PKB yang tercantum pada rincian billing (`screenDetail`) dan tabel keuangan dokumen e-SKKP (`screenDocument`).
- `kode_komponen` (TEXT, PK): **[API / UI Verbatim]** Kode komponen penerimaan (`PKB`, `SWDKLLJ`, `PNBP_STNK`). *(Catatan: `Opsen PKB` tidak ada pada Blueprint/Prototype saat ini; struktur normalisasi ini siap menampung komponen baru berbasis regulasi tanpa perubahan DDL).*
- `nama_komponen` (TEXT, NOT NULL): **[UI Verbatim]** Nama label tampilan (`PKB (Pajak Kendaraan)`, `SWDKLLJ (Jasa Raharja)`, `PNBP Pengesahan STNK`).
- `instansi_penerima` (TEXT, NOT NULL): **[Internal DB]** Instansi penerima penerimaan (`BPKAD Pemda DIY`, `PT Jasa Raharja`, `Kepolisian Negara RI`).
- `urutan_tampilan` (INTEGER, NOT NULL, DEFAULT 1): **[UI]** Urutan baris pada layar rincian & e-SKKP (1=PKB, 2=SWDKLLJ, 3=PNBP).
- `is_wajib_tahunan` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Internal DB]** Penanda komponen tahunan wajib (`TRUE` untuk PKB & SWDKLLJ; `FALSE` untuk PNBP pengesahan tahunan yang bernilai Rp 0).
- `is_active` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Internal DB]** Status keaktifan komponen.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pencatatan referensi.

#### 4. Tabel `ref_status_pajak_tahunan` — `[SAMSAT DIY]`
Tabel referensi status ketetapan pajak tahunan untuk pemisahan daftar belum terbayar (`unpaid_years`) dan riwayat lunas (`paid_history`) pada `GET /api/v2/pajak/tahun`.
- `kode_status` (TEXT, PK): **[API / UI Verbatim]** Kode status ketetapan tahunan (`TERTUNGGAK`, `BERJALAN`, `LUNAS`).
- `label_status` (TEXT, NOT NULL): **[UI Verbatim]** Label tampilan (`Tertunggak`, `Periode Berjalan`, `Lunas`).
- `is_unpaid` (BOOLEAN, NOT NULL): **[Internal DB]** Penanda masuk kelompok `unpaid_years` (`TRUE` untuk `TERTUNGGAK` & `BERJALAN`; `FALSE` untuk `LUNAS`).
- `urutan_fifo` (INTEGER, NOT NULL): **[Internal DB]** Prioritas urutan penegakan FIFO (1=`TERTUNGGAK`, 2=`BERJALAN`, 3=`LUNAS`).
- `deskripsi` (TEXT): **[Internal DB]** Penjelasan aturan bisnis status ketetapan.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pencatatan referensi.

---

### 3.2 Kategori Tabel Data Induk (`ms_`)

#### 5. Tabel `ms_akun_warga_jss` — `[KOMINFO/JSS]`
Tabel data induk akun warga pada Portal SSO Jogja Smart Service (JSS) dengan perlindungan enkripsi NIK penuh sesuai UU PDP No. 27/2022 (Blueprint §5.1, §7.3 & `screenVehicles`).
- `id_jss` (TEXT, PK): **[API / Blueprint §5.1]** Pengidentifikasi akun SSO warga JSS (`user_id` pada sesi server-side).
- `nik_encrypted` (BYTEA, NOT NULL): **[Internal DB — UU PDP]** Ciphertext NIK terenkripsi **AES-256** *at-rest* (kunci enkripsi disimpan di KMS/Secrets Manager; tidak pernah dikirim ke client/JWT).
- `nik_hash` (TEXT, UK, NOT NULL): **[Internal DB — UU PDP]** *Blind index* deterministik HMAC-SHA256 (dengan *pepper* server) untuk verifikasi keunikan akun tanpa menyimpan NIK *plaintext*.
- `nik_masked` (TEXT, NOT NULL): **[API / UI Verbatim]** Representasi NIK tersamar untuk tampilan profil `screenVehicles` dan log (format wajib: `347101******0002`, divalidasi `CHECK` regex).
- `nama_lengkap` (TEXT, NOT NULL): **[API / UI Verbatim]** Nama lengkap warga terverifikasi (misal: `Raden Mas Danang P.`).
- `inisial_avatar` (TEXT): **[UI Verbatim]** Inisial profil 2 huruf pada kartu warga `screenVehicles` (misal: `DP`).
- `unit_portal` (TEXT, NOT NULL, DEFAULT 'Balaikota Virtual Kota Yogyakarta'): **[UI Verbatim]** Label instansi portal JSS (`Balaikota Virtual Kota Yogyakarta`).
- `is_nik_verified` (BOOLEAN, NOT NULL, DEFAULT FALSE): **[UI Verbatim]** Status verifikasi kependudukan SSO (badge `Terverifikasi`).
- `is_active` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Internal DB]** Status aktif akun warga JSS.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu registrasi akun JSS.
- `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pembaruan terakhir akun JSS.

#### 6. Tabel `ms_wajib_pajak_samsat` — `[SAMSAT DIY]`
Tabel data induk Wajib Pajak otoritatif pada Core Tax Database Samsat DIY (endpoint `GET /api/v2/wajib-pajak?nik={nik}` dan header `GET /api/v2/kendaraan?nik={nik}`). Terisolasi dari tabel akun warga milik Kominfo sesuai prinsip kedaulatan data.
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik wajib pajak di Samsat DIY.
- `nik_encrypted` (BYTEA, NOT NULL): **[Internal DB — UU PDP]** Ciphertext NIK terenkripsi **AES-256** *at-rest*.
- `nik_hash` (TEXT, UK, NOT NULL): **[Internal DB — UU PDP]** *Blind index* HMAC-SHA256 untuk pencocokan kepemilikan kendaraan saat menerima request mTLS dari Kominfo.
- `nik_masked` (TEXT, NOT NULL): **[API Verbatim]** Representasi NIK tersamar (`nik` pada response `GET /api/v2/kendaraan`, misal: `347101******0002`).
- `nama_pemilik` (TEXT, NOT NULL): **[API / UI Verbatim]** Nama pemilik kendaraan sesuai STNK/BPKB (`nama_pemilik` pada API & `Nama Pemilik` pada e-SKKP, misal: `RADEN MAS DANANG P.`).
- `alamat_domisili` (TEXT): **[Internal DB]** Alamat domisili wajib pajak sesuai registrasi Samsat DIY.
- `is_active` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Internal DB]** Status aktif wajib pajak.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pencatatan data wajib pajak.
- `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pemutakhiran data wajib pajak.

#### 7. Tabel `ms_kendaraan_samsat` — `[SAMSAT DIY]`
Tabel data induk objek pajak kendaraan bermotor terdaftar di Samsat Provinsi DIY (`GET /api/v2/kendaraan?nik={nik}`, `screenVehicles`, `screenYears`, `screenDetail`).
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik objek kendaraan bermotor.
- `id_wajib_pajak` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan pemilik kendaraan ke `ms_wajib_pajak_samsat(id)` (`ON DELETE RESTRICT`). Dipakai untuk validasi kepemilikan (`403 Forbidden` jika NIK tidak cocok dengan nopol).
- `nopol` (TEXT, UK, NOT NULL): **[API / UI Verbatim]** Nomor polisi terformat resmi (`nopol`, misal: `AB 2481 XZ`, `AB 1892 YQ`).
- `nopol_normalized` (TEXT, UK, NOT NULL): **[Internal DB]** Nopol huruf kapital tanpa spasi (`AB2481XZ`) untuk pencarian deterministik query parameter `?nopol=AB2481XZ`.
- `merk` (TEXT, NOT NULL): **[API / UI Verbatim]** Merek kendaraan (`merk`, misal: `Honda`, `Toyota`).
- `tipe` (TEXT, NOT NULL): **[API / UI Verbatim]** Tipe/model lengkap beserta tahun (`tipe`, misal: `Vario 160 ABS (2022)`, `Avanza 1.5 G MT (2021)`).
- `tahun_rakit` (INTEGER): **[Internal DB]** Tahun perakitan kendaraan (`2022`, `2021`; `CHECK (tahun_rakit BETWEEN 1950 AND 2100)`).
- `no_rangka` (TEXT, UK, NOT NULL): **[API / UI Verbatim]** Nomor rangka kendaraan (`no_rangka`, misal: `MH1KF8123NK098124`).
- `no_mesin` (TEXT, UK, NOT NULL): **[API / UI Verbatim]** Nomor mesin kendaraan (`no_mesin`, misal: `KF81E1928371`).
- `masa_pajak` (DATE, NOT NULL): **[API / UI Verbatim]** Tanggal akhir masa berlaku pajak aktif (`masa_pajak`, misal: `2026-11-28`; diperbarui ke `masa_pajak_baru` saat settlement berhasil).
- `status_tagihan` (TEXT, NOT NULL): **[API / UI Verbatim]** Ringkasan kepatuhan pajak kendaraan (`MENUNGGAK_2_TAHUN`, `PERIODE_BERJALAN`, `LUNAS`, atau pola `MENUNGGAK_{N}_TAHUN`).
- `jumlah_tahun_menunggak` (INTEGER, NOT NULL, DEFAULT 0): **[Internal DB]** Jumlah tahun belum terbayar untuk sinkronisasi deterministik `status_tagihan`.
- `is_active` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Internal DB]** Status aktif objek kendaraan (false jika blokir/mutasi keluar provinsi).
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu registrasi kendaraan.
- `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pemutakhiran data kendaraan.

#### 8. Tabel `ms_merchant_bpd` — `[BPD DIY]`
Tabel data induk Merchant resmi pada Bank BPD DIY beserta pemetaan Rekening Kas Umum Daerah (RKUD) Pemda DIY (Blueprint §5.3 & `screenQris`).
- `merchant_id` (TEXT, PK): **[API Verbatim]** ID Merchant resmi pada API BPD DIY (`merchant_id` pada `POST /api/v1/qris/generate`, nilai baku: `BPD-DIY-SAMSAT-01`).
- `id_institusi` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan ke institusi pemilik merchant (`ref_institusi(id)` — `SAMSAT_DIY`).
- `nmid` (TEXT, UK, NOT NULL): **[UI Verbatim]** National Merchant ID standar ASPI/BI pada tampilan QRIS (`ID1020039281920`).
- `nama_merchant` (TEXT, NOT NULL): **[API Verbatim]** Nama merchant pada response `POST /api/v2/billing/create` (`merchant`: `SAMSAT PROVINSI D.I. YOGYAKARTA`).
- `nama_tampilan_qris` (TEXT, NOT NULL): **[UI Verbatim]** Label merchant pada kartu QRIS (`SAMSAT PROVINSI DIY`).
- `pjp_nama` (TEXT, NOT NULL, DEFAULT 'BANK BPD DIY'): **[API / UI Verbatim]** Nama Penyelenggara Jasa Pembayaran (`pjp`: `BANK BPD DIY`).
- `nomor_rekening_rkud` (TEXT, NOT NULL): **[Blueprint §5.3]** Nomor Rekening Kas Umum Daerah (RKUD) Pemda DIY tujuan settlement dana QRIS.
- `qris_ttl_menit_default` (INTEGER, NOT NULL, DEFAULT 15): **[API Verbatim]** Masa berlaku default Dynamic QRIS (`expired_minutes`: `15` menit).
- `is_active` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Internal DB]** Status aktif merchant di BPD DIY.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu registrasi merchant.
- `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pemutakhiran profil merchant.

---

### 3.3 Kategori Tabel Sistem, Sesi & Keamanan (`sys_`)

#### 9. Tabel `sys_sesi_jss` — `[KOMINFO/JSS]`
Tabel penyimpanan sesi *server-side* JSS untuk menyimpan NIK terenkripsi selama sesi aktif warga sesuai Blueprint §5.1 & §7.3 (NIK tidak pernah dimasukkan ke JWT klien).
- `session_id_hash` (TEXT, PK): **[Blueprint §5.1]** Hash SHA-256 dari token cookie `session_id` (`HttpOnly`, `Secure`, `SameSite=Strict`).
- `id_jss` (TEXT, FK, NOT NULL): **[Blueprint §5.1]** Rujukan akun warga pemilik sesi (`ms_akun_warga_jss(id_jss)`, `ON DELETE CASCADE`).
- `nik_encrypted_session` (BYTEA, NOT NULL): **[Blueprint §5.1 — UU PDP]** Salinan NIK terenkripsi AES-256 khusus sesi aktif; otomatis dibersihkan ketika `expires_at` terlewati.
- `ip_address` (INET): **[Internal DB]** Alamat IP perangkat warga saat login SSO.
- `user_agent` (TEXT): **[Internal DB]** Informasi perangkat/aplikasi JSS klien.
- `is_revoked` (BOOLEAN, NOT NULL, DEFAULT FALSE): **[Internal DB]** Penanda sesi dicabut manual (*logout* / *force revoke*).
- `expires_at` (TIMESTAMPTZ, NOT NULL): **[Blueprint §7.3]** Batas waktu retensi TTL sesi.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pembuatan sesi.
- `last_accessed_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu akses terakhir sesi.

#### 10. Tabel `sys_kredensial_integrasi` — `[SHARED/INFRA]`
Tabel manajemen autentikasi server-to-server berlapis (mTLS + API Key + HMAC Secret Vault Reference + IP Whitelist + Anti-Replay Window) per pasangan institusi (Blueprint §7.1 & §10).
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik pasangan kredensial integrasi.
- `id_institusi_pengirim` (UUID, FK, NOT NULL): **[Internal DB]** Institusi pemanggil API/pengirim webhook (`ref_institusi(id)`).
- `id_institusi_penerima` (UUID, FK, NOT NULL): **[Internal DB]** Institusi penerima API/webhook (`ref_institusi(id)`).
- `api_key_hash` (TEXT, UK, NOT NULL): **[Blueprint §7.1]** Hash SHA-256 dari header `X-API-Key` (nilai mentah tidak pernah disimpan).
- `hmac_secret_vault_ref` (TEXT, NOT NULL): **[Blueprint §10]** Referensi path kunci rahasia HMAC-SHA256 di Secrets Manager (HashiCorp Vault / KMS), terpisah per pasangan institusi (`Kominfo↔Samsat`, `Samsat↔BPD`).
- `mtls_cert_fingerprint` (TEXT, NOT NULL): **[Blueprint §7.1]** Sidik jari SHA-256 sertifikat klien mTLS (Port 8443 / TLS 1.3).
- `allowed_ip_cidrs` (JSONB, NOT NULL, DEFAULT `'[]'::jsonb`): **[Blueprint §7.1]** Array JSON daftar IP/CIDR terotorisasi pada Firewall/WAF (`CHECK (jsonb_typeof(allowed_ip_cidrs) = 'array')`).
- `anti_replay_window_detik` (INTEGER, NOT NULL, DEFAULT 300): **[Blueprint §5.5]** Batas toleransi selisih `X-Timestamp` / `X-BPD-Timestamp` anti-replay (`300` detik = 5 menit).
- `is_active` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Internal DB]** Status aktif kredensial (mendukung rotasi kunci *zero-downtime*).
- `expired_at` (TIMESTAMPTZ): **[Internal DB]** Tanggal kedaluwarsa sertifikat/kunci.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pencatatan kredensial.
- `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pemutakhiran kredensial.

#### 11. Tabel `sys_kunci_idempotensi` — `[SHARED/INFRA]`
Tabel penjaga idempotensi terstandar untuk seluruh tahap kanonis Blueprint §5.5 & §6.2 (termasuk pemisahan scope event `WEBHOOK_SAMSAT_TO_KOMINFO` vs `WEBHOOK_BILLING_EXPIRED` agar tidak terjadi bentrokan kunci pada `billing_samsat_id` yang sama) guna mencegah pembuatan billing/QRIS ganda maupun *double settlement* akibat *double webhook*.
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik kunci idempotensi.
- `id_institusi_penerima` (UUID, FK, NOT NULL): **[Internal DB]** Institusi penerima yang melakukan pengecekan idempotensi (`ref_institusi(id)`).
- `tahap_integrasi` (TEXT, NOT NULL): **[Blueprint §6.2]** Tahap kanonis (`BILLING_CREATE`, `QRIS_GENERATE`, `WEBHOOK_BPD_TO_SAMSAT`, `WEBHOOK_SAMSAT_TO_KOMINFO`, `WEBHOOK_BILLING_EXPIRED`, `BILLING_CANCEL`).
- `idempotency_key` (TEXT, NOT NULL): **[API Verbatim]** Nilai header `X-Idempotency-Key` / `X-Request-ID` kanonis (`trx_kominfo_id`, `billing_samsat_id`, atau `bpd_trx_id`).
- `request_hash_sha256` (TEXT): **[Internal DB]** Hash SHA-256 *raw request body* untuk deteksi konflik payload pada key yang sama.
- `response_status_code` (INTEGER): **[Internal DB]** Kode HTTP respons yang dicache (misal: `200`).
- `response_snapshot` (JSONB): **[Internal DB]** Cuplikan respons idempoten (`{ "status": "RECEIVED" }` / `{ "status": "ACK" }`).
- `status_proses` (TEXT, NOT NULL, DEFAULT 'PROCESSING'): **[Internal DB]** Status pemrosesan (`PROCESSING`, `COMPLETED`, `FAILED`).
- `expires_at` (TIMESTAMPTZ, NOT NULL): **[Internal DB]** Batas retensi kunci idempotensi.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pertama kali kunci direkam.
- `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pembaruan status kunci.

---

### 3.4 Kategori Tabel Konfigurasi Integrasi & Biller (`cfg_`)

#### 12. Tabel `cfg_kebijakan_integrasi` — `[SHARED/INFRA]`
Tabel konfigurasi timeout, batas retry, strategi backoff, dan kebijakan versi API per endpoint komunikasi antar-institusi sesuai Blueprint §7.2 & §9.
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik kebijakan endpoint.
- `kode_kebijakan` (TEXT, UK, NOT NULL): **[Internal DB]** Kode baku kebijakan (misal: `KOM_SAM_INQUIRY`, `KOM_SAM_BILLING_CREATE`, `KOM_SAM_STATUS_CHECK`, `SAM_BPD_QRIS_GENERATE`, `SAM_BPD_STATUS_INQUIRY`, `BPD_SAM_WEBHOOK_PAY`, `SAM_KOM_WEBHOOK_SUCCESS`, `SAM_KOM_WEBHOOK_EXPIRED`).
- `id_institusi_pengirim` (UUID, FK, NOT NULL): **[Blueprint §6.1]** Institusi pengirim (`ref_institusi(id)`).
- `id_institusi_penerima` (UUID, FK, NOT NULL): **[Blueprint §6.1]** Institusi penerima (`ref_institusi(id)`).
- `endpoint_path` (TEXT, NOT NULL): **[API Verbatim]** Path endpoint resmi (misal: `/api/v2/billing/create`, `/api/v1/qris/generate`, `/webhook/v2/payment-notification`).
- `http_method` (TEXT, NOT NULL): **[API Verbatim]** Metode HTTP (`GET`, `POST`, `DELETE`).
- `api_version` (TEXT, NOT NULL): **[Blueprint §9]** Versi API berpola `v{n}` (`v1`, `v2`, serta mendukung kenaikan versi mayor masa depan seperti `v3` tanpa migrasi DDL via `CHECK (api_version ~ '^v[1-9][0-9]*$')`).
- `timeout_detik` (INTEGER, NOT NULL): **[Blueprint §7.2]** Batas timeout permintaan dalam detik (`5`, `8`, `10`, `15`).
- `max_retry` (INTEGER, NOT NULL, DEFAULT 0): **[Blueprint §7.2]** Batas maksimum percobaan ulang (`0` untuk `billing/create`, `2` untuk inquiry, `3` untuk QRIS/expired, `5` untuk payment webhooks).
- `strategi_retry` (TEXT, NOT NULL): **[Blueprint §7.2]** Strategi jeda percobaan ulang (`NONE`, `LINEAR_BACKOFF`, `EXPONENTIAL_BACKOFF`).
- `backoff_awal_detik` (INTEGER, NOT NULL, DEFAULT 0): **[Blueprint §7.2]** Jeda awal retry dalam detik (`3`s linear, `2`s eksponensial $\rightarrow$ 2, 4, 8, 16, 32s).
- `is_idempotent` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Blueprint §7.2]** Penanda keamanan retry otomatis (`FALSE` khusus `POST /api/v2/billing/create`).
- `is_active` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Internal DB]** Status aktif kebijakan.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pembuatan kebijakan.
- `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pemutakhiran kebijakan.

#### 13. Tabel `cfg_parameter_biller_samsat` — `[SAMSAT DIY]`
Tabel konfigurasi parameter operasional Core Tax Engine Samsat DIY (aturan FIFO, TTL lock, jadwal cron, jadwal EOD, biaya admin kanal JSS, dan dasar hukum e-SKKP).
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik profil konfigurasi biller.
- `id_institusi` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan institusi pemilik (`ref_institusi(id)` — `SAMSAT_DIY`).
- `kode_konfigurasi` (TEXT, UK, NOT NULL): **[Internal DB]** Kode profil konfigurasi aktif (misal: `SAMSAT_DIY_JSS_PROD`).
- `is_fifo_enforced` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Blueprint §5.2]** Penegakan wajib urutan pembayaran tahun tertua lebih dulu (FIFO).
- `is_akumulasi_multi_tahun` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Blueprint §5.2]** Penyatuan seluruh tahun belum bayar dalam 1 kode billing & 1 QRIS.
- `billing_ttl_menit` (INTEGER, NOT NULL, DEFAULT 15): **[Blueprint §5.3]** Durasi kunci tagihan & QRIS (`15` menit).
- `cron_unlock_interval_detik` (INTEGER, NOT NULL, DEFAULT 60): **[Blueprint §5.7]** Interval eksekusi scheduler auto-unlock (`60` detik / 1 menit).
- `eod_recon_jam_wib` (TIME, NOT NULL, DEFAULT `'23:00:00'`): **[Blueprint §5.8]** Jam eksekusi nightly batch rekonsiliasi EOD (`23:00 WIB`).
- `sla_orphan_resolve_jam_wib` (TIME, NOT NULL, DEFAULT `'06:00:00'`): **[Blueprint §8]** Target batas waktu pemulihan transaksi orphan (`06:00 WIB`).
- `biaya_admin_kanal_jss` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[UI Verbatim]** Biaya admin kanal JSS (`0.00` — `Bebas Biaya Admin Kanal JSS`).
- `dlq_alert_sla_menit` (INTEGER, NOT NULL, DEFAULT 30): **[Blueprint §8]** SLA pengiriman peringatan operasional untuk antrean DLQ (`30` menit).
- `dasar_hukum_eskkp` (TEXT, NOT NULL): **[Blueprint §5.4.1 / UI Verbatim]** Dasar hukum penerbitan e-SKKP (`UU ITE No. 1/2024 & Pergub DIY`).
- `is_active` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Internal DB]** Penanda konfigurasi yang sedang aktif.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pembuatan konfigurasi.
- `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pemutakhiran konfigurasi.

---

### 3.5 Kategori Tabel Transaksi & Operasional (`trx_`)

#### 14. Tabel `trx_tagihan_pajak_tahunan` — `[SAMSAT DIY]`
Tabel ledger ketetapan pajak per kendaraan per tahun pajak yang melayani `GET /api/v2/pajak/tahun?nopol={nopol}` (memisahkan `unpaid_years` berurutan FIFO dan `paid_history` arsip lunas).
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik ketetapan tahunan.
- `id_kendaraan` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan objek kendaraan ke `ms_kendaraan_samsat(id)` (`ON DELETE RESTRICT`).
- `tahun_pajak` (INTEGER, NOT NULL): **[API / UI Verbatim]** Tahun penetapan pajak (`tahun`, misal: `2025`, `2026`, `2024`, `2023`; `UNIQUE (id_kendaraan, tahun_pajak)`).
- `status_pajak` (TEXT, FK, NOT NULL): **[API / UI Verbatim]** Rujukan status ketetapan ke `ref_status_pajak_tahunan(kode_status)` (`TERTUNGGAK`, `BERJALAN`, `LUNAS`).
- `jatuh_tempo` (DATE, NOT NULL): **[API / UI Verbatim]** Tanggal jatuh tempo tahun pajak terkait (`jatuh_tempo`, misal: `2025-11-28`).
- `masa_pajak_berakhir` (DATE, NOT NULL): **[UI Verbatim]** Tanggal akhir masa berlaku pajak yang diberikan oleh tahun pajak ini (`masaPajakLalu` / target perpanjangan tahunan, misal: `2025-11-28` untuk tahun 2024).
- `bulan_tunggakan` (INTEGER, NOT NULL, DEFAULT 0): **[UI Verbatim]** Jumlah bulan keterlambatan (misal: `12` untuk label `Tertunggak 12 Bulan`).
- `nominal_subtotal` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[API / UI Verbatim]** Total subtotal tahun pajak (`subtotal` pada `unpaid_years` / `nominal` pada `paid_history`, misal: `400000.00`, `350000.00`, `335000.00`).
- `tanggal_bayar` (DATE): **[API / UI Verbatim]** Tanggal pelunasan (`tgl_bayar` pada `paid_history`, nullable selama belum lunas).
- `ntpn` (TEXT): **[API / UI Verbatim]** Nomor Transaksi Pembayaran Pajak resmi (`ntpn` pada `paid_history`, misal: `NTPN-20241120-BPD6190`; nullable selama belum lunas).
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu penetapan ketetapan tahunan.
- `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pemutakhiran ketetapan (perhitungan denda berjalan / pelunasan).

#### 15. Tabel `trx_rincian_komponen_tagihan` — `[SAMSAT DIY]`
Tabel detail 3NF pemecahan pokok dan denda per komponen pajak (`PKB`, `SWDKLLJ`, `PNBP_STNK`) untuk setiap ketetapan tahunan. Menjamin konsistensi antara `GET /api/v2/pajak/tahun` (`pokok_pkb_swdkllj`, `denda`), `GET /api/v2/pajak/detail` (`pkb_pokok`, `swdkllj_pokok`, `pnbp`, `denda_akumulasi`), dan tabel rincian denda terpisah pada `screenDocument` e-SKKP (`denda_pkb` Rp 40.000 + `denda_swdkllj` Rp 10.000).
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik baris rincian komponen.
- `id_tagihan_tahunan` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan ke `trx_tagihan_pajak_tahunan(id)` (`ON DELETE CASCADE`).
- `kode_komponen` (TEXT, FK, NOT NULL): **[API / UI Verbatim]** Rujukan komponen pajak ke `ref_komponen_pajak(kode_komponen)` (`PKB`, `SWDKLLJ`, `PNBP_STNK`; `UNIQUE (id_tagihan_tahunan, kode_komponen)`).
- `nominal_pokok` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[API / UI Verbatim]** Nominal pokok komponen (misal: PKB `315000.00`, SWDKLLJ `35000.00`, PNBP `0.00`).
- `nominal_denda` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[API / UI Verbatim]** Nominal denda keterlambatan komponen (misal: Denda PKB `40000.00`, Denda SWDKLLJ `10000.00`).
- `nominal_jumlah` (NUMERIC(15,2), GENERATED STORED): **[Internal DB / UI]** Kolom kalkulasi otomatis PostgreSQL `nominal_pokok + nominal_denda` yang menjamin integritas aritmetika tabel e-SKKP.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pencatatan rincian.
- `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pemutakhiran rincian.

#### 16. Tabel `trx_transaksi_jss` — `[KOMINFO/JSS]`
Tabel cermin transaksi lokal (*read-only webhook consumer state*) milik Kominfo JSS untuk melacak inisiasi pembayaran warga, *cache-first polling* (`GET /pajak/status?trx_id={trx_kominfo_id}`), serta tautan arsip e-SKKP warga (Blueprint §5.3, §5.4, §5.6, §5.7).
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik rekaman transaksi JSS.
- `trx_kominfo_id` (TEXT, UK, NOT NULL): **[API Verbatim]** ID transaksi unik yang dibuat Kominfo (`trx-jss-1793943787788` / UUID v4) sekaligus Canonical Idempotency Key Kominfo $\rightarrow$ Samsat.
- `id_jss` (TEXT, FK, NOT NULL): **[Internal DB]** Rujukan akun warga inisiator (`ms_akun_warga_jss(id_jss)`, `ON DELETE RESTRICT`).
- `nopol` (TEXT, NOT NULL): **[API Verbatim]** Nomor polisi yang diajukan pada `POST /pajak/billing/create` (`nopol`, misal: `AB 2481 XZ`).
- `periode_label` (TEXT, NOT NULL): **[API Verbatim]** Label periode akumulasi (`periode` / `tahun`, misal: `2025 - 2026` atau `2027`).
- `total_nominal` (NUMERIC(15,2), NOT NULL): **[API Verbatim]** Nominal tagihan yang diajukan/dibayar (`total_nominal` / `nominal` / `total_bayar`, `CHECK (total_nominal > 0)`).
- `status_transaksi` (TEXT, FK, NOT NULL, DEFAULT `'INITIATED'`): **[API / Blueprint §4]** Status lokal transaksi di DB Kominfo merujuk `ref_status_transaksi(kode_status)`.
- `billing_samsat_id` (TEXT, NULLABLE): **[API Verbatim]** Kode billing resmi yang diterima dari response `200 OK` Samsat (`billing_samsat_id` / `billing_id`; diproteksi *partial unique index* saat non-NULL).
- `qr_string` (TEXT, NULLABLE): **[API Verbatim]** Payload Dynamic QRIS ASPI untuk dirender ulang di layar JSS selama belum kedaluwarsa.
- `expired_at` (TIMESTAMPTZ, NULLABLE): **[API Verbatim]** Waktu kedaluwarsa QRIS untuk *countdown timer* 15 menit.
- `ntpn` (TEXT, NULLABLE): **[API Verbatim]** Nomor NTPN resmi yang diterima dari webhook terverifikasi `POST /webhook/v2/payment-success`.
- `masa_pajak_baru` (DATE, NULLABLE): **[API / UI Verbatim]** Masa pajak baru setelah pelunasan (`masa_pajak_baru`, misal: `2027-11-28`).
- `skkp_download_url` (TEXT, NULLABLE): **[API Verbatim]** URL resmi unduh PDF e-SKKP (`skkp_download_url` / `skkp_url`).
- `settled_at` (TIMESTAMPTZ, NULLABLE): **[API Verbatim]** Waktu settlement sah dari webhook Samsat (`settled_at`).
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu inisiasi transaksi oleh warga.
- `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pemutakhiran status transaksi lokal.

#### 17. Tabel `trx_billing_samsat` — `[SAMSAT DIY]`
Tabel inti Core Tax Engine & Distributed Lock Manager Samsat DIY (`POST /api/v2/billing/create`, `GET /api/v2/billing/status`, `DELETE /api/v2/billing/{id}`, webhook settlement BPD, cron unlock 1 menit). Memproteksi anti *double-payment* melalui *Partial Unique Index* per kendaraan pada status aktif `('BILLING_LOCKED', 'QRIS_GENERATED')`.
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi internal billing Samsat.
- `billing_samsat_id` (TEXT, UK, NOT NULL): **[API / UI Verbatim]** Kode Billing resmi Samsat (`BILL-DIY-20261106-9812`); bertindak sebagai Canonical Idempotency Key Samsat $\rightarrow$ BPD, Samsat $\rightarrow$ Kominfo, & Cancel Billing.
- `trx_kominfo_id` (TEXT, FK, UK, NULLABLE): **[API Verbatim]** Referensi silang ke `trx_transaksi_jss(trx_kominfo_id)` (`ON DELETE RESTRICT`; nullable untuk mendukung kanal non-JSS seperti loket fisik/ATM; unik saat terisi).
- `id_kendaraan` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan objek kendaraan yang dikunci (`ms_kendaraan_samsat(id)`, `ON DELETE RESTRICT`).
- `id_wajib_pajak` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan subjek wajib pajak (`ms_wajib_pajak_samsat(id)`, `ON DELETE RESTRICT`).
- `id_parameter_biller` (UUID, FK, NULLABLE): **[Internal DB]** Rujukan profil konfigurasi biller yang berlaku saat billing diterbitkan (`cfg_parameter_biller_samsat(id)`, `ON DELETE SET NULL`).
- `periode_label` (TEXT, NOT NULL): **[API Verbatim]** Label periode tagihan (`periode`, misal: `2025 - 2026`).
- `total_pkb_pokok` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[API Verbatim]** Akumulasi pokok PKB (`pkb_pokok`, misal: `630000.00`).
- `total_swdkllj_pokok` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[API Verbatim]** Akumulasi pokok SWDKLLJ (`swdkllj_pokok`, misal: `70000.00`).
- `total_pnbp` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[API Verbatim]** Akumulasi PNBP pengesahan STNK (`pnbp`, misal: `0.00`).
- `total_denda_pkb` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[UI Verbatim — e-SKKP]** Akumulasi denda PKB (`dendaPkb`, misal: `40000.00`).
- `total_denda_swdkllj` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[UI Verbatim — e-SKKP]** Akumulasi denda SWDKLLJ (`dendaSwdkllj`, misal: `10000.00`).
- `total_denda_akumulasi` (NUMERIC(15,2), GENERATED STORED): **[API Verbatim]** Kolom kalkulasi otomatis `total_denda_pkb + total_denda_swdkllj` (`denda_akumulasi`, misal: `50000.00`).
- `biaya_admin` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[UI Verbatim]** Biaya admin kanal (`0.00` — Bebas Biaya Admin Kanal JSS).
- `total_nominal` (NUMERIC(15,2), NOT NULL): **[API Verbatim]** Total nominal resmi billing (`total_nominal` / `total_akumulasi`, misal: `750000.00`; divalidasi `CHECK` sama persis dengan jumlah seluruh komponen).
- `masa_pajak_baru` (DATE, NOT NULL): **[API / UI Verbatim]** Target masa pajak baru yang disahkan setelah pelunasan (`masa_pajak_baru`, misal: `2027-11-28`).
- `status_transaksi` (TEXT, FK, NOT NULL, DEFAULT `'BILLING_LOCKED'`): **[API / Blueprint §4]** Status otoritatif State Machine merujuk `ref_status_transaksi(kode_status)`.
- `locked_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu mulai penguncian tagihan di DB Samsat.
- `expired_at` (TIMESTAMPTZ, NOT NULL): **[API Verbatim]** Batas waktu kunci/QRIS (`locked_at + 15 menit`; `CHECK (expired_at > locked_at)`).
- `bpd_trx_id` (TEXT, NULLABLE): **[API Verbatim]** Referensi ID transaksi QRIS dari BPD DIY (diproteksi *partial unique index* saat non-NULL).
- `bpd_ref_number` (TEXT, NULLABLE): **[API Verbatim]** Nomor referensi bukti finansial settlement BPD DIY (`ref_number` dari webhook/status inquiry).
- `paid_at` (TIMESTAMPTZ, NULLABLE): **[API Verbatim]** Waktu dana ter-settlement di Bank BPD DIY (`paid_at`).
- `settled_at` (TIMESTAMPTZ, NULLABLE): **[API Verbatim]** Waktu Samsat menyelesaikan pembukuan lunas & penerbitan NTPN/e-SKKP (`settled_at`).
- `cancelled_at` (TIMESTAMPTZ, NULLABLE): **[Internal DB]** Waktu pembatalan manual (`DELETE /api/v2/billing/{id}`).
- `alasan_pembatalan` (TEXT, NULLABLE): **[Internal DB]** Alasan pembatalan user atau *force-cancel* sistem.
- `settlement_retry_count` (INTEGER, NOT NULL, DEFAULT 0): **[Internal DB]** Penghitung percobaan ulang pembukuan pada status `PAID_PENDING_SETTLE` sebelum eskalasi ke `MANUAL_REVIEW`.
- `lock_version` (INTEGER, NOT NULL, DEFAULT 1): **[Internal DB]** Versi *optimistic concurrency control* untuk mutasi status aman.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pembuatan billing.
- `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pemutakhiran terakhir billing.

#### 18. Tabel `trx_billing_item_tahun` — `[SAMSAT DIY]`
Tabel pivot 3NF rincian tahun-tahun pajak yang digabungkan ke dalam satu kode billing akumulasi FIFO (`periode_akumulasi: [2025, 2026]`), membekukan nominal per tahun saat billing diterbitkan.
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik item tahun billing.
- `id_billing_samsat` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan billing induk (`trx_billing_samsat(id)`, `ON DELETE CASCADE`).
- `id_tagihan_tahunan` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan ketetapan tahunan (`trx_tagihan_pajak_tahunan(id)`, `ON DELETE RESTRICT`; `UNIQUE (id_billing_samsat, id_tagihan_tahunan)`).
- `tahun_pajak` (INTEGER, NOT NULL): **[API Verbatim]** Tahun pajak yang dicakup (`tahun`, misal: `2025`, `2026`).
- `urutan_fifo` (INTEGER, NOT NULL): **[API / UI Verbatim]** Urutan sekuensial FIFO (`card_num`: `1`, `2`, ...; `UNIQUE (id_billing_samsat, urutan_fifo)`).
- `nominal_pokok_pkb` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[Internal DB / UI]** Snapshot pokok PKB tahun terkait.
- `nominal_pokok_swdkllj` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[Internal DB / UI]** Snapshot pokok SWDKLLJ tahun terkait.
- `nominal_pnbp` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[Internal DB / UI]** Snapshot PNBP tahun terkait.
- `nominal_denda_pkb` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[Internal DB / UI]** Snapshot denda PKB tahun terkait.
- `nominal_denda_swdkllj` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[Internal DB / UI]** Snapshot denda SWDKLLJ tahun terkait.
- `nominal_subtotal` (NUMERIC(15,2), NOT NULL): **[API Verbatim]** Snapshot subtotal tahun terkait (`subtotal`, divalidasi `CHECK` sama dengan jumlah 5 komponen di atas).
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pengikatan item tahun ke billing.

#### 19. Tabel `trx_qris_bpd` — `[BPD DIY]`
Tabel ledger transaksi Dynamic QRIS ASPI & kebenaran finansial milik Bank BPD DIY (`POST /api/v1/qris/generate`, `GET /api/v1/qris/status?bpd_trx_id={id}`, settlement RKUD, serta sumber `GET /api/v1/eod-report`).
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi internal transaksi QRIS di BPD DIY.
- `bpd_trx_id` (TEXT, UK, NOT NULL): **[API Verbatim]** ID transaksi QRIS unik BPD DIY (`BPD-QR-98218192`); Canonical Idempotency Key BPD $\rightarrow$ Samsat.
- `merchant_id` (TEXT, FK, NOT NULL): **[API Verbatim]** Rujukan merchant resmi (`ms_merchant_bpd(merchant_id)`, `ON DELETE RESTRICT` — `BPD-DIY-SAMSAT-01`).
- `billing_samsat_id` (TEXT, FK, UK, NOT NULL): **[API Verbatim]** Rujukan silang kode billing Samsat (`trx_billing_samsat(billing_samsat_id)`, `ON DELETE RESTRICT`; `UNIQUE` menegakkan idempotency `X-Idempotency-Key` agar 1 billing hanya memiliki 1 QRIS).
- `amount` (NUMERIC(15,2), NOT NULL): **[API Verbatim]** Nominal transaksi QRIS dalam Rupiah (`amount`, `CHECK (amount > 0)`).
- `qr_string` (TEXT, NOT NULL): **[API Verbatim]** String payload Dynamic QRIS standar ASPI/BI (`00020101021226600016ID.GO.DIY.BPD01...`).
- `expired_minutes` (INTEGER, NOT NULL, DEFAULT 15): **[API Verbatim]** Durasi berlaku QRIS yang diminta (`expired_minutes`: `15`).
- `expired_at` (TIMESTAMPTZ, NOT NULL): **[API Verbatim]** Timestamp batas waktu pemindaian QRIS (`expired_at`, misal: `2026-11-06T13:15:00Z`).
- `status_qris` (TEXT, NOT NULL, DEFAULT `'UNPAID'`): **[API Verbatim]** Status inquiry resmi `GET /api/v1/qris/status` (`UNPAID`, `PAID`, `EXPIRED`).
- `status_webhook_bpd` (TEXT, NULLABLE): **[API Verbatim — Prototype]** Status notifikasi pelunasan BPD (`SUCCESS` / `FAILED` sesuai payload `POST /webhook/v2/payment-notification`).
- `ref_number` (TEXT, NULLABLE): **[API Verbatim]** Nomor referensi settlement Core Banking BPD DIY (`ref_number`, *partial unique index* saat non-NULL).
- `kanal_pembayaran` (TEXT, NULLABLE): **[Blueprint §5.4]** Nama aplikasi issuer pembayar (misal: `BPD DIY Mobile`, `BCA Mobile`, `GoPay`, `OVO`, `Dana`).
- `paid_at` (TIMESTAMPTZ, NULLABLE): **[API Verbatim]** Waktu dana masuk dan ter-settlement ke RKUD (`paid_at`).
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pembuatan QRIS di BPD DIY.
- `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pemutakhiran status QRIS.

#### 20. Tabel `trx_antrean_webhook` — `[SHARED/INFRA]`
Tabel antrean pengiriman webhook asinkron (*Transactional Outbox*, *Exponential Backoff Retry Manager*, & *Dead Letter Queue / DLQ*) untuk seluruh 3 jalur webhook berantai (`POST /webhook/v2/payment-notification`, `POST /webhook/v2/payment-success`, `POST /webhook/v2/billing-expired`). Dirancang untuk pola `SELECT ... FOR UPDATE SKIP LOCKED`.
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik job pengiriman webhook.
- `id_kebijakan` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan kebijakan timeout/retry (`cfg_kebijakan_integrasi(id)`, `ON DELETE RESTRICT`).
- `id_institusi_pengirim` (UUID, FK, NOT NULL): **[Internal DB]** Institusi pengirim webhook (`ref_institusi(id)`).
- `id_institusi_penerima` (UUID, FK, NOT NULL): **[Internal DB]** Institusi penerima webhook (`ref_institusi(id)`).
- `id_billing_samsat` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan billing terkait (`trx_billing_samsat(id)`, `ON DELETE RESTRICT`).
- `jenis_event` (TEXT, NOT NULL): **[Blueprint §6.1]** Jenis webhook (`PAYMENT_NOTIFICATION`, `PAYMENT_SUCCESS`, `BILLING_EXPIRED`).
- `idempotency_key` (TEXT, NOT NULL): **[API Verbatim]** Nilai `X-Idempotency-Key` (`bpd_trx_id` atau `billing_samsat_id`; `UNIQUE (jenis_event, idempotency_key)`).
- `target_endpoint` (TEXT, NOT NULL): **[API Verbatim]** URL tujuan webhook (`/webhook/v2/payment-notification`, `/webhook/v2/payment-success`, `/webhook/v2/billing-expired`).
- `payload_body` (JSONB, NOT NULL): **[API Verbatim]** Payload JSON terstruktur yang dikirimkan (menampung *union* penuh field Blueprint & Prototype).
- `signature_hmac` (TEXT, NOT NULL): **[API Verbatim]** Nilai tanda tangan `X-BPD-Signature` / `X-SAM-Signature` (`HMAC_SHA256(secret, raw_body + timestamp)`).
- `header_timestamp_unix` (BIGINT, NOT NULL): **[API Verbatim]** Unix timestamp integer (`X-BPD-Timestamp` / `X-Timestamp`).
- `status_antrean` (TEXT, NOT NULL, DEFAULT `'PENDING'`): **[Blueprint §8]** Status siklus job (`PENDING`, `PROCESSING`, `RETRYING`, `DELIVERED`, `DLQ`, `RESOLVED`).
- `jumlah_percobaan` (INTEGER, NOT NULL, DEFAULT 0): **[Internal DB]** Jumlah pengiriman yang telah dieksekusi.
- `max_percobaan` (INTEGER, NOT NULL, DEFAULT 5): **[Blueprint §7.2]** Batas maksimum percobaan (`5` untuk payment webhooks, `3` untuk billing-expired).
- `next_retry_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Jadwal eksekusi berikutnya untuk worker *exponential backoff*.
- `http_status_terakhir` (INTEGER, NULLABLE): **[Internal DB]** Kode status HTTP terakhir dari server penerima.
- `ack_status_terakhir` (TEXT, NULLABLE): **[API Verbatim]** Status pengakuan penerima (`RECEIVED` dari Samsat, `ACK` dari Kominfo).
- `error_terakhir` (TEXT, NULLABLE): **[Internal DB]** Pesan galat jaringan/timeout terakhir.
- `delivered_at` (TIMESTAMPTZ, NULLABLE): **[Internal DB]** Waktu webhook sukses diterima (`200 OK`).
- `dlq_entered_at` (TIMESTAMPTZ, NULLABLE): **[Blueprint §8]** Waktu job masuk ke *Dead Letter Queue* setelah *max retry* habis.
- `ops_alerted_at` (TIMESTAMPTZ, NULLABLE): **[Blueprint §8]** Waktu notifikasi alert dikirim ke tim Ops (target `< 30 menit`).
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu job dimasukkan ke outbox.
- `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pemutakhiran status job.

#### 21. Tabel `trx_notifikasi_warga_jss` — `[KOMINFO/JSS]`
Tabel pencatatan pengiriman notifikasi *real-time* (WebSocket / FCM Push) dari Kominfo Backend ke aplikasi mobile JSS warga saat pelunasan sah (`SETTLED`) atau QRIS kedaluwarsa (`EXPIRED`) (Blueprint §5.4 Step 3, §5.7 & `prototype_mobile_pkb.html` L1732).
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik notifikasi push.
- `id_jss` (TEXT, FK, NOT NULL): **[Internal DB]** Rujukan akun warga penerima (`ms_akun_warga_jss(id_jss)`, `ON DELETE CASCADE`).
- `id_transaksi_jss` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan transaksi JSS terkait (`trx_transaksi_jss(id)`, `ON DELETE CASCADE`).
- `kanal_push` (TEXT, NOT NULL): **[Blueprint §5.4]** Kanal pengiriman (`WEBSOCKET`, `FCM`).
- `jenis_notifikasi` (TEXT, NOT NULL): **[Blueprint §5.4 & §5.7]** Tipe notifikasi (`PAYMENT_SETTLED`, `BILLING_EXPIRED`).
- `judul_notifikasi` (TEXT, NOT NULL): **[UI Verbatim]** Judul pesan (misal: `Pembayaran Berhasil!`, `QRIS Anda telah kadaluarsa`).
- `payload_push` (JSONB, NOT NULL): **[API Verbatim]** Payload push (`{ status, nopol, ntpn, total, skkp_url }`).
- `status_kirim` (TEXT, NOT NULL, DEFAULT `'QUEUED'`): **[Internal DB]** Status pengiriman (`QUEUED`, `SENT`, `DELIVERED`, `FAILED`).
- `sent_at` (TIMESTAMPTZ, NULLABLE): **[Internal DB]** Waktu push terkirim ke gateway WebSocket/FCM.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pembuatan notifikasi.

#### 22. Tabel `trx_eskkp_dokumen` — `[SAMSAT DIY]`
Tabel arsip permanen Dokumen Sah Elektronik **e-SKKP** (*Surat Ketetapan Kewajiban Pembayaran Elektronik*) & **NTPN** resmi yang diterbitkan Samsat DIY (Blueprint §5.4.1 & `screenDocument` L579–726). Mendukung baik dokumen pelunasan akumulasi multi-tahun maupun arsip sah tahun lampau (`paid_history`).
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik dokumen e-SKKP.
- `id_billing_samsat` (UUID, FK, UK, NULLABLE): **[Internal DB]** Rujukan 1-ke-1 ke `trx_billing_samsat(id)` (`ON DELETE RESTRICT`; indeks `UNIQUE` B-tree penuh yang mengizinkan multi-`NULL` untuk arsip historis migrasi sebelum integrasi JSS seperti tahun 2023/2024).
- `id_kendaraan` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan ke `ms_kendaraan_samsat(id)` (`ON DELETE RESTRICT`).
- `nomor_dokumen` (TEXT, UK, NOT NULL): **[UI Verbatim]** Nomor resmi dokumen e-SKKP (`e-SKKP/DIY/2026/XI/9812`).
- `ntpn` (TEXT, UK, NOT NULL): **[API / UI Verbatim]** Nomor Transaksi Pembayaran Pajak resmi tervalidasi bank (`NTPN-20261106-BPD9812`).
- `nopol_snapshot` (TEXT, NOT NULL): **[UI Verbatim — Legal Snapshot]** Nomor registrasi kendaraan saat dokumen diterbitkan (`AB 2481 XZ`).
- `nama_pemilik_snapshot` (TEXT, NOT NULL): **[UI Verbatim — Legal Snapshot]** Nama pemilik sah saat dokumen diterbitkan (`RADEN MAS DANANG P.`).
- `nik_masked_snapshot` (TEXT, NOT NULL): **[UI Verbatim — UU PDP]** NIK tersamar pemilik pada dokumen (`347101******0002`).
- `merk_model_snapshot` (TEXT, NOT NULL): **[UI Verbatim — Legal Snapshot]** Merek & model kendaraan (`Honda Vario 160 ABS (2022)`).
- `periode_pajak_label` (TEXT, NOT NULL): **[API / UI Verbatim]** Periode pajak yang dilunasi (`2025 - 2026`, `2024`).
- `masa_pajak_baru` (DATE, NOT NULL): **[API / UI Verbatim]** Masa berlaku pajak baru sah (`2027-11-28` $\rightarrow$ tampilan `28 NOVEMBER 2027`).
- `pkb_pokok` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[UI Verbatim]** Kolom Pokok baris `1. PKB (Pajak Kendaraan)` (`630000.00`).
- `pkb_denda` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[UI Verbatim]** Kolom Denda baris `1. PKB (Pajak Kendaraan)` (`40000.00`).
- `swdkllj_pokok` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[UI Verbatim]** Kolom Pokok baris `2. SWDKLLJ (Jasa Raharja)` (`70000.00`).
- `swdkllj_denda` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[UI Verbatim]** Kolom Denda baris `2. SWDKLLJ (Jasa Raharja)` (`10000.00`).
- `pnbp_pokok` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[UI Verbatim]** Kolom Pokok baris `3. PNBP Pengesahan STNK` (`0.00`).
- `pnbp_denda` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[UI Verbatim]** Kolom Denda baris `3. PNBP Pengesahan STNK` (`0.00`).
- `total_pelunasan` (NUMERIC(15,2), NOT NULL): **[UI Verbatim]** `TOTAL PELUNASAN SAH` (`750000.00`; divalidasi `CHECK` sama persis dengan jumlah 6 komponen di atas).
- `bank_persepsi` (TEXT, NOT NULL, DEFAULT `'BANK BPD DIY'`): **[UI Verbatim]** Bank persepsi validator (`BANK BPD DIY`).
- `status_legalitas` (TEXT, NOT NULL, DEFAULT `'TERTIB PAJAK (LUNAS SAH)'`): **[UI Verbatim]** Status keabsahan hukum dokumen (`TERTIB PAJAK (LUNAS SAH)`, `DICABUT`).
- `qr_verifikasi_token` (TEXT, UK, NOT NULL): **[Blueprint §5.4.1 / UI]** Payload barcode QR verifikasi publik petugas kepolisian lalu lintas (`VALID SAMSAT`).
- `tte_signature_hash` (TEXT, NOT NULL): **[Prototype L1253]** Hash integritas Tanda Tangan Elektronik (TTE) tersertifikasi.
- `skkp_download_url` (TEXT, UK, NOT NULL): **[API Verbatim]** URL resmi unduh PDF (`https://samsat.jogjaprov.go.id/eskkp/download/NTPN-20261106-BPD9812`).
- `issued_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu penerbitan dokumen e-SKKP.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu penyimpanan arsip permanen.

#### 23. Tabel `trx_rekonsiliasi_eod` — `[SAMSAT DIY]`
Tabel header eksekusi *Nightly Batch EOD Reconciliation* pukul 23:00 WIB antara laporan harian Bank BPD DIY (`GET /api/v1/eod-report?date={YYYY-MM-DD}` atau SFTP Terenkripsi) dan Core Tax DB Samsat DIY (Blueprint §5.8).
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik batch rekonsiliasi EOD.
- `merchant_id` (TEXT, FK, NOT NULL): **[Internal DB]** Rujukan merchant yang direkonsiliasi (`ms_merchant_bpd(merchant_id)`, `ON DELETE RESTRICT`).
- `tanggal_rekonsiliasi` (DATE, UK, NOT NULL): **[API Verbatim]** Parameter tanggal laporan harian `date={YYYY-MM-DD}` (unik per hari operasional).
- `sumber_laporan_bpd` (TEXT, NOT NULL): **[Blueprint §5.8]** Kanal perolehan laporan BPD (`SECURE_API`, `SFTP_ENCRYPTED`).
- `nama_berkas_atau_ref` (TEXT, NOT NULL): **[Internal DB]** Nama berkas SFTP atau ID referensi respons API EOD BPD.
- `checksum_laporan_sha256` (TEXT): **[Internal DB]** Hash SHA-256 integritas berkas/payload laporan harian BPD.
- `status_batch` (TEXT, NOT NULL, DEFAULT `'RUNNING'`): **[Blueprint §5.8]** Status eksekusi batch (`RUNNING`, `CLEAN`, `COMPLETED_WITH_EXCEPTIONS`, `FAILED`).
- `total_transaksi_bpd` (INTEGER, NOT NULL, DEFAULT 0): **[Internal DB]** Jumlah baris transaksi settled pada laporan BPD.
- `total_transaksi_samsat` (INTEGER, NOT NULL, DEFAULT 0): **[Internal DB]** Jumlah baris transaksi settled di DB Samsat pada tanggal sama.
- `jumlah_match` (INTEGER, NOT NULL, DEFAULT 0): **[Blueprint §5.8]** Jumlah transaksi cocok sempurna (*Rekonsiliasi bersih*).
- `jumlah_orphan_autosettled` (INTEGER, NOT NULL, DEFAULT 0): **[Blueprint §5.8]** Jumlah transaksi *orphan* (ada di BPD, belum settled di Samsat) yang berhasil di-*auto-settle*.
- `jumlah_ghost_manual_review` (INTEGER, NOT NULL, DEFAULT 0): **[Blueprint §5.8]** Jumlah transaksi *ghost* (ada di Samsat, tidak ada di BPD) yang ditandai `MANUAL_REVIEW`.
- `total_nominal_bpd` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[Internal DB]** Total nilai uang laporan BPD DIY.
- `total_nominal_samsat` (NUMERIC(15,2), NOT NULL, DEFAULT 0.00): **[Internal DB]** Total nilai uang pembukuan Samsat DIY.
- `mulai_pada` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu mulai eksekusi batch 23:00 WIB.
- `selesai_pada` (TIMESTAMPTZ, NULLABLE): **[Internal DB]** Waktu selesai eksekusi batch.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pencatatan batch.

#### 24. Tabel `trx_detail_rekonsiliasi_eod` — `[SAMSAT DIY]`
Tabel detail pencocokan per transaksi & *Exception Report* pada batch EOD untuk pelaporan lintas tim operasional (Ops Samsat, Ops Kominfo, Ops BPD) sesuai Blueprint §5.8.
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik baris detail rekonsiliasi.
- `id_rekonsiliasi_eod` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan batch induk (`trx_rekonsiliasi_eod(id)`, `ON DELETE CASCADE`).
- `id_billing_samsat` (UUID, FK, NULLABLE): **[Internal DB]** Rujukan ke `trx_billing_samsat(id)` (`ON DELETE RESTRICT`; nullable jika *orphan* tidak ditemukan referensi ID internalnya).
- `bpd_trx_id` (TEXT, NULLABLE): **[API Verbatim]** ID transaksi QRIS dari laporan EOD BPD DIY.
- `billing_samsat_id_ref` (TEXT, NULLABLE): **[API Verbatim]** Kode billing Samsat pada laporan EOD BPD DIY.
- `bpd_ref_number` (TEXT, NULLABLE): **[API Verbatim]** Nomor referensi core banking BPD pada laporan EOD.
- `nominal_bpd` (NUMERIC(15,2), NULLABLE): **[Internal DB]** Nominal yang tercatat di laporan BPD DIY.
- `nominal_samsat` (NUMERIC(15,2), NULLABLE): **[Internal DB]** Nominal yang tercatat di DB Samsat DIY.
- `klasifikasi_hasil` (TEXT, NOT NULL): **[Blueprint §5.8]** Hasil pencocokan (`MATCH`, `ORPHAN`, `GHOST`, `AMOUNT_MISMATCH`).
- `tindakan_sistem` (TEXT, NOT NULL): **[Blueprint §5.8]** Tindakan otomatis sistem (`NONE`, `AUTO_SETTLED`, `FLAGGED_MANUAL_REVIEW`).
- `status_investigasi` (TEXT, NOT NULL, DEFAULT `'CLOSED'`): **[Internal DB]** Status tindak lanjut tim Ops (`CLOSED`, `OPEN_OPS`, `RESOLVED_OPS`).
- `catatan_exception` (TEXT, NULLABLE): **[Internal DB]** Rincian anomali atau hasil investigasi manual tim Ops.
- `resolved_at` (TIMESTAMPTZ, NULLABLE): **[Internal DB]** Waktu penyelesaian investigasi anomali.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pencatatan hasil pencocokan.

---

### 3.6 Kategori Tabel Log Audit & Jejak Forensik (`log_`)

#### 25. Tabel `log_transisi_status_billing` — `[SAMSAT DIY]`
Tabel rekam jejak forensik *append-only* (dilindungi trigger immutability) yang mencatat setiap transisi State Machine resmi (maupun upaya transisi invalid yang ditolak) pada `trx_billing_samsat` (Blueprint §4 & §10).
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik log transisi state.
- `id_billing_samsat` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan billing terkait (`trx_billing_samsat(id)`, `ON DELETE RESTRICT`).
- `status_dari` (TEXT, FK, NULLABLE): **[Blueprint §4]** Status asal merujuk `ref_status_transaksi(kode_status)` (`NULL` saat pembuatan awal).
- `status_ke` (TEXT, FK, NOT NULL): **[Blueprint §4]** Status tujuan merujuk `ref_status_transaksi(kode_status)`.
- `trigger_event` (TEXT, NOT NULL): **[Blueprint §4]** Pemicu transisi (misal: `USER_CREATE_BILLING`, `BPD_QRIS_ISSUED`, `BPD_WEBHOOK_PAID`, `SAMSAT_SETTLED`, `CRON_TTL_EXPIRED`, `USER_MANUAL_CANCEL`, `SAMSAT_SETTLE_ERROR`, `EOD_AUTO_SETTLE`, `DLQ_ESCALATED`).
- `id_institusi_aktor` (UUID, FK, NOT NULL): **[Blueprint §4]** Institusi pemicu transisi (`ref_institusi(id)`).
- `is_valid_transition` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Blueprint §10]** Penanda validitas transisi (mencatat upaya transisi ilegal bila terjadi).
- `keterangan` (TEXT): **[Internal DB]** Catatan teknis tambahan konteks transisi.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu kejadian transisi (diindeks BRIN + B-tree).

#### 26. Tabel `log_jejak_api` — `[SHARED/INFRA]`
Tabel audit *append-only* pertukaran pesan API Gateway / JSS Service Mesh antar-institusi yang selaras dengan panel *Live Payload Tracing* (`prototype_mobile_pkb.html` `#traceTerminal`), standar `meta.request_id` (Blueprint §9), serta aturan masking NIK UU PDP (Blueprint §7.3).
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik rekaman jejak API.
- `request_id` (TEXT, NOT NULL): **[API Verbatim]** Korelasi header `X-Request-ID` / `meta.request_id` (UUID v4).
- `id_institusi_pengirim` (UUID, FK, NOT NULL): **[Internal DB]** Institusi pengirim request (`ref_institusi(id)`).
- `id_institusi_penerima` (UUID, FK, NOT NULL): **[Internal DB]** Institusi penerima request (`ref_institusi(id)`).
- `http_method` (TEXT, NOT NULL): **[API Verbatim]** Metode HTTP (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).
- `endpoint_path` (TEXT, NOT NULL): **[API Verbatim]** Path endpoint tanpa NIK plaintext (misal: `/api/v2/kendaraan?nik=347101******0002`, `/api/v2/billing/create`).
- `api_version` (TEXT, NOT NULL): **[Blueprint §9]** Versi API berpola `v{n}` (`v1`, `v2`, serta mendukung kenaikan versi mayor masa depan seperti `v3` tanpa migrasi DDL via `CHECK (api_version ~ '^v[1-9][0-9]*$')`).
- `idempotency_key` (TEXT, NULLABLE): **[API Verbatim]** Nilai `X-Idempotency-Key` jika ada.
- `http_status_code` (INTEGER, NOT NULL): **[API Verbatim]** Kode status respons HTTP (`200`, `401`, `403`, `404`, `409`, `503`).
- `latency_ms` (INTEGER, NOT NULL): **[Prototype L1208]** Durasi respons dalam milidetik (SLA inquiry `< 250ms`).
- `is_mtls_verified` (BOOLEAN, NOT NULL, DEFAULT TRUE): **[Blueprint §7.1]** Hasil validasi sertifikat klien mTLS.
- `is_hmac_verified` (BOOLEAN, NULLABLE): **[Blueprint §5.5]** Hasil validasi signature HMAC-SHA256 (`NULL` untuk endpoint GET non-webhook).
- `is_replay_rejected` (BOOLEAN, NOT NULL, DEFAULT FALSE): **[Blueprint §5.5]** Penanda penolakan `401 Unauthorized` akibat timestamp `> 300` detik.
- `source_ip` (INET, NOT NULL): **[Blueprint §7.1]** Alamat IP pengirim yang tervalidasi IP Whitelist.
- `request_payload_masked` (JSONB, NOT NULL, DEFAULT `'{}'::jsonb`): **[Internal DB — UU PDP]** Cuplikan request body tersanitasi (NIK wajib tersamar `347101******0002`).
- `response_payload_masked` (JSONB, NOT NULL, DEFAULT `'{}'::jsonb`): **[Internal DB — UU PDP]** Cuplikan response body tersanitasi.
- `error_message` (TEXT, NULLABLE): **[Internal DB]** Pesan error jika HTTP status bukan `2xx`.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu eksekusi request (diindeks BRIN + B-tree).

#### 27. Tabel `log_eksekusi_cron_unlock` — `[SAMSAT DIY]`
Tabel audit *append-only* eksekusi Scheduler Cron 1-Menit Samsat DIY untuk pelepasan otomatis lock tagihan kedaluwarsa (`BILLING_LOCKED` / `QRIS_GENERATED` di mana `expired_at < NOW()`, Blueprint §5.7 & Prototype L1677).
- `id` (UUID, PK, `DEFAULT gen_random_uuid()`): **[Internal DB]** Pengidentifikasi unik rekaman eksekusi cron.
- `id_parameter_biller` (UUID, FK, NOT NULL): **[Internal DB]** Rujukan profil konfigurasi biller aktif (`cfg_parameter_biller_samsat(id)`, `ON DELETE RESTRICT`).
- `mulai_pada` (TIMESTAMPTZ, NOT NULL): **[Internal DB]** Waktu mulai siklus cron 1-menit.
- `selesai_pada` (TIMESTAMPTZ, NOT NULL): **[Internal DB]** Waktu selesai siklus cron (`CHECK (selesai_pada >= mulai_pada)`).
- `jumlah_billing_kedaluwarsa` (INTEGER, NOT NULL, DEFAULT 0): **[Blueprint §5.7]** Jumlah billing aktif kedaluwarsa yang terdeteksi.
- `jumlah_lock_dilepas` (INTEGER, NOT NULL, DEFAULT 0): **[Blueprint §5.7]** Jumlah lock yang berhasil diubah menjadi `EXPIRED`.
- `jumlah_webhook_expired_antre` (INTEGER, NOT NULL, DEFAULT 0): **[Blueprint §5.7]** Jumlah notifikasi `POST /webhook/v2/billing-expired` yang dimasukkan ke `trx_antrean_webhook`.
- `status_eksekusi` (TEXT, NOT NULL): **[Internal DB]** Status eksekusi job (`BERHASIL`, `GAGAL`, `PARSIAL`).
- `error_message` (TEXT, NULLABLE): **[Internal DB]** Detail error jika eksekusi cron gagal/parsial.
- `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT NOW()): **[Internal DB]** Waktu pencatatan log eksekusi cron.

---

## 4. Skrip DDL Lengkap PostgreSQL 16+

```sql
-- ============================================================================
-- DDL ARSITEKTUR BASIS DATA INTEGRASI PEMBAYARAN PKB PROVINSI D.I. YOGYAKARTA
-- KOMINFO (JSS) x BPKAD / SAMSAT DIY x BANK BPD DIY
-- STANDAR POSTGRESQL 16+ | CLEAN ARCHITECTURE | 3NF | UU PDP NO. 27/2022
-- VERSI 1.0.0 (27 TABEL, 6 PREFIKS BAKU, 6 SWIMLANE PROSES OPTIMAL)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- FUNGSI TRIGGER UTILITAS: UPDATED_AT OTOMATIS
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION fn_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. TABEL REFERENSI (ref_) — 4 TABEL
-- ----------------------------------------------------------------------------

CREATE TABLE ref_institusi (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kode_institusi TEXT NOT NULL
        CHECK (kode_institusi IN ('KOMINFO_JSS', 'SAMSAT_DIY', 'BPD_DIY')),
    nama_institusi TEXT NOT NULL CHECK (LENGTH(nama_institusi) <= 150),
    peran_arsitektur TEXT NOT NULL
        CHECK (peran_arsitektur IN (
            'PORTAL_IDENTITY',
            'TAX_AUTHORITY_MERCHANT',
            'PAYMENT_GATEWAY_ACQUIRER'
        )),
    is_pjp_berizin_bi BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ref_institusi_kode UNIQUE (kode_institusi)
);

COMMENT ON TABLE ref_institusi IS '[SHARED/INFRA] Referensi 3 institusi integrasi PKB Pemda DIY beserta mandat regulasi BI.';

CREATE TABLE ref_status_transaksi (
    kode_status TEXT PRIMARY KEY
        CHECK (kode_status IN (
            'INITIATED',
            'BILLING_LOCKED',
            'QRIS_GENERATED',
            'PAID',
            'SETTLED',
            'EXPIRED',
            'CANCELLED',
            'PAID_PENDING_SETTLE',
            'MANUAL_REVIEW'
        )),
    label_status TEXT NOT NULL CHECK (LENGTH(label_status) <= 100),
    urutan_tahap INTEGER NOT NULL CHECK (urutan_tahap BETWEEN 1 AND 9),
    is_active_lock BOOLEAN NOT NULL DEFAULT FALSE,
    is_terminal BOOLEAN NOT NULL DEFAULT FALSE,
    aktor_berwenang TEXT NOT NULL
        CHECK (aktor_berwenang IN ('KOMINFO', 'SAMSAT', 'BPD', 'SAMSAT_CRON', 'SYSTEM_OPS')),
    deskripsi TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ref_status_transaksi_urutan ON ref_status_transaksi (urutan_tahap);

COMMENT ON TABLE ref_status_transaksi IS '[SHARED/INFRA] State Machine resmi 9 status transaksi (Blueprint §4) sebagai referensi tunggal 3 pihak.';

CREATE TABLE ref_komponen_pajak (
    kode_komponen TEXT PRIMARY KEY
        CHECK (LENGTH(kode_komponen) BETWEEN 2 AND 30),
    nama_komponen TEXT NOT NULL CHECK (LENGTH(nama_komponen) <= 120),
    instansi_penerima TEXT NOT NULL CHECK (LENGTH(instansi_penerima) <= 120),
    urutan_tampilan INTEGER NOT NULL DEFAULT 1 CHECK (urutan_tampilan >= 1),
    is_wajib_tahunan BOOLEAN NOT NULL DEFAULT TRUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ref_komponen_pajak_urutan ON ref_komponen_pajak (urutan_tampilan);

COMMENT ON TABLE ref_komponen_pajak IS '[SAMSAT DIY] Master komponen penerimaan PKB (PKB, SWDKLLJ, PNBP_STNK); extensible tanpa perubahan DDL.';

CREATE TABLE ref_status_pajak_tahunan (
    kode_status TEXT PRIMARY KEY
        CHECK (kode_status IN ('TERTUNGGAK', 'BERJALAN', 'LUNAS')),
    label_status TEXT NOT NULL CHECK (LENGTH(label_status) <= 60),
    is_unpaid BOOLEAN NOT NULL,
    urutan_fifo INTEGER NOT NULL CHECK (urutan_fifo >= 1),
    deskripsi TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_ref_status_pajak_tahunan_fifo ON ref_status_pajak_tahunan (urutan_fifo);

COMMENT ON TABLE ref_status_pajak_tahunan IS '[SAMSAT DIY] Referensi status ketetapan pajak tahunan (unpaid_years vs paid_history) untuk penegakan FIFO.';

-- ----------------------------------------------------------------------------
-- 2. TABEL DATA INDUK (ms_) — 4 TABEL
-- ----------------------------------------------------------------------------

CREATE TABLE ms_akun_warga_jss (
    id_jss TEXT PRIMARY KEY CHECK (LENGTH(id_jss) BETWEEN 3 AND 64),
    nik_encrypted BYTEA NOT NULL,
    nik_hash TEXT NOT NULL CHECK (LENGTH(nik_hash) = 64),
    nik_masked TEXT NOT NULL CHECK (nik_masked ~ '^[0-9]{6}\*{6}[0-9]{4}$'),
    nama_lengkap TEXT NOT NULL CHECK (LENGTH(nama_lengkap) <= 200),
    inisial_avatar TEXT CHECK (inisial_avatar IS NULL OR LENGTH(inisial_avatar) <= 4),
    unit_portal TEXT NOT NULL DEFAULT 'Balaikota Virtual Kota Yogyakarta'
        CHECK (LENGTH(unit_portal) <= 150),
    is_nik_verified BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ms_akun_warga_jss_nik_hash UNIQUE (nik_hash)
);

CREATE INDEX idx_ms_akun_warga_jss_active_created ON ms_akun_warga_jss (created_at DESC) WHERE is_active = TRUE;

CREATE TRIGGER trg_ms_akun_warga_jss_updated_at
    BEFORE UPDATE ON ms_akun_warga_jss
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMENT ON TABLE ms_akun_warga_jss IS '[KOMINFO/JSS] Master akun warga SSO JSS dengan enkripsi AES-256 & blind index NIK (UU PDP No. 27/2022).';
COMMENT ON COLUMN ms_akun_warga_jss.nik_encrypted IS 'Ciphertext AES-256 NIK; tidak boleh pernah diekspos ke JWT, URL, atau log.';
COMMENT ON COLUMN ms_akun_warga_jss.nik_masked IS 'Format masker baku 347101******0002 untuk tampilan UI dan audit.';

CREATE TABLE ms_wajib_pajak_samsat (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nik_encrypted BYTEA NOT NULL,
    nik_hash TEXT NOT NULL CHECK (LENGTH(nik_hash) = 64),
    nik_masked TEXT NOT NULL CHECK (nik_masked ~ '^[0-9]{6}\*{6}[0-9]{4}$'),
    nama_pemilik TEXT NOT NULL CHECK (LENGTH(nama_pemilik) <= 200),
    alamat_domisili TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ms_wajib_pajak_samsat_nik_hash UNIQUE (nik_hash)
);

CREATE TRIGGER trg_ms_wajib_pajak_samsat_updated_at
    BEFORE UPDATE ON ms_wajib_pajak_samsat
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMENT ON TABLE ms_wajib_pajak_samsat IS '[SAMSAT DIY] Data induk Wajib Pajak otoritatif pada Core Tax DB Samsat DIY.';

CREATE TABLE ms_kendaraan_samsat (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_wajib_pajak UUID NOT NULL REFERENCES ms_wajib_pajak_samsat (id) ON DELETE RESTRICT,
    nopol TEXT NOT NULL CHECK (LENGTH(nopol) BETWEEN 4 AND 20),
    nopol_normalized TEXT NOT NULL CHECK (nopol_normalized ~ '^[A-Z0-9]{4,15}$'),
    merk TEXT NOT NULL CHECK (LENGTH(merk) <= 80),
    tipe TEXT NOT NULL CHECK (LENGTH(tipe) <= 150),
    tahun_rakit INTEGER CHECK (tahun_rakit IS NULL OR tahun_rakit BETWEEN 1950 AND 2100),
    no_rangka TEXT NOT NULL CHECK (LENGTH(no_rangka) BETWEEN 5 AND 50),
    no_mesin TEXT NOT NULL CHECK (LENGTH(no_mesin) BETWEEN 5 AND 50),
    masa_pajak DATE NOT NULL,
    status_tagihan TEXT NOT NULL
        CHECK (status_tagihan ~ '^(LUNAS|PERIODE_BERJALAN|MENUNGGAK_[1-9][0-9]*_TAHUN)$'),
    jumlah_tahun_menunggak INTEGER NOT NULL DEFAULT 0 CHECK (jumlah_tahun_menunggak >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ms_kendaraan_samsat_nopol UNIQUE (nopol),
    CONSTRAINT uq_ms_kendaraan_samsat_nopol_norm UNIQUE (nopol_normalized),
    CONSTRAINT uq_ms_kendaraan_samsat_no_rangka UNIQUE (no_rangka),
    CONSTRAINT uq_ms_kendaraan_samsat_no_mesin UNIQUE (no_mesin)
);

CREATE INDEX idx_ms_kendaraan_samsat_wajib_pajak ON ms_kendaraan_samsat (id_wajib_pajak);
CREATE INDEX idx_ms_kendaraan_samsat_status ON ms_kendaraan_samsat (status_tagihan) WHERE is_active = TRUE;

CREATE TRIGGER trg_ms_kendaraan_samsat_updated_at
    BEFORE UPDATE ON ms_kendaraan_samsat
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMENT ON TABLE ms_kendaraan_samsat IS '[SAMSAT DIY] Data induk objek pajak kendaraan bermotor terdaftar di Provinsi DIY.';

CREATE TABLE ms_merchant_bpd (
    merchant_id TEXT PRIMARY KEY CHECK (LENGTH(merchant_id) BETWEEN 3 AND 64),
    id_institusi UUID NOT NULL REFERENCES ref_institusi (id) ON DELETE RESTRICT,
    nmid TEXT NOT NULL CHECK (LENGTH(nmid) BETWEEN 5 AND 40),
    nama_merchant TEXT NOT NULL CHECK (LENGTH(nama_merchant) <= 150),
    nama_tampilan_qris TEXT NOT NULL CHECK (LENGTH(nama_tampilan_qris) <= 100),
    pjp_nama TEXT NOT NULL DEFAULT 'BANK BPD DIY' CHECK (LENGTH(pjp_nama) <= 100),
    nomor_rekening_rkud TEXT NOT NULL CHECK (LENGTH(nomor_rekening_rkud) BETWEEN 6 AND 40),
    qris_ttl_menit_default INTEGER NOT NULL DEFAULT 15 CHECK (qris_ttl_menit_default BETWEEN 1 AND 60),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ms_merchant_bpd_nmid UNIQUE (nmid)
);

CREATE INDEX idx_ms_merchant_bpd_institusi ON ms_merchant_bpd (id_institusi);

CREATE TRIGGER trg_ms_merchant_bpd_updated_at
    BEFORE UPDATE ON ms_merchant_bpd
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMENT ON TABLE ms_merchant_bpd IS '[BPD DIY] Registry Merchant resmi Pemda DIY (Samsat DIY) dan rekening settlement RKUD.';

-- ----------------------------------------------------------------------------
-- 3. TABEL SISTEM, SESI & KEAMANAN (sys_) — 3 TABEL
-- ----------------------------------------------------------------------------

CREATE TABLE sys_sesi_jss (
    session_id_hash TEXT PRIMARY KEY CHECK (LENGTH(session_id_hash) = 64),
    id_jss TEXT NOT NULL REFERENCES ms_akun_warga_jss (id_jss) ON DELETE CASCADE,
    nik_encrypted_session BYTEA NOT NULL,
    ip_address INET,
    user_agent TEXT,
    is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_accessed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_sys_sesi_jss_expiry CHECK (expires_at > created_at)
);

CREATE INDEX idx_sys_sesi_jss_id_jss ON sys_sesi_jss (id_jss);
CREATE INDEX idx_sys_sesi_jss_active_expiry ON sys_sesi_jss (expires_at) WHERE is_revoked = FALSE;

COMMENT ON TABLE sys_sesi_jss IS '[KOMINFO/JSS] Server-side session store penyimpan NIK terenkripsi AES-256 (NIK dilarang pada JWT klien).';

CREATE TABLE sys_kredensial_integrasi (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_institusi_pengirim UUID NOT NULL REFERENCES ref_institusi (id) ON DELETE RESTRICT,
    id_institusi_penerima UUID NOT NULL REFERENCES ref_institusi (id) ON DELETE RESTRICT,
    api_key_hash TEXT NOT NULL CHECK (LENGTH(api_key_hash) = 64),
    hmac_secret_vault_ref TEXT NOT NULL CHECK (LENGTH(hmac_secret_vault_ref) <= 255),
    mtls_cert_fingerprint TEXT NOT NULL CHECK (LENGTH(mtls_cert_fingerprint) BETWEEN 32 AND 128),
    allowed_ip_cidrs JSONB NOT NULL DEFAULT '[]'::jsonb
        CHECK (jsonb_typeof(allowed_ip_cidrs) = 'array'),
    anti_replay_window_detik INTEGER NOT NULL DEFAULT 300 CHECK (anti_replay_window_detik BETWEEN 30 AND 600),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    expired_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_sys_kredensial_api_key_hash UNIQUE (api_key_hash),
    CONSTRAINT chk_sys_kredensial_beda_institusi CHECK (id_institusi_pengirim <> id_institusi_penerima)
);

CREATE INDEX idx_sys_kredensial_pengirim ON sys_kredensial_integrasi (id_institusi_pengirim);
CREATE INDEX idx_sys_kredensial_penerima ON sys_kredensial_integrasi (id_institusi_penerima);
CREATE INDEX idx_sys_kredensial_pair_active
    ON sys_kredensial_integrasi (id_institusi_pengirim, id_institusi_penerima)
    WHERE is_active = TRUE;

CREATE TRIGGER trg_sys_kredensial_integrasi_updated_at
    BEFORE UPDATE ON sys_kredensial_integrasi
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMENT ON TABLE sys_kredensial_integrasi IS '[SHARED/INFRA] Kredensial 5 lapisan (mTLS, API Key hash, Vault HMAC ref, IP Whitelist, anti-replay 300s).';

CREATE TABLE sys_kunci_idempotensi (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_institusi_penerima UUID NOT NULL REFERENCES ref_institusi (id) ON DELETE RESTRICT,
    tahap_integrasi TEXT NOT NULL
        CHECK (tahap_integrasi IN (
            'BILLING_CREATE',
            'QRIS_GENERATE',
            'WEBHOOK_BPD_TO_SAMSAT',
            'WEBHOOK_SAMSAT_TO_KOMINFO',
            'WEBHOOK_BILLING_EXPIRED',
            'BILLING_CANCEL'
        )),
    idempotency_key TEXT NOT NULL CHECK (LENGTH(idempotency_key) BETWEEN 4 AND 128),
    request_hash_sha256 TEXT CHECK (request_hash_sha256 IS NULL OR LENGTH(request_hash_sha256) = 64),
    response_status_code INTEGER CHECK (response_status_code IS NULL OR response_status_code BETWEEN 100 AND 599),
    response_snapshot JSONB CHECK (response_snapshot IS NULL OR jsonb_typeof(response_snapshot) = 'object'),
    status_proses TEXT NOT NULL DEFAULT 'PROCESSING'
        CHECK (status_proses IN ('PROCESSING', 'COMPLETED', 'FAILED')),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_sys_kunci_idempotensi_canonical UNIQUE (id_institusi_penerima, tahap_integrasi, idempotency_key),
    CONSTRAINT chk_sys_kunci_idempotensi_expiry CHECK (expires_at > created_at)
);

CREATE INDEX idx_sys_kunci_idempotensi_penerima ON sys_kunci_idempotensi (id_institusi_penerima);
CREATE INDEX idx_sys_kunci_idempotensi_expires ON sys_kunci_idempotensi (expires_at);

CREATE TRIGGER trg_sys_kunci_idempotensi_updated_at
    BEFORE UPDATE ON sys_kunci_idempotensi
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMENT ON TABLE sys_kunci_idempotensi IS '[SHARED/INFRA] Guard idempotensi kanonis lintas tahap integrasi & event webhook (Blueprint §6.2).';

-- ----------------------------------------------------------------------------
-- 4. TABEL KONFIGURASI INTEGRASI & BILLER (cfg_) — 2 TABEL
-- ----------------------------------------------------------------------------

CREATE TABLE cfg_kebijakan_integrasi (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kode_kebijakan TEXT NOT NULL CHECK (LENGTH(kode_kebijakan) BETWEEN 3 AND 64),
    id_institusi_pengirim UUID NOT NULL REFERENCES ref_institusi (id) ON DELETE RESTRICT,
    id_institusi_penerima UUID NOT NULL REFERENCES ref_institusi (id) ON DELETE RESTRICT,
    endpoint_path TEXT NOT NULL CHECK (LENGTH(endpoint_path) <= 200),
    http_method TEXT NOT NULL CHECK (http_method IN ('GET', 'POST', 'DELETE')),
    api_version TEXT NOT NULL CHECK (api_version ~ '^v[1-9][0-9]*$'),
    timeout_detik INTEGER NOT NULL CHECK (timeout_detik > 0),
    max_retry INTEGER NOT NULL DEFAULT 0 CHECK (max_retry >= 0),
    strategi_retry TEXT NOT NULL
        CHECK (strategi_retry IN ('NONE', 'LINEAR_BACKOFF', 'EXPONENTIAL_BACKOFF')),
    backoff_awal_detik INTEGER NOT NULL DEFAULT 0 CHECK (backoff_awal_detik >= 0),
    is_idempotent BOOLEAN NOT NULL DEFAULT TRUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_cfg_kebijakan_integrasi_kode UNIQUE (kode_kebijakan),
    CONSTRAINT chk_cfg_kebijakan_beda_institusi CHECK (id_institusi_pengirim <> id_institusi_penerima)
);

CREATE INDEX idx_cfg_kebijakan_pengirim ON cfg_kebijakan_integrasi (id_institusi_pengirim);
CREATE INDEX idx_cfg_kebijakan_penerima ON cfg_kebijakan_integrasi (id_institusi_penerima);

CREATE TRIGGER trg_cfg_kebijakan_integrasi_updated_at
    BEFORE UPDATE ON cfg_kebijakan_integrasi
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMENT ON TABLE cfg_kebijakan_integrasi IS '[SHARED/INFRA] Matriks timeout, max retry, backoff & API version per endpoint (Blueprint §7.2 & §9).';

CREATE TABLE cfg_parameter_biller_samsat (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_institusi UUID NOT NULL REFERENCES ref_institusi (id) ON DELETE RESTRICT,
    kode_konfigurasi TEXT NOT NULL CHECK (LENGTH(kode_konfigurasi) BETWEEN 3 AND 64),
    is_fifo_enforced BOOLEAN NOT NULL DEFAULT TRUE,
    is_akumulasi_multi_tahun BOOLEAN NOT NULL DEFAULT TRUE,
    billing_ttl_menit INTEGER NOT NULL DEFAULT 15 CHECK (billing_ttl_menit BETWEEN 1 AND 60),
    cron_unlock_interval_detik INTEGER NOT NULL DEFAULT 60 CHECK (cron_unlock_interval_detik >= 10),
    eod_recon_jam_wib TIME NOT NULL DEFAULT '23:00:00',
    sla_orphan_resolve_jam_wib TIME NOT NULL DEFAULT '06:00:00',
    biaya_admin_kanal_jss NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (biaya_admin_kanal_jss >= 0),
    dlq_alert_sla_menit INTEGER NOT NULL DEFAULT 30 CHECK (dlq_alert_sla_menit >= 1),
    dasar_hukum_eskkp TEXT NOT NULL DEFAULT 'UU ITE No. 1/2024 & Pergub DIY',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_cfg_parameter_biller_kode UNIQUE (kode_konfigurasi)
);

CREATE INDEX idx_cfg_parameter_biller_institusi ON cfg_parameter_biller_samsat (id_institusi);

CREATE TRIGGER trg_cfg_parameter_biller_samsat_updated_at
    BEFORE UPDATE ON cfg_parameter_biller_samsat
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMENT ON TABLE cfg_parameter_biller_samsat IS '[SAMSAT DIY] Parameter operasional FIFO, TTL 15 menit, cron unlock 1 menit, EOD 23:00 WIB & biaya admin Rp 0.';

-- ----------------------------------------------------------------------------
-- 5. TABEL TRANSAKSI & OPERASIONAL (trx_) — 11 TABEL
-- ----------------------------------------------------------------------------

CREATE TABLE trx_tagihan_pajak_tahunan (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_kendaraan UUID NOT NULL REFERENCES ms_kendaraan_samsat (id) ON DELETE RESTRICT,
    tahun_pajak INTEGER NOT NULL CHECK (tahun_pajak BETWEEN 1990 AND 2100),
    status_pajak TEXT NOT NULL REFERENCES ref_status_pajak_tahunan (kode_status) ON DELETE RESTRICT,
    jatuh_tempo DATE NOT NULL,
    masa_pajak_berakhir DATE NOT NULL,
    bulan_tunggakan INTEGER NOT NULL DEFAULT 0 CHECK (bulan_tunggakan >= 0),
    nominal_subtotal NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (nominal_subtotal >= 0),
    tanggal_bayar DATE,
    ntpn TEXT CHECK (ntpn IS NULL OR LENGTH(ntpn) <= 64),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_tagihan_kendaraan_tahun UNIQUE (id_kendaraan, tahun_pajak),
    CONSTRAINT chk_trx_tagihan_lunas_metadata CHECK (
        (status_pajak = 'LUNAS' AND tanggal_bayar IS NOT NULL AND ntpn IS NOT NULL)
        OR (status_pajak IN ('TERTUNGGAK', 'BERJALAN') AND tanggal_bayar IS NULL AND ntpn IS NULL)
    )
);

CREATE INDEX idx_trx_tagihan_kendaraan ON trx_tagihan_pajak_tahunan (id_kendaraan);
CREATE INDEX idx_trx_tagihan_status ON trx_tagihan_pajak_tahunan (status_pajak);
CREATE INDEX idx_trx_tagihan_fifo_unpaid
    ON trx_tagihan_pajak_tahunan (id_kendaraan, tahun_pajak ASC)
    WHERE status_pajak IN ('TERTUNGGAK', 'BERJALAN');
CREATE INDEX idx_trx_tagihan_ntpn
    ON trx_tagihan_pajak_tahunan (ntpn)
    WHERE ntpn IS NOT NULL;

CREATE TRIGGER trg_trx_tagihan_pajak_tahunan_updated_at
    BEFORE UPDATE ON trx_tagihan_pajak_tahunan
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMENT ON TABLE trx_tagihan_pajak_tahunan IS '[SAMSAT DIY] Ledger ketetapan pajak tahunan per kendaraan (unpaid_years FIFO & paid_history).';

CREATE TABLE trx_rincian_komponen_tagihan (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_tagihan_tahunan UUID NOT NULL REFERENCES trx_tagihan_pajak_tahunan (id) ON DELETE CASCADE,
    kode_komponen TEXT NOT NULL REFERENCES ref_komponen_pajak (kode_komponen) ON DELETE RESTRICT,
    nominal_pokok NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (nominal_pokok >= 0),
    nominal_denda NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (nominal_denda >= 0),
    nominal_jumlah NUMERIC(15,2) GENERATED ALWAYS AS (nominal_pokok + nominal_denda) STORED,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_rincian_tagihan_komponen UNIQUE (id_tagihan_tahunan, kode_komponen)
);

CREATE INDEX idx_trx_rincian_tagihan_tahunan ON trx_rincian_komponen_tagihan (id_tagihan_tahunan);
CREATE INDEX idx_trx_rincian_kode_komponen ON trx_rincian_komponen_tagihan (kode_komponen);

CREATE TRIGGER trg_trx_rincian_komponen_tagihan_updated_at
    BEFORE UPDATE ON trx_rincian_komponen_tagihan
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMENT ON TABLE trx_rincian_komponen_tagihan IS '[SAMSAT DIY] Normalisasi 3NF rincian Pokok & Denda per komponen (PKB, SWDKLLJ, PNBP) mendukung tabel e-SKKP.';

CREATE TABLE trx_transaksi_jss (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trx_kominfo_id TEXT NOT NULL CHECK (LENGTH(trx_kominfo_id) BETWEEN 8 AND 100),
    id_jss TEXT NOT NULL REFERENCES ms_akun_warga_jss (id_jss) ON DELETE RESTRICT,
    nopol TEXT NOT NULL CHECK (LENGTH(nopol) BETWEEN 4 AND 20),
    periode_label TEXT NOT NULL CHECK (LENGTH(periode_label) <= 50),
    total_nominal NUMERIC(15,2) NOT NULL CHECK (total_nominal > 0),
    status_transaksi TEXT NOT NULL DEFAULT 'INITIATED'
        REFERENCES ref_status_transaksi (kode_status) ON DELETE RESTRICT,
    billing_samsat_id TEXT CHECK (billing_samsat_id IS NULL OR LENGTH(billing_samsat_id) <= 64),
    qr_string TEXT,
    expired_at TIMESTAMPTZ,
    ntpn TEXT CHECK (ntpn IS NULL OR LENGTH(ntpn) <= 64),
    masa_pajak_baru DATE,
    skkp_download_url TEXT,
    settled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_transaksi_jss_kominfo_id UNIQUE (trx_kominfo_id)
);

CREATE INDEX idx_trx_transaksi_jss_id_jss ON trx_transaksi_jss (id_jss, created_at DESC);
CREATE INDEX idx_trx_transaksi_jss_status ON trx_transaksi_jss (status_transaksi);
CREATE UNIQUE INDEX uq_trx_transaksi_jss_billing_id
    ON trx_transaksi_jss (billing_samsat_id)
    WHERE billing_samsat_id IS NOT NULL;
CREATE INDEX idx_trx_transaksi_jss_ntpn
    ON trx_transaksi_jss (ntpn)
    WHERE ntpn IS NOT NULL;

CREATE TRIGGER trg_trx_transaksi_jss_updated_at
    BEFORE UPDATE ON trx_transaksi_jss
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMENT ON TABLE trx_transaksi_jss IS '[KOMINFO/JSS] Cermin transaksi lokal JSS untuk polling cache-first & arsip tautan e-SKKP (read-only consumer).';

CREATE TABLE trx_billing_samsat (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    billing_samsat_id TEXT NOT NULL CHECK (LENGTH(billing_samsat_id) BETWEEN 6 AND 64),
    trx_kominfo_id TEXT REFERENCES trx_transaksi_jss (trx_kominfo_id) ON DELETE RESTRICT,
    id_kendaraan UUID NOT NULL REFERENCES ms_kendaraan_samsat (id) ON DELETE RESTRICT,
    id_wajib_pajak UUID NOT NULL REFERENCES ms_wajib_pajak_samsat (id) ON DELETE RESTRICT,
    id_parameter_biller UUID REFERENCES cfg_parameter_biller_samsat (id) ON DELETE SET NULL,
    periode_label TEXT NOT NULL CHECK (LENGTH(periode_label) <= 50),
    total_pkb_pokok NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (total_pkb_pokok >= 0),
    total_swdkllj_pokok NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (total_swdkllj_pokok >= 0),
    total_pnbp NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (total_pnbp >= 0),
    total_denda_pkb NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (total_denda_pkb >= 0),
    total_denda_swdkllj NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (total_denda_swdkllj >= 0),
    total_denda_akumulasi NUMERIC(15,2) GENERATED ALWAYS AS (total_denda_pkb + total_denda_swdkllj) STORED,
    biaya_admin NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (biaya_admin >= 0),
    total_nominal NUMERIC(15,2) NOT NULL CHECK (total_nominal > 0),
    masa_pajak_baru DATE NOT NULL,
    status_transaksi TEXT NOT NULL DEFAULT 'BILLING_LOCKED'
        REFERENCES ref_status_transaksi (kode_status) ON DELETE RESTRICT,
    locked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expired_at TIMESTAMPTZ NOT NULL,
    bpd_trx_id TEXT CHECK (bpd_trx_id IS NULL OR LENGTH(bpd_trx_id) <= 64),
    bpd_ref_number TEXT CHECK (bpd_ref_number IS NULL OR LENGTH(bpd_ref_number) <= 100),
    paid_at TIMESTAMPTZ,
    settled_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    alasan_pembatalan TEXT,
    settlement_retry_count INTEGER NOT NULL DEFAULT 0 CHECK (settlement_retry_count >= 0),
    lock_version INTEGER NOT NULL DEFAULT 1 CHECK (lock_version >= 1),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_billing_samsat_code UNIQUE (billing_samsat_id),
    CONSTRAINT chk_trx_billing_samsat_expiry CHECK (expired_at > locked_at),
    CONSTRAINT chk_trx_billing_samsat_sum CHECK (
        total_nominal = (
            total_pkb_pokok
            + total_swdkllj_pokok
            + total_pnbp
            + total_denda_pkb
            + total_denda_swdkllj
            + biaya_admin
        )
    )
);

-- Indeks B-tree eksplisit untuk seluruh kolom Foreign Key (full B-tree agar FK check optimal)
CREATE UNIQUE INDEX uq_trx_billing_samsat_kominfo_id ON trx_billing_samsat (trx_kominfo_id);
CREATE INDEX idx_trx_billing_samsat_kendaraan ON trx_billing_samsat (id_kendaraan);
CREATE INDEX idx_trx_billing_samsat_wajib_pajak ON trx_billing_samsat (id_wajib_pajak);
CREATE INDEX idx_trx_billing_samsat_param_biller ON trx_billing_samsat (id_parameter_biller);
CREATE INDEX idx_trx_billing_samsat_status ON trx_billing_samsat (status_transaksi);

-- ATOMIC ANTI-DOUBLE-PAYMENT LOCK: Maksimal 1 billing aktif per kendaraan pada saat bersamaan
CREATE UNIQUE INDEX uq_trx_billing_samsat_active_lock
    ON trx_billing_samsat (id_kendaraan)
    WHERE status_transaksi IN ('BILLING_LOCKED', 'QRIS_GENERATED');

-- CRON AUTO-UNLOCK 1 MENIT (Blueprint §5.7): Scan cepat khusus billing aktif yang melewati TTL
CREATE INDEX idx_trx_billing_samsat_expired_cron
    ON trx_billing_samsat (expired_at)
    WHERE status_transaksi IN ('BILLING_LOCKED', 'QRIS_GENERATED');

-- Korelasi unik bpd_trx_id & pemantauan antrean self-healing PAID_PENDING_SETTLE
CREATE UNIQUE INDEX uq_trx_billing_samsat_bpd_trx_id
    ON trx_billing_samsat (bpd_trx_id)
    WHERE bpd_trx_id IS NOT NULL;
CREATE INDEX idx_trx_billing_samsat_pending_settle
    ON trx_billing_samsat (updated_at)
    WHERE status_transaksi IN ('PAID_PENDING_SETTLE', 'MANUAL_REVIEW');

CREATE TRIGGER trg_trx_billing_samsat_updated_at
    BEFORE UPDATE ON trx_billing_samsat
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMENT ON TABLE trx_billing_samsat IS '[SAMSAT DIY] Billing akumulasi FIFO & Distributed Lock Manager anti double-payment.';

CREATE TABLE trx_billing_item_tahun (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_billing_samsat UUID NOT NULL REFERENCES trx_billing_samsat (id) ON DELETE CASCADE,
    id_tagihan_tahunan UUID NOT NULL REFERENCES trx_tagihan_pajak_tahunan (id) ON DELETE RESTRICT,
    tahun_pajak INTEGER NOT NULL CHECK (tahun_pajak BETWEEN 1990 AND 2100),
    urutan_fifo INTEGER NOT NULL CHECK (urutan_fifo >= 1),
    nominal_pokok_pkb NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (nominal_pokok_pkb >= 0),
    nominal_pokok_swdkllj NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (nominal_pokok_swdkllj >= 0),
    nominal_pnbp NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (nominal_pnbp >= 0),
    nominal_denda_pkb NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (nominal_denda_pkb >= 0),
    nominal_denda_swdkllj NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (nominal_denda_swdkllj >= 0),
    nominal_subtotal NUMERIC(15,2) NOT NULL CHECK (nominal_subtotal >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_billing_item_tagihan UNIQUE (id_billing_samsat, id_tagihan_tahunan),
    CONSTRAINT uq_trx_billing_item_fifo UNIQUE (id_billing_samsat, urutan_fifo),
    CONSTRAINT chk_trx_billing_item_subtotal CHECK (
        nominal_subtotal = (
            nominal_pokok_pkb
            + nominal_pokok_swdkllj
            + nominal_pnbp
            + nominal_denda_pkb
            + nominal_denda_swdkllj
        )
    )
);

CREATE INDEX idx_trx_billing_item_billing ON trx_billing_item_tahun (id_billing_samsat);
CREATE INDEX idx_trx_billing_item_tagihan ON trx_billing_item_tahun (id_tagihan_tahunan);

COMMENT ON TABLE trx_billing_item_tahun IS '[SAMSAT DIY] Pivot 3NF tahun pajak dalam satu billing akumulasi FIFO (card_num 1, 2, ...).';

CREATE TABLE trx_qris_bpd (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bpd_trx_id TEXT NOT NULL CHECK (LENGTH(bpd_trx_id) BETWEEN 6 AND 64),
    merchant_id TEXT NOT NULL REFERENCES ms_merchant_bpd (merchant_id) ON DELETE RESTRICT,
    billing_samsat_id TEXT NOT NULL REFERENCES trx_billing_samsat (billing_samsat_id) ON DELETE RESTRICT,
    amount NUMERIC(15,2) NOT NULL CHECK (amount > 0),
    qr_string TEXT NOT NULL,
    expired_minutes INTEGER NOT NULL DEFAULT 15 CHECK (expired_minutes BETWEEN 1 AND 60),
    expired_at TIMESTAMPTZ NOT NULL,
    status_qris TEXT NOT NULL DEFAULT 'UNPAID'
        CHECK (status_qris IN ('UNPAID', 'PAID', 'EXPIRED')),
    status_webhook_bpd TEXT
        CHECK (status_webhook_bpd IS NULL OR status_webhook_bpd IN ('SUCCESS', 'FAILED')),
    ref_number TEXT CHECK (ref_number IS NULL OR LENGTH(ref_number) <= 100),
    kanal_pembayaran TEXT CHECK (kanal_pembayaran IS NULL OR LENGTH(kanal_pembayaran) <= 80),
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_qris_bpd_trx_id UNIQUE (bpd_trx_id),
    CONSTRAINT chk_trx_qris_bpd_expiry CHECK (expired_at > created_at),
    CONSTRAINT chk_trx_qris_bpd_paid_fields CHECK (
        (status_qris = 'PAID' AND paid_at IS NOT NULL AND ref_number IS NOT NULL)
        OR (status_qris IN ('UNPAID', 'EXPIRED') AND paid_at IS NULL AND ref_number IS NULL)
    )
);

CREATE INDEX idx_trx_qris_bpd_merchant ON trx_qris_bpd (merchant_id);
CREATE UNIQUE INDEX uq_trx_qris_bpd_billing_id ON trx_qris_bpd (billing_samsat_id);
CREATE INDEX idx_trx_qris_bpd_eod_settlement
    ON trx_qris_bpd (paid_at, merchant_id)
    WHERE status_qris = 'PAID';
CREATE UNIQUE INDEX uq_trx_qris_bpd_ref_number
    ON trx_qris_bpd (ref_number)
    WHERE ref_number IS NOT NULL;

CREATE TRIGGER trg_trx_qris_bpd_updated_at
    BEFORE UPDATE ON trx_qris_bpd
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMENT ON TABLE trx_qris_bpd IS '[BPD DIY] Ledger otoritatif Dynamic QRIS ASPI & kebenaran finansial settlement RKUD Bank BPD DIY.';

CREATE TABLE trx_antrean_webhook (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_kebijakan UUID NOT NULL REFERENCES cfg_kebijakan_integrasi (id) ON DELETE RESTRICT,
    id_institusi_pengirim UUID NOT NULL REFERENCES ref_institusi (id) ON DELETE RESTRICT,
    id_institusi_penerima UUID NOT NULL REFERENCES ref_institusi (id) ON DELETE RESTRICT,
    id_billing_samsat UUID NOT NULL REFERENCES trx_billing_samsat (id) ON DELETE RESTRICT,
    jenis_event TEXT NOT NULL
        CHECK (jenis_event IN ('PAYMENT_NOTIFICATION', 'PAYMENT_SUCCESS', 'BILLING_EXPIRED')),
    idempotency_key TEXT NOT NULL CHECK (LENGTH(idempotency_key) BETWEEN 4 AND 128),
    target_endpoint TEXT NOT NULL CHECK (LENGTH(target_endpoint) <= 255),
    payload_body JSONB NOT NULL CHECK (jsonb_typeof(payload_body) = 'object'),
    signature_hmac TEXT NOT NULL CHECK (LENGTH(signature_hmac) BETWEEN 16 AND 256),
    header_timestamp_unix BIGINT NOT NULL CHECK (header_timestamp_unix > 0),
    status_antrean TEXT NOT NULL DEFAULT 'PENDING'
        CHECK (status_antrean IN ('PENDING', 'PROCESSING', 'RETRYING', 'DELIVERED', 'DLQ', 'RESOLVED')),
    jumlah_percobaan INTEGER NOT NULL DEFAULT 0 CHECK (jumlah_percobaan >= 0),
    max_percobaan INTEGER NOT NULL DEFAULT 5 CHECK (max_percobaan BETWEEN 1 AND 20),
    next_retry_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    http_status_terakhir INTEGER CHECK (http_status_terakhir IS NULL OR http_status_terakhir BETWEEN 100 AND 599),
    ack_status_terakhir TEXT CHECK (ack_status_terakhir IS NULL OR ack_status_terakhir IN ('RECEIVED', 'ACK')),
    error_terakhir TEXT,
    delivered_at TIMESTAMPTZ,
    dlq_entered_at TIMESTAMPTZ,
    ops_alerted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_antrean_webhook_event_key UNIQUE (jenis_event, idempotency_key),
    CONSTRAINT chk_trx_antrean_webhook_beda_institusi CHECK (id_institusi_pengirim <> id_institusi_penerima)
);

CREATE INDEX idx_trx_antrean_webhook_kebijakan ON trx_antrean_webhook (id_kebijakan);
CREATE INDEX idx_trx_antrean_webhook_pengirim ON trx_antrean_webhook (id_institusi_pengirim);
CREATE INDEX idx_trx_antrean_webhook_penerima ON trx_antrean_webhook (id_institusi_penerima);
CREATE INDEX idx_trx_antrean_webhook_billing ON trx_antrean_webhook (id_billing_samsat);
CREATE INDEX idx_trx_antrean_webhook_worker_poll
    ON trx_antrean_webhook (next_retry_at, created_at)
    WHERE status_antrean IN ('PENDING', 'RETRYING');
CREATE INDEX idx_trx_antrean_webhook_dlq_alert
    ON trx_antrean_webhook (dlq_entered_at)
    WHERE status_antrean = 'DLQ' AND ops_alerted_at IS NULL;
CREATE INDEX idx_trx_antrean_webhook_payload_gin ON trx_antrean_webhook USING GIN (payload_body);

CREATE TRIGGER trg_trx_antrean_webhook_updated_at
    BEFORE UPDATE ON trx_antrean_webhook
    FOR EACH ROW EXECUTE FUNCTION fn_set_updated_at();

COMMENT ON TABLE trx_antrean_webhook IS '[SHARED/INFRA] Transactional outbox, exponential backoff retry queue (SKIP LOCKED) & DLQ chain webhook.';

CREATE TABLE trx_notifikasi_warga_jss (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_jss TEXT NOT NULL REFERENCES ms_akun_warga_jss (id_jss) ON DELETE CASCADE,
    id_transaksi_jss UUID NOT NULL REFERENCES trx_transaksi_jss (id) ON DELETE CASCADE,
    kanal_push TEXT NOT NULL CHECK (kanal_push IN ('WEBSOCKET', 'FCM')),
    jenis_notifikasi TEXT NOT NULL CHECK (jenis_notifikasi IN ('PAYMENT_SETTLED', 'BILLING_EXPIRED')),
    judul_notifikasi TEXT NOT NULL CHECK (LENGTH(judul_notifikasi) <= 150),
    payload_push JSONB NOT NULL CHECK (jsonb_typeof(payload_push) = 'object'),
    status_kirim TEXT NOT NULL DEFAULT 'QUEUED'
        CHECK (status_kirim IN ('QUEUED', 'SENT', 'DELIVERED', 'FAILED')),
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_trx_notifikasi_warga_jss_akun ON trx_notifikasi_warga_jss (id_jss, created_at DESC);
CREATE INDEX idx_trx_notifikasi_warga_jss_trx ON trx_notifikasi_warga_jss (id_transaksi_jss);
CREATE INDEX idx_trx_notifikasi_warga_jss_payload_gin ON trx_notifikasi_warga_jss USING GIN (payload_push);

COMMENT ON TABLE trx_notifikasi_warga_jss IS '[KOMINFO/JSS] Rekaman pengiriman WebSocket/FCM push notification ke aplikasi warga JSS.';

CREATE TABLE trx_eskkp_dokumen (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_billing_samsat UUID REFERENCES trx_billing_samsat (id) ON DELETE RESTRICT,
    id_kendaraan UUID NOT NULL REFERENCES ms_kendaraan_samsat (id) ON DELETE RESTRICT,
    nomor_dokumen TEXT NOT NULL CHECK (LENGTH(nomor_dokumen) BETWEEN 8 AND 100),
    ntpn TEXT NOT NULL CHECK (LENGTH(ntpn) BETWEEN 8 AND 64),
    nopol_snapshot TEXT NOT NULL CHECK (LENGTH(nopol_snapshot) BETWEEN 4 AND 20),
    nama_pemilik_snapshot TEXT NOT NULL CHECK (LENGTH(nama_pemilik_snapshot) <= 200),
    nik_masked_snapshot TEXT NOT NULL CHECK (nik_masked_snapshot ~ '^[0-9]{6}\*{6}[0-9]{4}$'),
    merk_model_snapshot TEXT NOT NULL CHECK (LENGTH(merk_model_snapshot) <= 200),
    periode_pajak_label TEXT NOT NULL CHECK (LENGTH(periode_pajak_label) <= 50),
    masa_pajak_baru DATE NOT NULL,
    pkb_pokok NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (pkb_pokok >= 0),
    pkb_denda NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (pkb_denda >= 0),
    swdkllj_pokok NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (swdkllj_pokok >= 0),
    swdkllj_denda NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (swdkllj_denda >= 0),
    pnbp_pokok NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (pnbp_pokok >= 0),
    pnbp_denda NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (pnbp_denda >= 0),
    total_pelunasan NUMERIC(15,2) NOT NULL CHECK (total_pelunasan > 0),
    bank_persepsi TEXT NOT NULL DEFAULT 'BANK BPD DIY' CHECK (LENGTH(bank_persepsi) <= 100),
    status_legalitas TEXT NOT NULL DEFAULT 'TERTIB PAJAK (LUNAS SAH)'
        CHECK (status_legalitas IN ('TERTIB PAJAK (LUNAS SAH)', 'DICABUT')),
    qr_verifikasi_token TEXT NOT NULL CHECK (LENGTH(qr_verifikasi_token) BETWEEN 16 AND 255),
    tte_signature_hash TEXT NOT NULL CHECK (LENGTH(tte_signature_hash) BETWEEN 32 AND 256),
    skkp_download_url TEXT NOT NULL CHECK (LENGTH(skkp_download_url) <= 300),
    issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_eskkp_nomor_dokumen UNIQUE (nomor_dokumen),
    CONSTRAINT uq_trx_eskkp_ntpn UNIQUE (ntpn),
    CONSTRAINT uq_trx_eskkp_qr_token UNIQUE (qr_verifikasi_token),
    CONSTRAINT uq_trx_eskkp_download_url UNIQUE (skkp_download_url),
    CONSTRAINT chk_trx_eskkp_total_pelunasan CHECK (
        total_pelunasan = (
            pkb_pokok + pkb_denda
            + swdkllj_pokok + swdkllj_denda
            + pnbp_pokok + pnbp_denda
        )
    )
);

CREATE UNIQUE INDEX uq_trx_eskkp_billing_samsat ON trx_eskkp_dokumen (id_billing_samsat);
CREATE INDEX idx_trx_eskkp_kendaraan ON trx_eskkp_dokumen (id_kendaraan, issued_at DESC);

COMMENT ON TABLE trx_eskkp_dokumen IS '[SAMSAT DIY] Arsip permanen dokumen sah elektronik e-SKKP & NTPN (UU ITE No. 1/2024 & Pergub DIY).';

CREATE TABLE trx_rekonsiliasi_eod (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    merchant_id TEXT NOT NULL REFERENCES ms_merchant_bpd (merchant_id) ON DELETE RESTRICT,
    tanggal_rekonsiliasi DATE NOT NULL,
    sumber_laporan_bpd TEXT NOT NULL CHECK (sumber_laporan_bpd IN ('SECURE_API', 'SFTP_ENCRYPTED')),
    nama_berkas_atau_ref TEXT NOT NULL CHECK (LENGTH(nama_berkas_atau_ref) <= 255),
    checksum_laporan_sha256 TEXT CHECK (checksum_laporan_sha256 IS NULL OR LENGTH(checksum_laporan_sha256) = 64),
    status_batch TEXT NOT NULL DEFAULT 'RUNNING'
        CHECK (status_batch IN ('RUNNING', 'CLEAN', 'COMPLETED_WITH_EXCEPTIONS', 'FAILED')),
    total_transaksi_bpd INTEGER NOT NULL DEFAULT 0 CHECK (total_transaksi_bpd >= 0),
    total_transaksi_samsat INTEGER NOT NULL DEFAULT 0 CHECK (total_transaksi_samsat >= 0),
    jumlah_match INTEGER NOT NULL DEFAULT 0 CHECK (jumlah_match >= 0),
    jumlah_orphan_autosettled INTEGER NOT NULL DEFAULT 0 CHECK (jumlah_orphan_autosettled >= 0),
    jumlah_ghost_manual_review INTEGER NOT NULL DEFAULT 0 CHECK (jumlah_ghost_manual_review >= 0),
    total_nominal_bpd NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (total_nominal_bpd >= 0),
    total_nominal_samsat NUMERIC(15,2) NOT NULL DEFAULT 0.00 CHECK (total_nominal_samsat >= 0),
    mulai_pada TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    selesai_pada TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_rekonsiliasi_eod_tanggal UNIQUE (tanggal_rekonsiliasi),
    CONSTRAINT chk_trx_rekonsiliasi_eod_waktu CHECK (selesai_pada IS NULL OR selesai_pada >= mulai_pada)
);

CREATE INDEX idx_trx_rekonsiliasi_eod_merchant ON trx_rekonsiliasi_eod (merchant_id);
CREATE INDEX idx_trx_rekonsiliasi_eod_status ON trx_rekonsiliasi_eod (status_batch, tanggal_rekonsiliasi DESC);

COMMENT ON TABLE trx_rekonsiliasi_eod IS '[SAMSAT DIY] Header batch EOD Reconciliation pukul 23:00 WIB antara BPD DIY dan Samsat DIY.';

CREATE TABLE trx_detail_rekonsiliasi_eod (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_rekonsiliasi_eod UUID NOT NULL REFERENCES trx_rekonsiliasi_eod (id) ON DELETE CASCADE,
    id_billing_samsat UUID REFERENCES trx_billing_samsat (id) ON DELETE RESTRICT,
    bpd_trx_id TEXT CHECK (bpd_trx_id IS NULL OR LENGTH(bpd_trx_id) <= 64),
    billing_samsat_id_ref TEXT CHECK (billing_samsat_id_ref IS NULL OR LENGTH(billing_samsat_id_ref) <= 64),
    bpd_ref_number TEXT CHECK (bpd_ref_number IS NULL OR LENGTH(bpd_ref_number) <= 100),
    nominal_bpd NUMERIC(15,2) CHECK (nominal_bpd IS NULL OR nominal_bpd >= 0),
    nominal_samsat NUMERIC(15,2) CHECK (nominal_samsat IS NULL OR nominal_samsat >= 0),
    klasifikasi_hasil TEXT NOT NULL
        CHECK (klasifikasi_hasil IN ('MATCH', 'ORPHAN', 'GHOST', 'AMOUNT_MISMATCH')),
    tindakan_sistem TEXT NOT NULL
        CHECK (tindakan_sistem IN ('NONE', 'AUTO_SETTLED', 'FLAGGED_MANUAL_REVIEW')),
    status_investigasi TEXT NOT NULL DEFAULT 'CLOSED'
        CHECK (status_investigasi IN ('CLOSED', 'OPEN_OPS', 'RESOLVED_OPS')),
    catatan_exception TEXT,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_trx_detail_rekon_batch ON trx_detail_rekonsiliasi_eod (id_rekonsiliasi_eod);
CREATE INDEX idx_trx_detail_rekon_billing ON trx_detail_rekonsiliasi_eod (id_billing_samsat);
CREATE INDEX idx_trx_detail_rekon_exception
    ON trx_detail_rekonsiliasi_eod (klasifikasi_hasil, status_investigasi)
    WHERE klasifikasi_hasil <> 'MATCH';

COMMENT ON TABLE trx_detail_rekonsiliasi_eod IS '[SAMSAT DIY] Rincian pencocokan EOD (MATCH, ORPHAN auto-settle, GHOST manual review) & exception report.';

-- ----------------------------------------------------------------------------
-- 6. TABEL LOG AUDIT & JEJAK FORENSIK APPEND-ONLY (log_) — 3 TABEL
-- ----------------------------------------------------------------------------

CREATE TABLE log_transisi_status_billing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_billing_samsat UUID NOT NULL REFERENCES trx_billing_samsat (id) ON DELETE RESTRICT,
    status_dari TEXT REFERENCES ref_status_transaksi (kode_status) ON DELETE RESTRICT,
    status_ke TEXT NOT NULL REFERENCES ref_status_transaksi (kode_status) ON DELETE RESTRICT,
    trigger_event TEXT NOT NULL CHECK (LENGTH(trigger_event) <= 80),
    id_institusi_aktor UUID NOT NULL REFERENCES ref_institusi (id) ON DELETE RESTRICT,
    is_valid_transition BOOLEAN NOT NULL DEFAULT TRUE,
    keterangan TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_log_transisi_billing ON log_transisi_status_billing (id_billing_samsat, created_at);
CREATE INDEX idx_log_transisi_status_dari ON log_transisi_status_billing (status_dari);
CREATE INDEX idx_log_transisi_status_ke ON log_transisi_status_billing (status_ke);
CREATE INDEX idx_log_transisi_aktor ON log_transisi_status_billing (id_institusi_aktor);
CREATE INDEX idx_log_transisi_created_brin ON log_transisi_status_billing USING BRIN (created_at);

COMMENT ON TABLE log_transisi_status_billing IS '[SAMSAT DIY] Jejak audit immutable setiap transisi State Machine billing (Blueprint §4).';

CREATE TABLE log_jejak_api (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id TEXT NOT NULL CHECK (LENGTH(request_id) BETWEEN 4 AND 128),
    id_institusi_pengirim UUID NOT NULL REFERENCES ref_institusi (id) ON DELETE RESTRICT,
    id_institusi_penerima UUID NOT NULL REFERENCES ref_institusi (id) ON DELETE RESTRICT,
    http_method TEXT NOT NULL CHECK (http_method IN ('GET', 'POST', 'PUT', 'PATCH', 'DELETE')),
    endpoint_path TEXT NOT NULL CHECK (LENGTH(endpoint_path) <= 255),
    api_version TEXT NOT NULL CHECK (api_version ~ '^v[1-9][0-9]*$'),
    idempotency_key TEXT CHECK (idempotency_key IS NULL OR LENGTH(idempotency_key) <= 128),
    http_status_code INTEGER NOT NULL CHECK (http_status_code BETWEEN 100 AND 599),
    latency_ms INTEGER NOT NULL CHECK (latency_ms >= 0),
    is_mtls_verified BOOLEAN NOT NULL DEFAULT TRUE,
    is_hmac_verified BOOLEAN,
    is_replay_rejected BOOLEAN NOT NULL DEFAULT FALSE,
    source_ip INET NOT NULL,
    request_payload_masked JSONB NOT NULL DEFAULT '{}'::jsonb
        CHECK (jsonb_typeof(request_payload_masked) = 'object'),
    response_payload_masked JSONB NOT NULL DEFAULT '{}'::jsonb
        CHECK (jsonb_typeof(response_payload_masked) = 'object'),
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_log_jejak_api_request_id ON log_jejak_api (request_id);
CREATE INDEX idx_log_jejak_api_pengirim ON log_jejak_api (id_institusi_pengirim);
CREATE INDEX idx_log_jejak_api_penerima ON log_jejak_api (id_institusi_penerima);
CREATE INDEX idx_log_jejak_api_created_btree ON log_jejak_api (created_at DESC);
CREATE INDEX idx_log_jejak_api_created_brin ON log_jejak_api USING BRIN (created_at);
CREATE INDEX idx_log_jejak_api_req_gin ON log_jejak_api USING GIN (request_payload_masked jsonb_path_ops);
CREATE INDEX idx_log_jejak_api_res_gin ON log_jejak_api USING GIN (response_payload_masked jsonb_path_ops);

COMMENT ON TABLE log_jejak_api IS '[SHARED/INFRA] Log Service Mesh API immutable tersanitasi UU PDP (NIK selalu masked 347101******0002).';

CREATE TABLE log_eksekusi_cron_unlock (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_parameter_biller UUID NOT NULL REFERENCES cfg_parameter_biller_samsat (id) ON DELETE RESTRICT,
    mulai_pada TIMESTAMPTZ NOT NULL,
    selesai_pada TIMESTAMPTZ NOT NULL,
    jumlah_billing_kedaluwarsa INTEGER NOT NULL DEFAULT 0 CHECK (jumlah_billing_kedaluwarsa >= 0),
    jumlah_lock_dilepas INTEGER NOT NULL DEFAULT 0 CHECK (jumlah_lock_dilepas >= 0),
    jumlah_webhook_expired_antre INTEGER NOT NULL DEFAULT 0 CHECK (jumlah_webhook_expired_antre >= 0),
    status_eksekusi TEXT NOT NULL CHECK (status_eksekusi IN ('BERHASIL', 'GAGAL', 'PARSIAL')),
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_log_cron_unlock_waktu CHECK (selesai_pada >= mulai_pada)
);

CREATE INDEX idx_log_cron_unlock_param ON log_eksekusi_cron_unlock (id_parameter_biller);
CREATE INDEX idx_log_cron_unlock_created_brin ON log_eksekusi_cron_unlock USING BRIN (created_at);

COMMENT ON TABLE log_eksekusi_cron_unlock IS '[SAMSAT DIY] Audit immutable eksekusi scheduler cron 1-menit auto-release lock tagihan kedaluwarsa.';

-- ----------------------------------------------------------------------------
-- 7. TRIGGER PENEGAKAN FORMAL STATE MACHINE BILLING (Blueprint §4)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION fn_guard_billing_state_transition()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.status_transaksi = OLD.status_transaksi THEN
        RETURN NEW;
    END IF;

    IF NOT (
        (OLD.status_transaksi = 'INITIATED'           AND NEW.status_transaksi = 'BILLING_LOCKED') OR
        (OLD.status_transaksi = 'BILLING_LOCKED'      AND NEW.status_transaksi IN ('QRIS_GENERATED', 'EXPIRED', 'CANCELLED')) OR
        (OLD.status_transaksi = 'QRIS_GENERATED'      AND NEW.status_transaksi IN ('PAID', 'EXPIRED', 'CANCELLED')) OR
        (OLD.status_transaksi = 'PAID'                AND NEW.status_transaksi IN ('SETTLED', 'PAID_PENDING_SETTLE')) OR
        (OLD.status_transaksi = 'PAID_PENDING_SETTLE' AND NEW.status_transaksi IN ('SETTLED', 'MANUAL_REVIEW'))
    ) THEN
        RAISE EXCEPTION 'Transisi status billing tidak sah: % -> % untuk billing_samsat_id=% (melanggar State Machine Blueprint §4)',
            OLD.status_transaksi, NEW.status_transaksi, OLD.billing_samsat_id;
    END IF;

    NEW.lock_version := OLD.lock_version + 1;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_trx_billing_samsat_state_guard
    BEFORE UPDATE OF status_transaksi ON trx_billing_samsat
    FOR EACH ROW EXECUTE FUNCTION fn_guard_billing_state_transition();

-- ----------------------------------------------------------------------------
-- 8. TRIGGER IMMUTABILITY LOG AUDIT (Mencegah UPDATE / DELETE pada log_*)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION fn_prevent_log_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION 'Operasi % pada tabel % DILARANG KERAS. Seluruh tabel log_* bersifat append-only immutable.',
        TG_OP, TG_TABLE_NAME;
END;
$$;

CREATE TRIGGER trg_log_transisi_status_billing_immutable
    BEFORE UPDATE OR DELETE ON log_transisi_status_billing
    FOR EACH ROW EXECUTE FUNCTION fn_prevent_log_mutation();

CREATE TRIGGER trg_log_jejak_api_immutable
    BEFORE UPDATE OR DELETE ON log_jejak_api
    FOR EACH ROW EXECUTE FUNCTION fn_prevent_log_mutation();

CREATE TRIGGER trg_log_eksekusi_cron_unlock_immutable
    BEFORE UPDATE OR DELETE ON log_eksekusi_cron_unlock
    FOR EACH ROW EXECUTE FUNCTION fn_prevent_log_mutation();

-- ----------------------------------------------------------------------------
-- 9. VIEW OPERASIONAL AKUMULASI FIFO (Helper Inquiry Step 1, 2 & 3 Samsat)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE VIEW v_tagihan_akumulasi_fifo_kendaraan AS
SELECT
    k.id AS id_kendaraan,
    k.nopol,
    k.nopol_normalized,
    wp.nik_masked,
    wp.nama_pemilik,
    k.merk,
    k.tipe,
    k.no_rangka,
    k.no_mesin,
    k.masa_pajak,
    k.status_tagihan,
    ARRAY_AGG(DISTINCT t.tahun_pajak ORDER BY t.tahun_pajak ASC) AS periode_akumulasi,
    COUNT(DISTINCT t.id) AS jumlah_tahun_belum_lunas,
    COALESCE(SUM(CASE WHEN r.kode_komponen = 'PKB' THEN r.nominal_pokok ELSE 0 END), 0.00) AS pkb_pokok,
    COALESCE(SUM(CASE WHEN r.kode_komponen = 'SWDKLLJ' THEN r.nominal_pokok ELSE 0 END), 0.00) AS swdkllj_pokok,
    COALESCE(SUM(CASE WHEN r.kode_komponen = 'PNBP_STNK' THEN r.nominal_pokok ELSE 0 END), 0.00) AS pnbp_pokok,
    COALESCE(SUM(CASE WHEN r.kode_komponen = 'PKB' THEN r.nominal_denda ELSE 0 END), 0.00) AS denda_pkb,
    COALESCE(SUM(CASE WHEN r.kode_komponen = 'SWDKLLJ' THEN r.nominal_denda ELSE 0 END), 0.00) AS denda_swdkllj,
    COALESCE(SUM(r.nominal_denda), 0.00) AS denda_akumulasi,
    COALESCE(SUM(r.nominal_jumlah), 0.00) AS total_akumulasi,
    (COALESCE(SUM(r.nominal_denda), 0.00) > 0) AS ada_denda,
    MAX(t.masa_pajak_berakhir) AS masa_pajak_baru
FROM ms_kendaraan_samsat k
JOIN ms_wajib_pajak_samsat wp ON wp.id = k.id_wajib_pajak
JOIN trx_tagihan_pajak_tahunan t ON t.id_kendaraan = k.id
JOIN ref_status_pajak_tahunan st ON st.kode_status = t.status_pajak AND st.is_unpaid = TRUE
LEFT JOIN trx_rincian_komponen_tagihan r ON r.id_tagihan_tahunan = t.id
WHERE k.is_active = TRUE
GROUP BY k.id, wp.nik_masked, wp.nama_pemilik;

-- ----------------------------------------------------------------------------
-- 10. PRINSIP LEAST PRIVILEGE (Pola Isolasi Hak Akses 3 Institusi — Referensi DBA)
-- ----------------------------------------------------------------------------
-- Catatan: Jalankan pada fase provisioning role klaster PostgreSQL produksi.
-- REVOKE ALL ON SCHEMA public FROM PUBLIC;
-- CREATE ROLE kominfo_jss_svc NOLOGIN;
-- CREATE ROLE samsat_biller_svc NOLOGIN;
-- CREATE ROLE bpd_acquirer_svc NOLOGIN;
-- CREATE ROLE audit_readonly_svc NOLOGIN;
-- GRANT SELECT, INSERT, UPDATE ON ms_akun_warga_jss, sys_sesi_jss, trx_transaksi_jss, trx_notifikasi_warga_jss TO kominfo_jss_svc;
-- GRANT SELECT, INSERT, UPDATE ON ms_wajib_pajak_samsat, ms_kendaraan_samsat, trx_tagihan_pajak_tahunan, trx_rincian_komponen_tagihan, trx_billing_samsat, trx_billing_item_tahun, trx_eskkp_dokumen, trx_rekonsiliasi_eod, trx_detail_rekonsiliasi_eod TO samsat_biller_svc;
-- GRANT SELECT, INSERT, UPDATE ON ms_merchant_bpd, trx_qris_bpd TO bpd_acquirer_svc;
-- GRANT INSERT, SELECT ON log_transisi_status_billing, log_jejak_api, log_eksekusi_cron_unlock TO samsat_biller_svc;
-- GRANT SELECT ON log_transisi_status_billing, log_jejak_api, log_eksekusi_cron_unlock TO audit_readonly_svc;
```

---

## 5. Matriks Ketertelusuran Fitur Antarmuka, Live API Payload & Swimlane `ErdCanvasPage`

### 5.1. Matriks Ketertelusuran Layar UI (`prototype_mobile_pkb.html`) & Kontrak API (`BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md`)

| Tahap / Fitur Antarmuka | Layar / Komponen UI (`prototype_mobile_pkb.html`) | Kontrak Endpoint API & Headers Verbatim | Tabel Database Terkait | Pemetaan Kolom Kunci & Payload JSON |
|---|---|---|---|---|
| **00 Autentikasi SSO & Sesi NIK Terenkripsi** | Header Profil Warga `screenVehicles` (Avatar `DP`, `Raden Mas Danang P.`, `Terverifikasi`, `347101******0002`, `Balaikota Virtual Kota Yogyakarta`) | `POST /auth/login` (`Set-Cookie: session_id` `HttpOnly`, `Secure`, `SameSite=Strict`) | `ms_akun_warga_jss`, `sys_sesi_jss` | `id_jss`, `nik_encrypted`, `nik_hash`, `nik_masked`, `nama_lengkap`, `inisial_avatar`, `unit_portal`, `is_nik_verified`, `session_id_hash`, `nik_encrypted_session`, `expires_at` |
| **01 Verifikasi Wajib Pajak & Inquiry Daftar Kendaraan** | `screenVehicles` (Daftar Kendaraan Terdaftar DIY: `AB 2481 XZ`, `AB 1892 YQ`, status `Menunggak 2 Thn` / `Periode Berjalan`, `Total Tagihan`) | `GET /pajak/kendaraan` $\rightarrow$ `GET /api/v2/wajib-pajak?nik={nik}` & `GET /api/v2/kendaraan?nik={nik}` (mTLS, `X-API-Key`, `X-Request-ID`, `X-Timestamp`) | `ms_wajib_pajak_samsat`, `ms_kendaraan_samsat`, `trx_tagihan_pajak_tahunan`, `trx_rincian_komponen_tagihan`, `sys_kredensial_integrasi`, `log_jejak_api` | `status` (`SUCCESS`), `nik_masked` (`nik`), `nama_pemilik`, `total_kendaraan`, `data_kendaraan[]`: `nopol`, `merk`, `tipe`, `no_rangka`, `no_mesin`, `masa_pajak`, `status_tagihan` (`MENUNGGAK_2_TAHUN`, `PERIODE_BERJALAN`), `tagihan.{periode_akumulasi, total_nominal, ada_denda}` |
| **02 Cek Tahun Pajak, Penegakan FIFO & Arsip Lunas** | `screenYears` (Bagian Atas: Card 1 `2025 TERTUNGGAK` + Card 2 `2026 BERJALAN` + Box `TOTAL AKUMULASI`; Bagian Bawah: `Riwayat Pembayaran (Lunas)` 2024 & 2023 + tombol `Bukti e-SKKP`) | `GET /pajak/nopol/{nopol}/tahun` $\rightarrow$ `GET /api/v2/pajak/tahun?nopol={nopol}` | `ms_kendaraan_samsat`, `ref_status_pajak_tahunan`, `trx_tagihan_pajak_tahunan`, `trx_rincian_komponen_tagihan`, `trx_eskkp_dokumen` | `nopol`, `unpaid_years[]` (`card_num`, `tahun_pajak`/`tahun`, `status_pajak` [`TERTUNGGAK`, `BERJALAN`], `label`, `jatuh_tempo`, `bulan_tunggakan`, `nominal_pokok`/`pokok_pkb_swdkllj`, `nominal_denda`/`denda`, `nominal_subtotal`/`subtotal`), `total_akumulasi`, `paid_history[]` (`tahun`, `nominal`, `ntpn`, `status` [`LUNAS`], `tanggal_bayar`/`tgl_bayar`) |
| **03 Rincian Akumulasi Tagihan Resmi** | `screenDetail` (Rincian 4 baris: `1. PKB Pokok`, `2. SWDKLLJ`, `3. PNBP Pengesahan STNK Rp 0`, `4. Denda Keterlambatan`, `Bebas Biaya Admin Kanal JSS`, box `Perlindungan Tagihan Terkunci`) | `GET /pajak/nopol/{nopol}/detail?mode=accumulation` $\rightarrow$ `GET /api/v2/pajak/detail?nopol={nopol}&mode=accumulation` | `ref_komponen_pajak`, `trx_tagihan_pajak_tahunan`, `trx_rincian_komponen_tagihan`, `cfg_parameter_biller_samsat` | `nopol`, `periode_label` (`periode`), `pkb_pokok`, `swdkllj_pokok`, `pnbp`, `denda_pkb`, `denda_swdkllj`, `denda_akumulasi`, `biaya_admin_kanal_jss` (`0.00`), `total_akumulasi`, `masa_pajak_baru` |
| **04 Generate Billing, Atomic Lock & Dynamic QRIS ASPI** | `screenQris` (`SAMSAT PROVINSI DIY`, `NMID: ID1020039281920`, QR SVG ASPI, `Nominal Pembayaran`, `Kode Billing Samsat: BILL-DIY-...`, `Batas Waktu Bayar: 14:59`) | `POST /pajak/billing/create` $\rightarrow$ `POST /api/v2/billing/create` (`X-Request-ID: trx_kominfo_id`) $\rightarrow$ `POST /api/v1/qris/generate` (`X-Idempotency-Key: billing_samsat_id`) | `trx_transaksi_jss`, `trx_billing_samsat`, `trx_billing_item_tahun`, `ms_merchant_bpd`, `trx_qris_bpd`, `sys_kunci_idempotensi`, `ref_status_transaksi`, `log_transisi_status_billing` | `trx_kominfo_id`, `billing_samsat_id`, `status_transaksi` (`BILLING_LOCKED` $\rightarrow$ `QRIS_GENERATED`), `urutan_fifo`, `merchant_id` (`BPD-DIY-SAMSAT-01`), `nmid`, `bpd_trx_id`, `amount`, `qr_string`, `expired_minutes` (`15`), `expired_at`, `nama_merchant` (`merchant`), `pjp_nama` (`pjp`) |
| **05 Fallback Polling Cek Status & Pembatalan Manual** | Tombol `🔄 Cek Status` & `❌ Batalkan` pada `screenQris` (serta auto-polling 10 detik & timeout cron 15 menit) | `GET /pajak/status?trx_id={id}` $\rightarrow$ `GET /api/v2/billing/status?billing_samsat_id={id}` $\rightarrow$ `GET /api/v1/qris/status?bpd_trx_id={id}`; `DELETE /api/v2/billing/{billing_samsat_id}`; `POST /webhook/v2/billing-expired` | `trx_transaksi_jss`, `trx_billing_samsat`, `trx_qris_bpd`, `trx_antrean_webhook`, `log_eksekusi_cron_unlock`, `log_transisi_status_billing` | `status_transaksi` (`PENDING`/`EXPIRED`/`CANCELLED`/`SETTLED`), `status_qris` (`UNPAID`/`PAID`/`EXPIRED`), `expired_at`, `cancelled_at`, `jumlah_lock_dilepas`, `ntpn`, `skkp_download_url` (`skkp_url`) |
| **06 Pembayaran QRIS & Chain Webhook HMAC Berantai** | `screenSuccess` (`Pembayaran Berhasil!`, `Nomor NTPN BPD`, `Kendaraan`, `Periode Pajak`, `Masa Pajak Baru`, `Total Dibayar`, `Metode Bayar: QRIS Dinamis BPD DIY`) | `POST /webhook/v2/payment-notification` (`X-BPD-Signature`, `X-BPD-Timestamp`, `X-Idempotency-Key: bpd_trx_id`, ack `RECEIVED`) $\rightarrow$ `POST /webhook/v2/payment-success` (`X-SAM-Signature`, `X-Timestamp`, `X-Idempotency-Key: billing_samsat_id`, ack `ACK`) $\rightarrow$ WebSocket/FCM Push | `trx_qris_bpd`, `trx_billing_samsat`, `trx_tagihan_pajak_tahunan`, `ms_kendaraan_samsat`, `trx_antrean_webhook`, `sys_kunci_idempotensi`, `trx_transaksi_jss`, `trx_notifikasi_warga_jss`, `cfg_kebijakan_integrasi` | `bpd_trx_id`, `billing_samsat_id`, `amount`, `paid_at`, `ref_number`, `status_webhook_bpd` (`SUCCESS`), `ntpn`, `status_transaksi` (`PAID` $\rightarrow$ `SETTLED`), `total_bayar`, `masa_pajak_baru`, `settled_at`, `skkp_download_url`, `signature_hmac`, `ack_status_terakhir`, `kanal_push` |
| **07 Dokumen Sah Elektronik e-SKKP & Unduh PDF** | `screenDocument` (Kop Pemda DIY/BPKAD/Samsat DIY, `SAH ELEKTRONIK`, `No. Dokumen`, tabel 4 kolom Pokok/Denda/Jumlah PKB+SWDKLLJ+PNBP, `NTPN`, QR Stamp `VALID SAMSAT`, tombol `Unduh Dokumen PDF Resmi` & `Bagikan`) | `GET /eskkp/download/{ntpn}` (`https://samsat.jogjaprov.go.id/eskkp/download/{ntpn}`) | `trx_eskkp_dokumen`, `trx_billing_samsat`, `ms_kendaraan_samsat` | `nomor_dokumen`, `ntpn`, `nopol_snapshot`, `nama_pemilik_snapshot`, `nik_masked_snapshot`, `merk_model_snapshot`, `periode_pajak_label`, `masa_pajak_baru`, `pkb_pokok`, `pkb_denda`, `swdkllj_pokok`, `swdkllj_denda`, `pnbp_pokok`, `pnbp_denda`, `total_pelunasan`, `bank_persepsi`, `status_legalitas`, `qr_verifikasi_token`, `tte_signature_hash`, `skkp_download_url` |
| **08 Rekonsiliasi Harian EOD (23:00 WIB Self-Healing)** | Proses Backend Nightly Batch & Exception Report Tim Ops (Samsat, Kominfo, BPD) | `GET /api/v1/eod-report?date={YYYY-MM-DD}` atau Encrypted SFTP | `trx_rekonsiliasi_eod`, `trx_detail_rekonsiliasi_eod`, `trx_qris_bpd`, `trx_billing_samsat`, `trx_eskkp_dokumen`, `trx_antrean_webhook` | `tanggal_rekonsiliasi`, `sumber_laporan_bpd`, `status_batch`, `klasifikasi_hasil` (`MATCH`, `ORPHAN`, `GHOST`, `AMOUNT_MISMATCH`), `tindakan_sistem` (`NONE`, `AUTO_SETTLED`, `FLAGGED_MANUAL_REVIEW`), `jumlah_orphan_autosettled`, `jumlah_ghost_manual_review` |
| **09 Panel Inspector, State Machine & Live Payload Tracing** | `#cardStateMachine`, `#cardApiTracer` (`#traceTerminal`), `#cardProcessFlow` (`flowNode1`–`flowNode6`), `#modalExitJss`, `#toastExitJss` | Seluruh endpoint terpantau melalui JSS Service Mesh (`meta.request_id`, `api_version`) | `ref_institusi`, `ref_status_transaksi`, `cfg_kebijakan_integrasi`, `log_transisi_status_billing`, `log_jejak_api` | `request_id`, `http_method`, `endpoint_path`, `api_version`, `http_status_code`, `latency_ms`, `is_mtls_verified`, `is_hmac_verified`, `is_replay_rejected`, `request_payload_masked`, `response_payload_masked` |

---

### 5.2. Konfigurasi Swimlane & Kategori Prefiks Siap Pakai untuk `ErdCanvasPage.tsx`

Konfigurasi berikut menjamin **cakupan 100% (27 dari 27 tabel)** tanpa duplikasi maupun entitas terlewat sesuai invarian `orderEntitiesForPrototype` pada `references/ErdCanvasPage.jsx`:

```ts
export const PROTOTYPE_SWIMLANES = [
  {
    id: "stage_identity_security",
    title: "01. IDENTITAS SSO JSS, KEAMANAN & REFERENSI",
    entities: [
      "ref_institusi",
      "ref_status_transaksi",
      "ms_akun_warga_jss",
      "sys_sesi_jss",
      "sys_kredensial_integrasi",
      "cfg_kebijakan_integrasi",
    ],
  },
  {
    id: "stage_tax_inquiry_fifo",
    title: "02. OBJEK PAJAK, TAGIHAN TAHUNAN & FIFO",
    entities: [
      "ref_komponen_pajak",
      "ref_status_pajak_tahunan",
      "ms_wajib_pajak_samsat",
      "ms_kendaraan_samsat",
      "trx_tagihan_pajak_tahunan",
      "trx_rincian_komponen_tagihan",
    ],
  },
  {
    id: "stage_billing_lock",
    title: "03. BILLING AKUMULASI & ATOMIC LOCK SAMSAT",
    entities: [
      "cfg_parameter_biller_samsat",
      "trx_transaksi_jss",
      "trx_billing_samsat",
      "trx_billing_item_tahun",
      "sys_kunci_idempotensi",
    ],
  },
  {
    id: "stage_qris_settlement",
    title: "04. DYNAMIC QRIS ASPI & SETTLEMENT BPD DIY",
    entities: [
      "ms_merchant_bpd",
      "trx_qris_bpd",
    ],
  },
  {
    id: "stage_webhook_eskkp",
    title: "05. CHAIN WEBHOOK, NOTIFIKASI & e-SKKP SAH",
    entities: [
      "trx_antrean_webhook",
      "trx_notifikasi_warga_jss",
      "trx_eskkp_dokumen",
    ],
  },
  {
    id: "stage_reconciliation_audit",
    title: "06. REKONSILIASI EOD, CRON UNLOCK & AUDIT",
    entities: [
      "trx_rekonsiliasi_eod",
      "trx_detail_rekonsiliasi_eod",
      "log_transisi_status_billing",
      "log_jejak_api",
      "log_eksekusi_cron_unlock",
    ],
  },
] as const;

export const PREFIX_CATEGORY_COUNTS = {
  ALL: 27,
  ref_: 4,
  ms_: 4,
  sys_: 3,
  cfg_: 2,
  trx_: 11,
  log_: 3,
} as const;
```
