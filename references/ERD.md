# 📘 DOKUMEN SPESIFIKASI ARSITEKTUR BASIS DATA & ENTITY RELATIONSHIP DIAGRAM (ERD)
## SISTEM INFORMASI SURVEI 360 DERAJAT PENILAIAN ASN
> **Pemerintah Kota Yogyakarta — Inspektorat & Dinas Komunikasi Informatika dan Persandian**  
> **Basis Rujukan**: Rekonsiliasi Komprehensif Formulir Antarmuka `prototype-reui` & Aturan Bisnis `Blueprint.md`  
> **Standar Basis Data**: PostgreSQL 16+ (Clean Architecture, Normalisasi 3NF, Standardisasi Atribut General Bahasa Indonesia & Konvensi Sistem `is_*` / `can_*` / Timestamps)

---

## 1. Informasi Dokumen & Prinsip Arsitektur

| Field | Keterangan |
|---|---|
| **Judul Dokumen** | Spesifikasi Arsitektur Database & ERD Sistem Informasi Survei 360° Penilaian ASN |
| **Versi Dokumen** | `4.2.0` (Integrasi Master Data Batas Ambang Evaluasi 360° `ms_ambang_batas_evaluasi` dan Penyesuaian Fleksibel Periode) |
| **Target Pengguna** | Tim Programmer Backend (Go Clean Architecture) & Database Administrator (DBA) |
| **DBMS Target** | PostgreSQL 16+ dengan Connection Pool `pgxpool` |
| **Total Tabel** | **30 Tabel** (Tergolong ke dalam 6 Kategori Prefiks Baku & 6 Swimlane Terpadu) |
| **Status Desain** | `APPROVED FOR IMPLEMENTATION` |

### 🎯 12 Keputusan Kunci Desain Basis Data (Design Principles):

1. **Alur Sinkronisasi SIMPEG Terpisah (Normalisasi 3NF & Point-in-Time Snapshot)**:
   - Menu sinkronisasi berada di dalam siklus **Periode Survei** (`trx_periode_survei`), dieksekusi oleh pengguna berwenang berstatus role **Operator SIMPEG** (`Operator Generator & Pemetaan`).
   - Ketika proses sinkronisasi dijalankan di Langkah 1 (`RuangKerjaOperatorPage.jsx`), sistem menarik seluruh data ASN dari API Gateway SIMPEG Kota Yogyakarta dan memprosesnya melalui pipeline dua arah secara atomik:
     1. **Data Induk Statis (`ms_profil_pegawai`)**: Sistem **hanya menyimpan/memperbarui data identitas invarian** yang kemungkinan tidak/jarang berubah seumur hidup/karier ASN (`id`, `pegawai_simpeg_id`, `nip`, `jenkel_id`, `jekel_nama`, `nik`, `tanggal_lahir`, `tempat_lahir`, `id_jss`, `address`, `email`, `phone`). Pola ini mencegah redundansi data identitas lintas periode dan menjamin integritas data induk.
     2. **Snapshot Dinamis Periode (`trx_pegawai_periode_survei`)**: Sistem **menyimpan seluruh data kepegawaian yang dinamis** (dapat berubah saat mutasi/promosi/rotasi seperti OPD dinas, pokja/unit kerja, pangkat, golongan ruang, jabatan struktural/fungsional, kedudukan jabatan, jenjang eselon, tingkat pendidikan, status kepegawaian, dan penugasan Plt resmi dari SIMPEG: `pegawaiplt_sk_no`, `pegawaiplt_sk_tanggal`, `pegawaiplt_tmt`, `pegawaiplt_selesai_tanggal`) yang dibekukan (*frozen snapshot*) spesifik untuk periode survei berjalan, terikat ke `id_periode` dan berelasi ke `ms_profil_pegawai(nip)`.
   - **Tujuan Pembekuan Data (Data Freezing)**: Menjamin bahwa riwayat kepegawaian saat siklus survei berlangsung tetap stabil dan tidak terdistorsi oleh mutasi/promosi SIMPEG yang terjadi di kemudian hari, sekaligus tidak menduplikasi data statis kepegawaian.
   - Eksekusi sinkronisasi dicatat dalam tabel audit `log_sinkronisasi_simpeg` yang memiliki Foreign Key wajib ke `trx_periode_survei(id)`.

2. **Penyaringan Otomatis Target Eselon Periode & Eliminasi Validasi Pemblokiran Tenure**:
   - Suatu periode survei mendefinisikan target jenjang eselon yang dinilai melalui tabel `trx_target_eselon_periode` (misal: Eselon II.a, II.b, III.a, III.b).
   - Seluruh ASN hasil sinkronisasi SIMPEG periode (`trx_pegawai_periode_survei`) yang tampil di Langkah 3 **secara otomatis telah tersaring (filtered) sesuai target jenjang eselon periode tersebut**.
   - Di Langkah 3, Operator menetapkan siapa saja ASN yang menjadi **Subjek Penilaian 360°** (Ratee) dengan mengaktifkan tombol switch (`is_subjek_evaluasi = true`), serta merekamnya ke dalam tabel penetapan sasaran resmi `trx_sasaran_evaluasi_survei` yang diverifikasi oleh Verifikator APIP (`is_verified`).
   - **Eliminasi Validasi Tenure**: Sistem **tidak lagi memblokir atau menggugurkan kandidat berdasarkan syarat minimal masa kerja (`tenure_days >= 90 hari` dihapus dan diabaikan total)**. Sebagai gantinya, sistem menyajikan informasi transparan durasi masa jabatan:
     - **Masa Jabatan Asli**: Dihitung dari Tanggal Mulai Tugas definitif (`tmt_pegawai`).
     - **Masa Jabatan PLT**: Dihitung dari Tanggal SK penugasan Plt (`pegawaiplt_sk_tanggal`) hingga `pegawaiplt_selesai_tanggal` (atau hingga tanggal berjalan jika masih aktif).
   - **Fokus Validasi Status PLT (`is_plt`)**: Sistem memvalidasi apakah pegawai memiliki status PLT aktif (`is_plt = true`). Keberadaan PLT memicu percabangan hierarki penilai pada modul pemetaan evaluator (penentuan mode *Dual Tree / Plt Only / Definitif Only*, penugasan atasan Plt `id_jss_atasan_plt`, dan relasi rater di unit kerja Plt).

3. **Taksonomi 6 Prefiks & Konvensi Penamaan Atribut Hibrida**:
   - **Atribut General (Domain Bisnis)**: Menggunakan **Bahasa Indonesia baku** (`nama_lengkap`, `nama_jabatan`, `nama_opd`, `tingkat_eselon`, `judul_menu`, `rute_halaman`, `kode_pertanyaan`, `teks_indikator`, `skor_nilai`, `catatan_saran`).
   - **Atribut Sistem / Teknis**: Menggunakan **Bahasa Inggris / Konvensi Sistem standar**:
     - Flag Boolean: `is_active`, `is_system_protected`, `is_plt`, `is_verified`, `is_subjek_evaluasi`, `is_eligible_target`, `is_mandatory`, `is_same_opd`, `nda_agreed`.
     - Matriks Izin RBAC: `can_view`, `can_create`, `can_update`, `can_delete`.
     - Timestamps Sistem: `created_at`, `updated_at`, `synced_at`, `assigned_at`, `submitted_at`, `completed_at`, `verified_at`, `ratified_at`, `nda_agreed_at`, `sync_start_time`, `sync_end_time`.
     - Jaringan & Audit: `ip_address`, `endpoint_url`, `status_code`, `activity_details`, `error_message`, `user_agent`.

4. **Kunci Primer `ms_pengguna` Terpusat pada `id_jss` (SSO JSS Keycloak)**:
   - Sesuai standar integrasi SSO JSS Keycloak Pemkot Yogyakarta dan rekomendasi `postgresql-table-design`, tabel `ms_pengguna` menggunakan `id_jss VARCHAR(50) PRIMARY KEY`.
   - Atribut email ditiadakan dari penyimpanan lokal `ms_pengguna` karena dikelola langsung secara tersentralisasi oleh Keycloak OIDC.
   - Seluruh kolom Foreign Key yang merujuk ke pengguna menggunakan tipe data identik `VARCHAR(50)` dengan indeks B-tree eksplisit.

5. **Standardisasi Murni 3 Kelompok Penilai Multirater (Tanpa Penilaian Mandiri / Zero Self-Assessment)**:
   - Responden penilai multirater murni terdiri dari 3 pihak: **`ATASAN`**, **`SEJAWAT`** (Rekan), dan **`BAWAHAN`**.
   - Tidak ada fitur, formulasi, atau data penilaian mandiri (*Self-Assessment / Diri Sendiri*). Seluruh evaluasi bersifat eksternal multirater yang objektif.
   - Format penilaian murni skala Likert dilengkapi deskriptor perilaku per level skor.

6. **Jaminan Kerahasiaan Responden (*Zero-Knowledge Anonymity*) & Gerbang Pakta Kerahasiaan (NDA)**:
   - Kolom akun penilai (`id_jss_penilai`) tidak pernah disimpan pada tabel rekaman jawaban `trx_respon_survei`.
   - Relasi penilai hanya ada di tabel `trx_penugasan_survei` untuk pelacakan *response rate*.
   - Tabel `trx_penugasan_survei` memuat status persetujuan Pakta Kerahasiaan digital (`nda_agreed = true` dan `nda_agreed_at`) sebelum responden dapat mengisi kuesioner.

7. **Butir Soal Transaksional Periode (`trx_pertanyaan`), Pemisahan Opsi Jawaban Likert Adaptif (`trx_opsi_jawaban_pertanyaan`), dan Bank Dimensi Global Reusable (`cfg_dimensi`)**:
   - Butir pertanyaan diklasifikasikan sebagai data transaksional siklus survei (`trx_pertanyaan`) karena terikat langsung pada periode survei tertentu (`id_periode UUID NOT NULL REFERENCES trx_periode_survei(id)`), dikelola di `/instrumen/builder?period_id=xx`, dan memiliki atribut `jenis_jawaban VARCHAR(30) DEFAULT 'likert'` serta `jumlah_skala INTEGER DEFAULT 4`.
   - Opsi jawaban skala Likert dinormalisasi (1NF & 3NF) ke tabel tersendiri **`trx_opsi_jawaban_pertanyaan`** dengan relasi $1:N$ dari `trx_pertanyaan`. Pemisahan ini menghilangkan keterbatasan kolom statis (`deskriptor_skor_1..4`), sehingga sistem menjadi sepenuhnya adaptif terhadap instrumen skala 4, 5, 7 tingkat, atau skala kustom tanpa perlu perubahan skema database (zero DDL alterations).
   - Tabel `trx_opsi_jawaban_pertanyaan` secara granular menampung seluruh atribut form: `skor_nilai NUMERIC(4,2)` (angka skor 1.0, 2.0, 3.0, 4.0, dst.), `urutan_opsi INTEGER` (urutan opsi 1, 2, 3, 4, dst.), `label_opsi VARCHAR(150)` (teks label pilihan), `bobot_poin NUMERIC(5,2)` (konversi poin 25.00 pt, 50.00 pt, 75.00 pt, 100.00 pt), dan `deskriptor_perilaku TEXT` (rubrik BARS konkret).
   - Master Dimensi (`cfg_dimensi`) bertindak sebagai Master Bank Dimensi Global yang independen dari siklus periode (tidak memiliki `id_periode`), ditautkan ke 7 Core Values BerAKHLAK (`ref_nilai_dasar_berakhlak`), dan dapat digunakan kembali secara berkelanjutan (*perpetual / reusable*) pada periode kapan pun melalui tabel aktivasi pembobotan `trx_dimensi_periode`.

8. **Kelengkapan Siklus Inisiasi Periode Baru, Alur Revisi APIP & State Machine Resmi**:
   - Tabel `trx_periode_survei` menampung atribut siklus: identitas (`nama_periode`, `tahun`, `siklus`), jadwal bertahap (Tahap 1 Penyusunan Soal, Tahap 2 Operator SIMPEG, Tahap Pelaksanaan Rater), regulasi dasar hukum (nullable saat draf awal), serta nota pengajuan dan catatan revisi APIP (`submitted_at`, `catatan_verifikator`, `nomor_nota_pengajuan`).
   - Berkas fisik dasar hukum dan nota pengajuan dipisahkan ke tabel sentralisasi berkas unggahan `trx_berkas_unggahan` untuk decoupled storage.
   - State machine siklus survei selaras mutlak dengan Blueprint:
     `DRAFT` $\rightarrow$ `SUBMITTED` $\rightleftharpoons$ `REVISION` $\rightarrow$ `APPROVED_LOCKED` $\rightarrow$ `IN_PROGRESS` $\rightarrow$ `CLOSED` $\rightarrow$ `RESULT_RATIFIED`.

9. **Hirarki Tim Operasional Multi-Staff & Role Verifikator APIP Independen**:
   - Tabel `trx_anggota_tim_survei` murni menampung personel tim kerja operasional periode: dipimpin oleh Ketua Tim (`KETUA_TIM`), didukung oleh Penanggung Jawab Divisi (`PJ_PENYUSUN_INSTRUMEN`, `PJ_OPERATOR_SIMPEG`), dan Staf Pembantu (`STAF_PENYUSUN_INSTRUMEN`, `STAF_OPERATOR_SIMPEG`).
   - **Verifikator APIP** adalah **Role Sistem Mandiri** di `ref_role` yang ditetapkan oleh Superadmin via `sys_role_pengguna` (bukan anggota tim yang dipilih oleh Admin periode), dan dicatat di `trx_periode_survei.diverifikasi_oleh`.

10. **Matriks Diagnostik 2D (4 Kuadran APIP) & Agregasi Radar Chart 3 Rater**:
    - Tabel `trx_nilai_resmi_survei` menyimpan koordinat Kartesius:
      - **Sumbu X (Indeks Capaian 360°)**: Total rata-rata terbobot 3 kelompok rater ($1.00 \le X \le 4.00$, ambang KPK $X \ge 3.20$).
      - **Sumbu Y (Kesenjangan / Blind Spot)**: Selisih absolut persepsi Atasan vs Bawahan:
        $$Y = |\bar{S}_{\text{Atasan}} - \bar{S}_{\text{Bawahan}}|$$
        *(Ambang batas kesenjangan APIP: $Y > 0.50$ untuk mendeteksi manajer ABS).*
      - **Kuadran APIP**: `Q1_RED_FLAG`, `Q2_BLIND_SPOT`, `Q3_SADAR_KAPABILITAS`, `Q4_TELADAN_SEJATI`.
    - Tabel baru `trx_skor_dimensi_survei` menyimpan rincian agregasi skor per-dimensi untuk merender Spider Web Radar Chart komparatif 3 seri garis data (Atasan, Sejawat, Bawahan).

11. **Normalisasi 3NF Target Evaluator Pertanyaan (`trx_target_hubungan_pertanyaan`)**:
    - Menghilangkan kolom boolean flag hardcoded (`target_atasan`, `target_sejawat`, `target_bawahan`) dari tabel pertanyaan.
    - Menggantikannya dengan tabel relasi/pivot murni `trx_target_hubungan_pertanyaan` yang menghubungkan `trx_pertanyaan` langsung ke tabel referensi `ref_kategori_hubungan` (`ATASAN`, `SEJAWAT`, `BAWAHAN`).
    - Menjamin struktur relasi fleksibel, tidak melanggar 1NF/3NF, dan mendukung query relasional langsung yang optimal.

12. **Sentralisasi Polymorphic Berkas Unggahan MinIO (`trx_berkas_unggahan`)**:
    - Seluruh berkas yang diunggah pengguna (Dokumen Dasar Hukum, Nota Pengajuan APIP, SK Tim Survei, dsb.) ditampung secara terpusat pada tabel pivot `trx_berkas_unggahan`.
    - Menggunakan pasangan kolom `id_modul UUID` dan `label_modul VARCHAR(50)` untuk mendeteksi modul pemilik secara dinamis, dilengkapi nama objek acak UUID di MinIO, MIME type tervalidasi Magic Bytes, ukuran berkas bytes, checksum SHA-256 integritas data, dan akun pengunggah JSS.
    - Tabel bisnis operasional (`trx_periode_survei`, `trx_dokumen_sk_periode`) bersih dari kolom nama berkas fisik (*decoupled storage*).

---

## 2. Diagram Hubungan Entitas Global (Mermaid ERD)

```mermaid
erDiagram
    %% ==========================================
    %% 1. TABEL REFERENSI (ref_)
    %% ==========================================
    ref_role {
        uuid id PK
        varchar kode_role UK
        varchar nama_role
        text deskripsi
        boolean is_system_protected
        timestamptz created_at
    }

    ref_kategori_hubungan {
        uuid id PK
        varchar kode_tingkat UK
        varchar label_tingkat
        integer urutan_tampilan
        text deskripsi
    }

    ref_nilai_dasar_berakhlak {
        uuid id PK
        varchar kode_nilai UK
        varchar nama_nilai
        integer urutan_tampilan
        timestamptz created_at
    }

    ref_status_periode {
        uuid id PK
        varchar kode_status UK
        varchar label_status
        integer urutan_tahap
        varchar badge_variant
        timestamptz created_at
    }

    %% ==========================================
    %% 2. TABEL DATA INDUK (ms_)
    %% ==========================================
    ms_pengguna {
        varchar id_jss PK
        varchar nip UK
        varchar nama_lengkap
        varchar nama_opd
        varchar nama_jabatan
        varchar tingkat_eselon
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    ms_profil_pegawai {
        uuid id PK
        integer pegawai_simpeg_id UK
        varchar nip UK
        integer jenkel_id
        varchar jekel_nama
        varchar nik UK
        date tanggal_lahir
        varchar tempat_lahir
        varchar id_jss FK
        text address
        varchar email
        varchar phone
        timestamptz created_at
        timestamptz updated_at
    }

    ms_ambang_batas_evaluasi {
        uuid id PK
        varchar nama
        numeric ambang_apip
        numeric ambang_gap
        boolean is_default
        timestamptz created_at
        timestamptz updated_at
    }

    %% ==========================================
    %% 3. TABEL SISTEM & RBAC (sys_)
    %% ==========================================
    sys_menu {
        uuid id PK
        uuid id_induk_menu FK
        varchar judul_menu
        varchar rute_halaman
        varchar nama_ikon
        varchar grup_menu
        integer urutan_menu
        varchar badge_label
        varchar badge_variant
        boolean is_active
    }

    sys_izin_role {
        uuid id PK
        uuid id_role FK
        uuid id_menu FK
        boolean can_view
        boolean can_create
        boolean can_update
        boolean can_delete
    }

    sys_role_pengguna {
        uuid id PK
        varchar id_jss_pengguna FK
        uuid id_role FK
        timestamptz assigned_at
    }

    %% ==========================================
    %% 4. TABEL KONFIGURASI SURVEI (cfg_)
    %% ==========================================
    cfg_dimensi {
        uuid id PK
        uuid id_nilai_dasar_berakhlak FK
        varchar kode_dimensi UK
        varchar nama_dimensi
        text deskripsi
        integer urutan_tampilan
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    cfg_aturan_matriks_jabatan {
        uuid id PK
        uuid id_periode FK
        varchar eselon_sasaran
        uuid id_kategori_hubungan FK
        integer kuota_penilai
        varchar eselon_kelompok_penilai
        boolean is_same_opd
        boolean is_active
        timestamptz created_at
    }

    %% ==========================================
    %% 5. TABEL TRANSAKSI & OPERASIONAL (trx_)
    %% ==========================================
    trx_periode_survei {
        uuid id PK
        varchar nama_periode
        integer tahun
        varchar siklus
        date tgl_mulai_soal
        date tgl_selesai_soal
        date tgl_mulai_operator
        date tgl_selesai_operator
        date tanggal_mulai
        date tanggal_selesai
        text deskripsi_periode
        text nama_dasar_hukum
        uuid id_ambang_batas FK
        numeric ambang_apip
        numeric ambang_gap
        uuid id_status_periode FK
        timestamptz submitted_at
        text catatan_verifikator
        varchar nomor_nota_pengajuan
        varchar diverifikasi_oleh FK
        timestamptz verified_at
        varchar disahkan_oleh FK
        timestamptz ratified_at
        timestamptz created_at
        timestamptz updated_at
    }

    trx_target_eselon_periode {
        uuid id PK
        uuid id_periode FK
        varchar kode_eselon
    }

    trx_dokumen_sk_periode {
        uuid id PK
        uuid id_periode FK
        varchar nomor_sk
        timestamptz created_at
    }

    trx_berkas_unggahan {
        uuid id PK
        uuid id_modul
        varchar label_modul
        varchar nama_berkas_asli
        varchar path_object_minio UK
        varchar tipe_mime
        bigint ukuran_berkas_bytes
        varchar checksum_sha256
        varchar id_jss_pengunggah FK
        timestamptz created_at
    }

    trx_pegawai_periode_survei {
        uuid id PK
        uuid id_periode FK
        varchar nip FK
        varchar id_jss_pengguna FK
        varchar nama_lengkap
        integer opd_id
        varchar nama_opd
        integer pokja_id
        varchar nama_pokja
        integer pangkat_id
        varchar pangkat_golongan
        varchar pangkat_nama
        date pangkat_tmt
        varchar jabatan
        varchar jabatan_nama_sort
        integer jabatantambahan_jabatan_id
        varchar jabatantambahan_jabatan_name
        integer kedudukanjabatan_id
        integer kedudukanjabatan_id_terbaru
        integer eselon_terakhir_terbaru
        varchar eselon
        date tmt_pegawai
        integer kedudukankepegawaian_id
        integer jeniskedudukan_id
        varchar jeniskedudukan_nama
        integer pendidikantingkat_id
        varchar pendidikantingkat_name
        varchar pendidikan_id
        varchar pendidikan_name
        integer statuskepegawaian_id_terbaru
        varchar sumber
        varchar hirarki_label
        integer hirarki_score
        boolean is_plt
        text catatan_plt
        varchar pegawaiplt_sk_no
        date pegawaiplt_sk_tanggal
        date pegawaiplt_tmt
        date pegawaiplt_selesai_tanggal
        boolean is_subjek_evaluasi
        boolean is_eligible_target
        timestamptz synced_at
    }

    trx_anggota_tim_survei {
        uuid id PK
        uuid id_periode FK
        varchar id_jss_pengguna FK
        varchar peran_tim
        varchar kategori_tim
        varchar id_jss_penanggung_jawab FK
        timestamptz assigned_at
    }

    trx_sasaran_evaluasi_survei {
        uuid id PK
        uuid id_periode FK
        uuid id_pegawai_periode FK
        varchar id_jss_pengguna FK
        varchar tingkat_eselon
        varchar nama_jabatan
        boolean is_plt
        varchar id_jss_atasan_plt FK
        varchar mode_evaluasi_plt
        date tanggal_mulai_jabatan
        integer masa_jabatan_asli_hari
        integer masa_jabatan_plt_hari
        text catatan_kelayakan
        boolean is_verified
    }

    trx_dimensi_periode {
        uuid id PK
        uuid id_periode FK
        uuid id_dimensi FK
        numeric persentase_bobot
        integer urutan_tampilan
        boolean is_active
        timestamptz created_at
    }

    trx_pertanyaan {
        uuid id PK
        uuid id_periode FK
        uuid id_dimensi FK
        varchar kode_pertanyaan
        text teks_indikator
        varchar jenis_jawaban
        integer jumlah_skala
        boolean is_mandatory
        integer urutan_tampilan
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    trx_opsi_jawaban_pertanyaan {
        uuid id PK
        uuid id_pertanyaan FK
        numeric skor_nilai
        integer urutan_opsi
        varchar label_opsi
        numeric bobot_poin
        text deskriptor_perilaku
        timestamptz created_at
    }

    trx_target_hubungan_pertanyaan {
        uuid id PK
        uuid id_pertanyaan FK
        uuid id_kategori_hubungan FK
        timestamptz created_at
    }

    trx_penugasan_survei {
        uuid id PK
        uuid id_periode FK
        varchar id_jss_sasaran FK
        varchar id_jss_penilai FK
        uuid id_kategori_hubungan FK
        varchar status_penugasan
        boolean nda_agreed
        timestamptz nda_agreed_at
        timestamptz assigned_at
        timestamptz completed_at
    }

    trx_respon_survei {
        uuid id PK
        uuid id_periode FK
        varchar id_jss_sasaran FK
        uuid id_kategori_hubungan FK
        uuid id_penugasan FK
        timestamptz submitted_at
    }

    trx_detail_respon_survei {
        uuid id PK
        uuid id_respon FK
        uuid id_pertanyaan FK
        uuid id_opsi_jawaban FK
        numeric skor_nilai
        numeric bobot_poin
        text catatan_saran
    }

    trx_nilai_resmi_survei {
        uuid id PK
        uuid id_periode FK
        varchar id_jss_sasaran FK
        numeric skor_atasan
        numeric skor_sejawat
        numeric skor_bawahan
        numeric skor_akhir
        numeric skor_sumbu_x
        numeric skor_sumbu_y
        varchar kuadran_apip
        varchar predikat_nilai
        timestamptz ratified_at
    }

    trx_skor_dimensi_survei {
        uuid id PK
        uuid id_nilai_resmi FK
        uuid id_dimensi FK
        numeric skor_atasan
        numeric skor_sejawat
        numeric skor_bawahan
        numeric skor_komposit
    }

    %% ==========================================
    %% 6. TABEL LOG AUDIT (log_)
    %% ==========================================
    log_sinkronisasi_simpeg {
        uuid id PK
        uuid id_periode FK
        timestamptz sync_start_time
        timestamptz sync_end_time
        varchar status_sinkronisasi
        integer jumlah_total_asn
        integer jumlah_data_diperbarui
        integer jumlah_data_anomali
        text error_message
        varchar id_jss_operator FK
    }

    log_aktivitas_audit {
        uuid id PK
        varchar id_jss_pelaku FK
        varchar nama_role
        varchar action_type
        varchar endpoint_url
        inet ip_address
        text user_agent
        integer status_code
        jsonb activity_details
        timestamptz created_at
    }

    %% ==========================================
    %% DEFINISI RELASI ANTAR ENTITAS
    %% ==========================================
    ref_role ||--o{ sys_izin_role : "mendefinisikan_izin"
    ref_role ||--o{ sys_role_pengguna : "diberikan_role"
    ref_status_periode ||--o{ trx_periode_survei : "menentukan_status"
    ref_kategori_hubungan ||--o{ cfg_aturan_matriks_jabatan : "menentukan_tingkat"
    ref_kategori_hubungan ||--o{ trx_target_hubungan_pertanyaan : "ditargetkan_pada"
    ref_kategori_hubungan ||--o{ trx_penugasan_survei : "tingkat_penilai"
    ref_kategori_hubungan ||--o{ trx_respon_survei : "dari_kategori_hubungan"
    ref_nilai_dasar_berakhlak ||--o{ cfg_dimensi : "mendasari_dimensi"

    ms_pengguna ||--o| ms_profil_pegawai : "memiliki_profil"
    ms_profil_pegawai ||--o{ trx_pegawai_periode_survei : "menjadi_peserta_periode"
    ms_pengguna ||--o{ sys_role_pengguna : "ditetapkan_ke"
    ms_pengguna ||--o{ trx_pegawai_periode_survei : "memiliki_snapshot_periode"
    ms_pengguna ||--o{ trx_anggota_tim_survei : "menjadi_anggota_tim"
    ms_pengguna ||--o{ trx_anggota_tim_survei : "menjadi_penanggung_jawab"
    ms_pengguna ||--o{ trx_sasaran_evaluasi_survei : "ditetapkan_sebagai_sasaran"
    ms_pengguna ||--o{ trx_penugasan_survei : "penilai_survei"
    ms_pengguna ||--o{ trx_penugasan_survei : "sasaran_survei"
    ms_pengguna ||--o{ trx_respon_survei : "pejabat_yang_dinilai"
    ms_pengguna ||--o{ trx_nilai_resmi_survei : "pejabat_pemilik_nilai"
    ms_pengguna ||--o{ trx_berkas_unggahan : "mengunggah_berkas"
    ms_pengguna ||--o{ log_sinkronisasi_simpeg : "dijalankan_oleh_operator"
    ms_pengguna ||--o{ log_aktivitas_audit : "mencatat_pelaku"
    ms_ambang_batas_evaluasi ||--o{ trx_periode_survei : "menjadi_acuan_ambang"

    sys_menu ||--o{ sys_menu : "memiliki_sub_menu"
    sys_menu ||--o{ sys_izin_role : "diatur_hak_akses"

    trx_periode_survei ||--o{ trx_pertanyaan : "membuat_butir_soal"
    cfg_dimensi ||--o{ trx_pertanyaan : "memuat_pertanyaan"
    trx_pertanyaan ||--o{ trx_opsi_jawaban_pertanyaan : "memiliki_opsi_jawaban"
    trx_pertanyaan ||--o{ trx_target_hubungan_pertanyaan : "menargetkan_kategori"
    trx_periode_survei ||--o{ cfg_aturan_matriks_jabatan : "mengatur_matriks"

    trx_periode_survei ||--o{ trx_dimensi_periode : "mengaktifkan_dimensi"
    cfg_dimensi ||--o{ trx_dimensi_periode : "diterapkan_pada"

    trx_periode_survei ||--o{ trx_target_eselon_periode : "menetapkan_target_eselon"
    trx_periode_survei ||--o{ trx_dokumen_sk_periode : "memiliki_dokumen_sk"
    trx_periode_survei ||--o{ trx_berkas_unggahan : "memiliki_lampiran_berkas"
    trx_periode_survei ||--o{ trx_pegawai_periode_survei : "menghimpun_snapshot_asn"
    trx_periode_survei ||--o{ trx_anggota_tim_survei : "membentuk_tim"
    trx_periode_survei ||--o{ trx_sasaran_evaluasi_survei : "menetapkan_sasaran"
    trx_periode_survei ||--o{ trx_penugasan_survei : "menjadwalkan_tugas"
    trx_periode_survei ||--o{ trx_respon_survei : "menghimpun_respon"
    trx_periode_survei ||--o{ trx_nilai_resmi_survei : "menghasilkan_nilai_akhir"
    trx_periode_survei ||--o{ log_sinkronisasi_simpeg : "mencatat_riwayat_sinkronisasi"

    trx_pegawai_periode_survei ||--o| trx_sasaran_evaluasi_survei : "dipilih_menjadi_sasaran"
    trx_sasaran_evaluasi_survei ||--o{ trx_penugasan_survei : "memiliki_penugasan_penilai"
    trx_penugasan_survei ||--o| trx_respon_survei : "memenuhi_tugas"
    trx_respon_survei ||--o{ trx_detail_respon_survei : "merinci_jawaban"
    trx_pertanyaan ||--o{ trx_detail_respon_survei : "dijawab_pada"
    trx_opsi_jawaban_pertanyaan ||--o{ trx_detail_respon_survei : "opsi_terpilih"

    trx_nilai_resmi_survei ||--o{ trx_skor_dimensi_survei : "memiliki_rincian_dimensi"
    cfg_dimensi ||--o{ trx_skor_dimensi_survei : "dinilai_pada"
```

---

## 3. Kamus Data Komprehensif (Data Dictionary)

### 3.1 Kategori Tabel Referensi (`ref_`)

#### 1. Tabel `ref_role`
Tabel referensi role wewenang sistem (RBAC).
- `id` (UUID, PK): Pengidentifikasi unik role.
- `kode_role` (VARCHAR(50), UK, NOT NULL): Kode unik role (`SUPERADMIN`, `ADMIN_OPD`, `OPERATOR_SIMPEG`, `KETUA_TIM`, `VERIFIKATOR_APIP`, `INSPEKTUR`, `PENILAI_ASN`).
- `nama_role` (VARCHAR(100), NOT NULL): Nama label tampilan role pengguna.
- `deskripsi` (TEXT): Uraian kewenangan role.
- `is_system_protected` (BOOLEAN, DEFAULT FALSE): Penanda role inti bawaan sistem yang tidak boleh dihapus.
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pembuatan data role.

#### 2. Tabel `ref_kategori_hubungan`
Tabel referensi 3 tier hubungan penilai multirater 360° (murni Atasan, Sejawat, Bawahan).
- `id` (UUID, PK): Pengidentifikasi unik kategori hubungan.
- `kode_tingkat` (VARCHAR(20), UK, NOT NULL): Kode tingkat (`ATASAN`, `SEJAWAT`, `BAWAHAN`).
- `label_tingkat` (VARCHAR(50), NOT NULL): Label antarmuka kategori relasi.
- `urutan_tampilan` (INTEGER, NOT NULL, DEFAULT 1): Urutan urutan baku tampilan rater (1=Atasan, 2=Sejawat, 3=Bawahan).
- `deskripsi` (TEXT): Uraian penjelasan hak dan perspektif penilaian.

#### 3. Tabel `ref_nilai_dasar_berakhlak`
Tabel referensi 7 Nilai Dasar BerAKHLAK (Core Values ASN Pemkot Yogyakarta).
- `id` (UUID, PK): Pengidentifikasi unik nilai dasar BerAKHLAK.
- `kode_nilai` (VARCHAR(50), UK, NOT NULL): Kode unik nilai dasar (`BERORIENTASI_PELAYANAN`, `AKUNTABEL`, `KOMPETEN`, `HARMONIS`, `LOYAL`, `ADAPTIF`, `KOLABORATIF`).
- `nama_nilai` (VARCHAR(100), NOT NULL): Nama nilai BerAKHLAK.
- `urutan_tampilan` (INTEGER, NOT NULL): Urutan tampilan baku (1 s.d 7).
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pencatatan referensi.

#### 4. Tabel `ref_status_periode`
Tabel referensi master status siklus survei 360° yang memisahkan dan menstandardisasi seluruh siklus hidup evaluasi (Draf Persiapan, Diajukan ke APIP, Perlu Revisi, Diratifikasi, Sedang Berjalan, Pengisian Selesai, Hasil Disahkan) secara terpadu dan ternormalisasi (3NF).
- `id` (UUID, PK): Pengidentifikasi unik master status periode.
- `kode_status` (VARCHAR(10), UK, NOT NULL): Kode urutan status siklus dua digit (`01`, `02`, `03`, `04`, `05`, `06`, `07`).
- `label_status` (VARCHAR(100), NOT NULL): Nama label status antarmuka resmi.
- `urutan_tahap` (INTEGER, NOT NULL): Urutan linier alur progres tahapan siklus (1 s.d. 7).
- `badge_variant` (VARCHAR(50), NOT NULL): Token style badge ReUI (`warning-light`, `primary-light`, `destructive-light`, `info-light`, `mint`, `secondary`, `gold`).
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pencatatan referensi status.

---

### 3.2 Kategori Tabel Data Induk (`ms_`)

#### 5. Tabel `ms_pengguna`
Tabel akun pengguna terpusat yang terintegrasi dengan SSO JSS Keycloak.
- `id_jss` (VARCHAR(50), PK): Identitas akun SSO JSS Pemkot Yogyakarta.
- `nip` (VARCHAR(18), UK, NOT NULL): Nomor Induk Pegawai 18 digit.
- `nama_lengkap` (VARCHAR(255), NOT NULL): Nama lengkap pengguna beserta gelar.
- `nama_opd` (VARCHAR(255), NOT NULL): Nama Organisasi Perangkat Daerah induk.
- `nama_jabatan` (VARCHAR(255), NOT NULL): Nama jabatan kedinasan.
- `tingkat_eselon` (VARCHAR(50), NOT NULL): Jenjang eselon pejabat.
- `is_active` (BOOLEAN, DEFAULT TRUE): Status aktif akun di aplikasi.
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu registrasi awal akun.
- `updated_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pemutakhiran data akun.

#### 6. Tabel `ms_profil_pegawai`
Tabel data induk identitas aparatur sipil negara hasil sinkronisasi API SIMPEG global Pemkot Yogyakarta. Tabel ini berprinsip 3NF murni dan hanya menyimpan data identitas permanen/invarian yang tidak atau sangat jarang berubah seumur hidup atau sepanjang karier ASN untuk mencegah redundansi antar-periode survei. Seluruh data dinamis kepegawaian (jabatan, OPD, eselon, pangkat, golongan, kedudukan, pendidikan) dialihkan ke tabel snapshot periode `trx_pegawai_periode_survei`.
- `id` (UUID, PK): Pengidentifikasi unik profil pegawai (`DEFAULT gen_random_uuid()`).
- `pegawai_simpeg_id` (INTEGER, UK, NOT NULL): ID pengenal unik pegawai pada sistem basis data SIMPEG Kota Yogyakarta.
- `nip` (VARCHAR(18), UK, NOT NULL): Nomor Induk Pegawai 18 digit resmi BKN (kunci bisnis unik untuk integritas dan operasi UPSERT).
- `jenkel_id` (INTEGER): ID referensi jenis kelamin SIMPEG (1: Laki-laki, 2: Perempuan).
- `jekel_nama` (VARCHAR(20)): Nama sebutan jenis kelamin (`Laki-laki` / `Perempuan`).
- `nik` (VARCHAR(16), UK, NOT NULL): Nomor Induk Kependudukan KTP 16 digit.
- `tanggal_lahir` (DATE, NOT NULL): Tanggal lahir resmi ASN.
- `tempat_lahir` (VARCHAR(100)): Nama kota atau kabupaten tempat lahir ASN.
- `id_jss` (VARCHAR(50), FK): ID akun Jogja Smart Service (JSS) yang berelasi ke `ms_pengguna.id_jss`.
- `address` (TEXT): Alamat domisili tempat tinggal pegawai.
- `email` (VARCHAR(100)): Alamat surat elektronik resmi kedinasan pegawai Pemkot Yogyakarta (`@jogjakota.go.id`).
- `phone` (VARCHAR(30)): Nomor kontak telepon seluler / WhatsApp aktif.
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pencatatan data pertama kali di database SPI.
- `updated_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pemutakhiran data profil terakhir.

#### 7. Tabel `ms_ambang_batas_evaluasi`
Tabel data induk standar acuan batas ambang evaluasi 360° (Batas Ambang APIP & Batas Ambang GAP) yang reusable dan dapat dijadikan rujukan konfigurasi multi-periode survei. Dikelola eksklusif oleh Administrator Sistem pada menu Master Data.
- `id` (UUID, PK): Pengidentifikasi unik preset batas ambang (`DEFAULT gen_random_uuid()`).
- `nama` (VARCHAR(150), NOT NULL): Nama label preset batas ambang evaluasi.
- `ambang_apip` (NUMERIC(4,2), NOT NULL, DEFAULT 3.20): Nilai standar Batas Ambang APIP (Skala 0.00 – 4.00, acuan kriteria nilai capaian KPK).
- `ambang_gap` (NUMERIC(4,2), NOT NULL, DEFAULT 0.50): Nilai standar Batas Ambang GAP (Skala 0.00 – 2.00, acuan batas toleransi deviasi multi-rater).
- `is_default` (BOOLEAN, NOT NULL, DEFAULT FALSE): Penanda preset acuan standar utama sistem.
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pembuatan data.
- `updated_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pembaruan data terakhir.

---

### 3.3 Kategori Tabel Sistem & RBAC (`sys_`)

#### 7. Tabel `sys_menu`
Tabel hirarki navigasi menu dan sub-menu aplikasi.
- `id` (UUID, PK): Pengidentifikasi unik menu.
- `id_induk_menu` (UUID, FK, NULLABLE): Referensi mandiri menu induk (self-referencing).
- `judul_menu` (VARCHAR(100), NOT NULL): Label teks menu navigasi.
- `rute_halaman` (VARCHAR(150), NOT NULL): Alamat URI halaman antarmuka.
- `nama_ikon` (VARCHAR(50), NOT NULL): Nama ikon visual Lucide.
- `grup_menu` (VARCHAR(50), NOT NULL): Pengelompokan grup bilah menu samping.
- `urutan_menu` (INTEGER, NOT NULL): Posisi pengurutan menu (drag-to-reorder).
- `badge_label` (VARCHAR(50)): Label penanda status/notifikasi visual (misal: `NEW`, `BETA`, jumlah tugas).
- `badge_variant` (VARCHAR(20), DEFAULT 'default'): Varian gaya badge (`default`, `success`, `warning`, `destructive`).
- `is_active` (BOOLEAN, DEFAULT TRUE): Status aktif menu.

#### 8. Tabel `sys_izin_role`
Tabel matriks kontrol hak akses granular 4-aksi (`can_view`, `can_create`, `can_update`, `can_delete`).
- `id` (UUID, PK): Pengidentifikasi unik izin.
- `id_role` (UUID, FK, NOT NULL): Rujukan ke tabel `ref_role.id`.
- `id_menu` (UUID, FK, NOT NULL): Rujukan ke tabel `sys_menu.id`.
- `can_view` (BOOLEAN, DEFAULT FALSE): Izin melihat halaman/data.
- `can_create` (BOOLEAN, DEFAULT FALSE): Izin menambah data baru.
- `can_update` (BOOLEAN, DEFAULT FALSE): Izin memperbarui data.
- `can_delete` (BOOLEAN, DEFAULT FALSE): Izin menghapus data.

#### 9. Tabel `sys_role_pengguna`
Tabel relasi penugasan role sistem kepada pengguna SSO JSS.
- `id` (UUID, PK): Pengidentifikasi unik relasi role pengguna.
- `id_jss_pengguna` (VARCHAR(50), FK, NOT NULL): Rujukan ke `ms_pengguna.id_jss`.
- `id_role` (UUID, FK, NOT NULL): Rujukan ke `ref_role.id`.
- `assigned_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu penetapan role.

---

### 3.4 Kategori Tabel Konfigurasi Parameter Survei (`cfg_`)

#### 10. Tabel `cfg_dimensi`
Tabel master parameter evaluasi kinerja dan integritas (Core Values BerAKHLAK) yang bersifat **terpusat dan reusable lintas periode survei**.
- `id` (UUID, PK): Pengidentifikasi unik master dimensi parameter.
- `id_nilai_dasar_berakhlak` (UUID, FK, NOT NULL): Rujukan ke nilai dasar ASN `ref_nilai_dasar_berakhlak.id`.
- `kode_dimensi` (VARCHAR(50), UK, NOT NULL): Kode unik dimensi global (misal: `INT`, `LDR`, `KOM`, `AKN`, `PEL`, `HAR`, `LOY`, `ADP`, `KOL`).
- `nama_dimensi` (VARCHAR(150), NOT NULL): Nama lengkap dimensi evaluasi (misal: `Integritas & Anti-Korupsi`, `Efektivitas Kepemimpinan`).
- `deskripsi` (TEXT): Uraian penjelasan cakupan dimensi evaluasi.
- `urutan_tampilan` (INTEGER, NOT NULL, DEFAULT 1): Urutan urutan baku tampilan master dimensi.
- `is_active` (BOOLEAN, DEFAULT TRUE): Status keaktifan dimensi di master bank soal.
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu perumusan dimensi awal.
- `updated_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pembaruan dimensi.

#### 11. Tabel `cfg_aturan_matriks_jabatan`
Tabel konfigurasi matriks pemetaan afinitas penilai antar-jenjang eselon dan kuota rater per periode survei sesuai modal *Tambah Aturan Matriks Baru*.
- `id` (UUID, PK): Pengidentifikasi unik aturan matriks.
- `id_periode` (UUID, FK, NOT NULL): Rujukan ke `trx_periode_survei.id`.
- `eselon_sasaran` (VARCHAR(100), NOT NULL): Jenjang eselon pejabat target yang dinilai (misal: `Eselon II.b (Kepala Dinas / Kepala Badan)`).
- `id_kategori_hubungan` (UUID, FK, NOT NULL): Rujukan kategori tier relasi rater ke `ref_kategori_hubungan.id` (`ATASAN`, `SEJAWAT`, `BAWAHAN`).
- `kuota_penilai` (INTEGER, NOT NULL): Jumlah kuota penilai yang wajib dipenuhi per sasaran (min. 1).
- `eselon_kelompok_penilai` (VARCHAR(150), NOT NULL): Persyaratan jenjang eselon kelompok penilai evaluator (misal: `Sesama Eselon II.b (Kepala OPD Lain)`, `Kepala Daerah / Pj. Walikota`).
- `is_same_opd` (BOOLEAN, NOT NULL, DEFAULT FALSE): Penentu batasan lingkup instansi OPD penilai (`TRUE` = Internal Satu OPD yang sama, `FALSE` = Lintas Perangkat Daerah / OPD Lain).
- `is_active` (BOOLEAN, DEFAULT TRUE): Status keaktifan aturan matriks.
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu perumusan aturan matriks.

---

### 3.5 Kategori Tabel Transaksi & Operasional Survei (`trx_`)

#### 12. Tabel `trx_periode_survei`
Tabel utama siklus pelaksanaan survei 360 derajat yang memuat seluruh parameter formulir inisiasi `/admin/periode-baru`, siklus pengajuan & revisi APIP, serta state machine resmi. Seluruh berkas fisik (Dasar Hukum, Nota Pengajuan) dialirkan ke `trx_berkas_unggahan`.
- `id` (UUID, PK): Pengidentifikasi unik siklus survei.
- `nama_periode` (VARCHAR(255), NOT NULL): Nama lengkap siklus survei.
- `tahun` (INTEGER, NOT NULL): Tahun anggaran pelaksanaan evaluasi.
- `siklus` (VARCHAR(50), NOT NULL): Siklus evaluasi (`TW1`, `TW2`, `TW3`, `TW4`, `ADHOC`).
- `tgl_mulai_soal` (DATE): Batas awal jadwal penyusunan bank soal oleh Tim Penyusun (Tahap 1).
- `tgl_selesai_soal` (DATE): Batas akhir/deadline penyusunan butir instrumen soal.
- `tgl_mulai_operator` (DATE): Batas awal jadwal pemetaan pegawai dan matriks oleh Operator SIMPEG (Tahap 2).
- `tgl_selesai_operator` (DATE): Batas akhir/deadline pemetaan pegawai oleh Operator.
- `tanggal_mulai` (DATE, NOT NULL): Tanggal pembukaan pengisian kuesioner bagi seluruh responden rater.
- `tanggal_selesai` (DATE, NOT NULL): Batas akhir pengisian kuesioner sebelum penutupan otomatis (*closing*).
- `deskripsi_periode` (TEXT): Uraian penjelasan maksud, sasaran kebijakan, dan arahan teknis evaluasi.
- `nama_dasar_hukum` (TEXT): Judul regulasi acuan hukum formal (misal: *Rekomendasi Indikator SPI RI & Perwal No. 18 Tahun 2024*). Nullable saat draf awal.
- `id_ambang_batas` (UUID, FK, NULLABLE): Rujukan ke master standar acuan `ms_ambang_batas_evaluasi.id` yang dipilih saat inisiasi periode.
- `ambang_apip` (NUMERIC(4,2), NOT NULL, DEFAULT 3.20): Batas Ambang APIP efektif yang berlaku spesifik pada periode ini (dapat disesuaikan verifikator saat pasca-pengisian / sidang pleno tanpa mengubah master acuan).
- `ambang_gap` (NUMERIC(4,2), NOT NULL, DEFAULT 0.50): Batas Ambang GAP efektif yang berlaku spesifik pada periode ini.
- `id_status_periode` (UUID, FK, NOT NULL): Rujukan master status siklus `ref_status_periode.id`.
- `submitted_at` (TIMESTAMPTZ): Waktu pengajuan draf lengkap oleh Ketua Tim ke Inspektorat.
- `catatan_verifikator` (TEXT): Uraian catatan perbaikan/revisi resmi dari Verifikator APIP.
- `nomor_nota_pengajuan` (VARCHAR(100)): Nomor surat Nota Dinas pengajuan/penyerahan dari Ketua Tim.
- `diverifikasi_oleh` (VARCHAR(50), FK): Rujukan akun Verifikator APIP (`ms_pengguna.id_jss`).
- `verified_at` (TIMESTAMPTZ): Waktu persetujuan penetapan draf awal instrumen & pemetaan oleh APIP (`APPROVED_LOCKED`).
- `disahkan_oleh` (VARCHAR(50), FK): Rujukan akun Inspektur (`ms_pengguna.id_jss`).
- `ratified_at` (TIMESTAMPTZ): Waktu pengesahan berita acara nilai akhir resmi pleno (`RESULT_RATIFIED`).
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pembuatan draf periode.
- `updated_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pembaruan data periode.

#### 13. Tabel `trx_target_eselon_periode`
Tabel referensi target jenjang eselon yang dinilai pada suatu periode survei.
- `id` (UUID, PK): Pengidentifikasi unik target eselon.
- `id_periode` (UUID, FK, NOT NULL): Rujukan ke `trx_periode_survei.id`.
- `kode_eselon` (VARCHAR(50), NOT NULL): Jenjang eselon target (e.g. `Eselon II.a`, `Eselon II.b`, `Eselon III.a`, `Eselon III.b`, `Eselon IV.a`).

#### 14. Tabel `trx_dokumen_sk_periode`
Tabel nomor surat Surat Keputusan (SK) Tim Pelaksana Survei multi-dokumen (SK awal, SK perubahan, SK adendum) per periode survei. Berkas fisik dokumen SK PDF dialirkan dan dikelola di `trx_berkas_unggahan` dengan `id_modul = trx_dokumen_sk_periode.id` dan `label_modul = 'SK_TIM_SURVEI'`.
- `id` (UUID, PK): Pengidentifikasi unik berkas dokumen SK.
- `id_periode` (UUID, FK, NOT NULL): Rujukan ke `trx_periode_survei.id`.
- `nomor_sk` (VARCHAR(100), NOT NULL): Nomor resmi Surat Keputusan (SK) yang diinputkan pengguna.
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pencatatan dokumen SK ke sistem.

#### 15. Tabel `trx_berkas_unggahan`
Tabel sentralisasi penyimpanan metadata berkas unggahan pengguna (*Polymorphic File Upload*) yang dialirkan ke MinIO Object Storage, mendeteksi ID modul dan label modul secara dinamis.
- `id` (UUID, PK): Pengidentifikasi unik rekaman berkas unggahan.
- `id_modul` (UUID, NOT NULL): Pengidentifikasi unik record entitas pemilik berkas (misal: `trx_periode_survei.id`, `trx_dokumen_sk_periode.id`).
- `label_modul` (VARCHAR(50), NOT NULL): Kategori/label modul bisnis pengunggah (misal: `'DASAR_HUKUM_PERIODE'`, `'NOTA_PENGAJUAN_APIP'`, `'SK_TIM_SURVEI'`, `'BERITA_ACARA_PLENO'`).
- `nama_berkas_asli` (VARCHAR(255), NOT NULL): Nama fisik file asli saat diunggah oleh pengguna (misal: `SK_Walikota_2026.pdf`).
- `path_object_minio` (VARCHAR(255), UK, NOT NULL): Path / Key objek unik di MinIO Object Storage (misal: `periode/4b82d3e1-8971-464a-95b8-500e84b8062f_1727500000.pdf`).
- `tipe_mime` (VARCHAR(100), NOT NULL): Tipe MIME berkas hasil validasi biner Magic Bytes (misal: `application/pdf`).
- `ukuran_berkas_bytes` (BIGINT, NOT NULL): Ukuran berkas dalam bytes (`CHECK (ukuran_berkas_bytes > 0)`).
- `checksum_sha256` (VARCHAR(64)): Hash biner SHA-256 untuk audit integritas dan deteksi anti-tamper berkas.
- `id_jss_pengunggah` (VARCHAR(50), FK, NOT NULL): Rujukan akun pengguna JSS yang mengunggah berkas (`ms_pengguna.id_jss`).
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu berkas berhasil diunggah dan disimpan ke MinIO.

#### 16. Tabel `trx_pegawai_periode_survei`
Tabel snapshot roster peserta ASN yang dilibatkan dalam satu siklus survei 360° tertentu (Langkah 1). Tabel ini mengawetkan seluruh data dinamis kepegawaian (jabatan, OPD, unit kerja/pokja, pangkat, golongan ruang, eselon, kedudukan jabatan, pendidikan, status kepegawaian, dan skor hirarki rater) yang berlaku spesifik pada periode tersebut, sehingga jika pegawai mengalami mutasi atau promosi pada periode berikutnya, riwayat evaluasi periode sebelumnya tetap utuh (*immutable history*) tanpa terjadi redundansi data statis identitas (NIP, NIK, tanggal lahir tetap terpusat di `ms_profil_pegawai`).
- `id` (UUID, PK): Pengidentifikasi unik snapshot peserta survei periode (`DEFAULT gen_random_uuid()`).
- `id_periode` (UUID, FK, NOT NULL): Rujukan ke siklus survei `trx_periode_survei.id`.
- `nip` (VARCHAR(18), FK, NOT NULL): NIP 18 digit ASN merujuk ke data induk `ms_profil_pegawai.nip`.
- `id_jss_pengguna` (VARCHAR(50), FK): Rujukan akun SSO JSS jika ASN telah mengaktivasi akun JSS (`ms_pengguna.id_jss`).
- `nama_lengkap` (VARCHAR(255), NOT NULL): Nama lengkap ASN beserta gelar kedinasan pada periode berjalan.
- `opd_id` (INTEGER): ID master Organisasi Perangkat Daerah (OPD) penempatan pegawai saat periode survei.
- `nama_opd` (VARCHAR(255), NOT NULL): Nama OPD kedinasan tempat ASN bertugas saat periode survei berjalan.
- `pokja_id` (INTEGER): ID kelompok kerja / bidang struktural SIMPEG penugasan periode.
- `nama_pokja` (VARCHAR(255)): Nama bidang / kelompok kerja penugasan pegawai periode berjalan.
- `pangkat_id` (INTEGER): ID referensi pangkat golongan kepegawaian BKN.
- `pangkat_golongan` (VARCHAR(20)): Kode golongan ruang kepangkatan terakhir (misal: `III/d`, `IV/a`, `IV/b`, `IV/c`).
- `pangkat_nama` (VARCHAR(100)): Nama sebutan gelar pangkat kedinasan (misal: `Pembina Utama Muda`, `Penata Tingkat I`).
- `pangkat_tmt` (DATE): Tanggal Mulai Tugas (TMT) berlakunya pangkat golongan terakhir.
- `jabatan` (VARCHAR(255), NOT NULL): Nama jabatan kedinasan lengkap ASN saat survei berjalan.
- `jabatan_nama_sort` (VARCHAR(255)): Nama jabatan versi ringkas / sortable.
- `jabatantambahan_jabatan_id` (INTEGER): ID tugas tambahan pimpinan atau Plt (jika ada).
- `jabatantambahan_jabatan_name` (VARCHAR(255)): Nama jabatan penugasan tugas tambahan atau Plt.
- `kedudukanjabatan_id` (INTEGER): ID kedudukan jabatan pegawai.
- `kedudukanjabatan_id_terbaru` (INTEGER): ID kedudukan jabatan termutakhir hasil pembaruan SIMPEG.
- `eselon_terakhir_terbaru` (INTEGER): Kode numerik tingkatan eselon SIMPEG (misal: 6 untuk III B, 21 untuk II A).
- `eselon` (VARCHAR(50)): Nama tingkat eselon jabatan ASN saat survei berjalan (misal: `Eselon II.a`, `Eselon III.b`, `Non-Eselon`).
- `tmt_pegawai` (DATE): Tanggal Mulai Tugas pengangkatan pertama kepegawaian.
- `kedudukankepegawaian_id` (INTEGER): ID status kedudukan hukum kepegawaian SIMPEG.
- `jeniskedudukan_id` (INTEGER): ID klasifikasi jenis kedudukan jabatan.
- `jeniskedudukan_nama` (VARCHAR(100)): Nama klasifikasi jenis kedudukan jabatan (`JABATAN FUNGSIONAL`, `JABATAN STRUKTURAL`, dsb).
- `pendidikantingkat_id` (INTEGER): ID jenjang kualifikasi pendidikan SIMPEG.
- `pendidikantingkat_name` (VARCHAR(50)): Nama jenjang kualifikasi pendidikan terakhir (misal: `S1`, `S2`, `D3`).
- `pendidikan_id` (VARCHAR(100)): Kode hash pengenal program studi SIMPEG.
- `pendidikan_name` (VARCHAR(255)): Nama program studi atau jurusan kelulusan pendidikan terakhir.
- `statuskepegawaian_id_terbaru` (INTEGER): Status kepegawaian termutakhir (1: CPNS, 2: PNS, 3: PPPK).
- `sumber` (VARCHAR(50)): Kategori sumber klasifikasi jabatan ASN saat periode survei berlangsung (`JPT`, `Eselon IIIA`, `Eselon IIIB`, `Eselon IVA`, `Eselon IVB`, `Koordinator`, `Ketua Tim Kerja`, `Kepala Sekolah`, `Pelaksana`).
- `hirarki_label` (VARCHAR(50), NOT NULL): Label hirarki penilai pada periode survei (`II A`, `II B`, `III A`, `KTK`, `STAF`).
- `hirarki_score` (INTEGER, NOT NULL): Skor numerik hirarki penilai periode (skor 1 s.d 7) untuk pemetaan rater multirater 360°.
- `is_plt` (BOOLEAN, DEFAULT FALSE): Penanda apakah pejabat menduduki posisi Pelaksana Tugas (Plt).
- `catatan_plt` (TEXT): Catatan penyesuaian penugasan Plt dari Operator/SIMPEG.
- `pegawaiplt_sk_no` (VARCHAR(100)): Nomor Surat Keputusan (SK) penugasan Plt dari SIMPEG (misal: `800.1.11.1 / 763`).
- `pegawaiplt_sk_tanggal` (DATE): Tanggal penetapan SK penugasan Plt (dasar penentuan lama masa jabatan Plt).
- `pegawaiplt_tmt` (DATE): Tanggal Mulai Tugas (TMT) penugasan Plt.
- `pegawaiplt_selesai_tanggal` (DATE): Tanggal batas akhir berlakunya penugasan Plt (nullable jika belum berakhir/open-ended).
- `is_subjek_evaluasi` (BOOLEAN, DEFAULT FALSE): Penanda apakah ASN dipilih menjadi Subjek Sasaran 360° di Langkah 3.
- `is_eligible_target` (BOOLEAN, DEFAULT FALSE): Penanda apakah eselon ASN masuk kriteria target sasaran periode.
- `synced_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pencatatan roster snapshot ke dalam periode survei.

#### 17. Tabel `trx_anggota_tim_survei`
Tabel susunan personel tim kerja operasional pelaksana survei berdasarkan Surat Keputusan (SK) dengan hirarki Leader dan Staf Pembantu per divisi (Verifikator APIP adalah Role Sistem mandiri).
- `id` (UUID, PK): Pengidentifikasi unik keanggotaan tim.
- `id_periode` (UUID, FK, NOT NULL): Rujukan ke siklus survei `trx_periode_survei.id`.
- `id_jss_pengguna` (VARCHAR(50), FK, NOT NULL): Rujukan akun personel ke `ms_pengguna.id_jss`.
- `peran_tim` (VARCHAR(50), NOT NULL): Peran spesifik operasional dalam tim (`KETUA_TIM`, `PJ_PENYUSUN_INSTRUMEN`, `STAF_PENYUSUN_INSTRUMEN`, `PJ_OPERATOR_SIMPEG`, `STAF_OPERATOR_SIMPEG`). Status kepemimpinan (PJ/Leader) melekat langsung pada nilai peran.
- `kategori_tim` (VARCHAR(50), NOT NULL): Divisi tim kerja (`PIMPINAN`, `PENYUSUN_INSTRUMEN`, `OPERATOR_SIMPEG`).
- `id_jss_penanggung_jawab` (VARCHAR(50), FK): Rujukan akun penanggung jawab/leader jika posisi sebagai staf pembantu.
- `assigned_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu penetapan penugasan tim.

#### 18. Tabel `trx_sasaran_evaluasi_survei`
Tabel penetapan formal pejabat ASN yang menjadi sasaran evaluasi 360° (Ratee) yang diseleksi di Langkah 3, terfokus pada validasi penanganan status Plt dan menyajikan informasi transparan durasi masa jabatan asli (berdasarkan `tmt_pegawai`) dan masa jabatan Plt (berdasarkan `pegawaiplt_sk_tanggal`) tanpa memblokir kandidat dengan aturan batasan hari tenure.
- `id` (UUID, PK): Pengidentifikasi unik sasaran evaluasi.
- `id_periode` (UUID, FK, NOT NULL): Rujukan ke `trx_periode_survei.id`.
- `id_pegawai_periode` (UUID, FK, NOT NULL): Rujukan ke record snapshot kepegawaian `trx_pegawai_periode_survei.id`.
- `id_jss_pengguna` (VARCHAR(50), FK, NOT NULL): Rujukan akun sasaran (`ms_pengguna.id_jss`).
- `tingkat_eselon` (VARCHAR(50), NOT NULL): Jenjang eselon pejabat sasaran saat dievaluasi.
- `nama_jabatan` (VARCHAR(255), NOT NULL): Nama jabatan pejabat saat dievaluasi.
- `is_plt` (BOOLEAN, DEFAULT FALSE): Penanda apakah sasaran dievaluasi dengan peran Plt.
- `id_jss_atasan_plt` (VARCHAR(50), FK): Rujukan akun atasan pengganti jika sasaran berstatus Plt.
- `mode_evaluasi_plt` (VARCHAR(30), DEFAULT 'DUAL_TREE'): Mode konfigurasi evaluator Plt (`DUAL_TREE`, `PLT_ONLY`, `DEFINITIF_ONLY`).
- `tanggal_mulai_jabatan` (DATE): Tanggal mulai mengemban jabatan definitif/asli dari SIMPEG (`tmt_pegawai`).
- `masa_jabatan_asli_hari` (INTEGER): [Informasional] Durasi hari menjabat jabatan asli dihitung dari `tmt_pegawai`.
- `masa_jabatan_plt_hari` (INTEGER): [Informasional] Durasi hari menjabat tugas Plt dihitung dari `pegawaiplt_sk_tanggal` (jika `is_plt = true`).
- `catatan_kelayakan` (TEXT): Catatan justifikasi/pengecualian jika masa jabatan memiliki kondisi khusus.
- `is_verified` (BOOLEAN, DEFAULT FALSE): Status persetujuan verifikasi uji petik APIP.

#### 19. Tabel `trx_dimensi_periode`
Tabel aktivasi dan pembobotan parameter dimensi per periode survei yang menghubungkan siklus survei dengan Master Dimensi.
- `id` (UUID, PK): Pengidentifikasi unik aktivasi dimensi periode.
- `id_periode` (UUID, FK, NOT NULL): Rujukan ke siklus survei `trx_periode_survei.id`.
- `id_dimensi` (UUID, FK, NOT NULL): Rujukan ke master dimensi `cfg_dimensi.id`.
- `persentase_bobot` (NUMERIC(5,2), NOT NULL): Bobot persentase dimensi terhadap total 100.00% pada periode terkait.
- `urutan_tampilan` (INTEGER, NOT NULL, DEFAULT 1): Urutan kartu dimensi pada kuesioner periode terkait.
- `is_active` (BOOLEAN, DEFAULT TRUE): Status keaktifan dimensi pada periode terkait.
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu penetapan dimensi pada periode.

#### 20. Tabel `trx_pertanyaan`
Tabel butir soal indikator perilaku teramati (observable behavior) yang dibuat khusus dan terikat langsung pada periode survei tertentu (`/instrumen/builder?period_id=x`), mendukung fleksibilitas tipe jawaban (Likert, pilihan ganda, rating) dan jumlah skala, serta terhubung dengan opsi jawaban granular pada tabel `trx_opsi_jawaban_pertanyaan`.
- `id` (UUID, PK): Pengidentifikasi unik butir pertanyaan (`DEFAULT gen_random_uuid()`).
- `id_periode` (UUID, FK, NOT NULL): Rujukan ke siklus survei pemilik `trx_periode_survei.id` (`ON DELETE CASCADE`).
- `id_dimensi` (UUID, FK, NOT NULL): Rujukan ke dimensi evaluasi `cfg_dimensi.id` (`ON DELETE RESTRICT`).
- `kode_pertanyaan` (VARCHAR(50), NOT NULL): Kode unik butir instrumen dalam periode terkait (misal: `Q-INT-01`, `Q-INT-07`).
- `teks_indikator` (TEXT, NOT NULL): Kalimat rumusan indikator perilaku kerja teramati spesifik.
- `jenis_jawaban` (VARCHAR(30), NOT NULL, DEFAULT 'likert'): Jenis format jawaban kuesioner (`likert`, `rating`, `pilihan_ganda`).
- `jumlah_skala` (INTEGER, NOT NULL, DEFAULT 4): Jumlah opsi tingkatan skala respon (default 4 tingkat).
- `is_mandatory` (BOOLEAN, DEFAULT TRUE): Sifat butir pertanyaan (`TRUE` = Wajib diisi tanpa boleh dilewati; `FALSE` = Opsional).
- `urutan_tampilan` (INTEGER, NOT NULL, DEFAULT 1): Posisi nomor urut butir dalam instrumen kuesioner periode.
- `is_active` (BOOLEAN, DEFAULT TRUE): Status keaktifan butir pertanyaan dalam instrumen periode.
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pembuatan butir soal.
- `updated_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pembaruan butir soal.

#### 21. Tabel `trx_opsi_jawaban_pertanyaan`
Tabel child relasi 1:N butir soal yang memuat opsi pilihan skala Likert adaptif (mendukung skala 4, 5, 7 tingkat, atau skala kustom) beserta rubrik deskriptor perilaku BARS dan konversi bobot poin riil sesuai formulir pembangun instrumen.
- `id` (UUID, PK): Pengidentifikasi unik opsi jawaban (`DEFAULT gen_random_uuid()`).
- `id_pertanyaan` (UUID, FK, NOT NULL): Rujukan ke butir soal pemilik `trx_pertanyaan.id` (`ON DELETE CASCADE`).
- `skor_nilai` (NUMERIC(4,2), NOT NULL): Angka tingkat skor skala (misal: `1.00`, `2.00`, `3.00`, `4.00`).
- `urutan_opsi` (INTEGER, NOT NULL): Urutan posisi kartu opsi pada antarmuka (1, 2, 3, 4, dst.).
- `label_opsi` (VARCHAR(150), NOT NULL): Teks label pilihan opsi (misal: `Sangat Kurang / Abai`, `Kurang / Pasif`, `Baik / Standar SOP`, `Sangat Baik / Role Model`).
- `bobot_poin` (NUMERIC(5,2), NOT NULL, DEFAULT 0.00): Nilai konversi poin untuk kalkulasi indeks (misal: `25.00`, `50.00`, `75.00`, `100.00` pt; `CHECK (bobot_poin >= 0 AND bobot_poin <= 100)`).
- `deskriptor_perilaku` (TEXT): Rubrik indikator perilaku konkret teramati (BARS) yang memandu objektivitas penilai.
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pembuatan opsi jawaban.

#### 22. Tabel `trx_target_hubungan_pertanyaan`
Tabel pivot normalisasi 3NF pemetaan kelompok hubungan evaluator (Atasan, Sejawat, Bawahan) yang berhak mengevaluasi butir pertanyaan tertentu, merujuk ke `trx_pertanyaan` dan `ref_kategori_hubungan`.
- `id` (UUID, PK): Pengidentifikasi unik relasi target evaluator pertanyaan.
- `id_pertanyaan` (UUID, FK, NOT NULL): Rujukan ke butir pertanyaan `trx_pertanyaan.id` (`ON DELETE CASCADE`).
- `id_kategori_hubungan` (UUID, FK, NOT NULL): Rujukan ke kategori penilai `ref_kategori_hubungan.id` (`ATASAN`, `SEJAWAT`, `BAWAHAN`).
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pemetaan relasi dibuat.

#### 23. Tabel `trx_penugasan_survei`
Tabel penugasan responden penilai (Rater) untuk menilai sasaran (Ratee) yang dilengkapi gerbang Pakta Kerahasiaan (NDA).
- `id` (UUID, PK): Pengidentifikasi unik penugasan rater.
- `id_periode` (UUID, FK, NOT NULL): Rujukan ke `trx_periode_survei.id`.
- `id_jss_sasaran` (VARCHAR(50), FK, NOT NULL): Rujukan akun sasaran yang dinilai.
- `id_jss_penilai` (VARCHAR(50), FK, NOT NULL): Rujukan akun penilai yang ditugaskan.
- `id_kategori_hubungan` (UUID, FK, NOT NULL): Rujukan ke `ref_kategori_hubungan.id` (`ATASAN`, `SEJAWAT`, `BAWAHAN`).
- `status_penugasan` (VARCHAR(50), DEFAULT 'BELUM_MENGISI'): Status kuesioner (`BELUM_MENGISI`, `NDA_DISETUJUI`, `DRAFT_TERSIMPAN`, `SELESAI_DIKIRIM`).
- `nda_agreed` (BOOLEAN, DEFAULT FALSE): Penanda persetujuan lembar Pakta Kerahasiaan Digital (NDA).
- `nda_agreed_at` (TIMESTAMPTZ): Waktu persetujuan Pakta Kerahasiaan ditandatangani digital.
- `assigned_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu penetapan roster penilai.
- `completed_at` (TIMESTAMPTZ): Waktu pengiriman kuesioner selesai.

#### 24. Tabel `trx_respon_survei`
Tabel rekaman pengiriman kuesioner anonim (*Zero-Knowledge Anonymity*). Dilarang keras menyimpan identitas rater (`id_jss_penilai`).
- `id` (UUID, PK): Pengidentifikasi unik rekaman respons kuesioner.
- `id_periode` (UUID, FK, NOT NULL): Rujukan ke `trx_periode_survei.id`.
- `id_jss_sasaran` (VARCHAR(50), FK, NOT NULL): Rujukan akun sasaran yang dinilai.
- `id_kategori_hubungan` (UUID, FK, NOT NULL): Rujukan kategori relasi penilai.
- `id_penugasan` (UUID, FK, UNIQUE, NOT NULL): Token penugasan untuk validasi integritas pengiriman 1-kali.
- `submitted_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu penyerahan respons kuesioner ke sistem.

#### 25. Tabel `trx_detail_respon_survei`
Tabel rincian jawaban butir indikator kuesioner adaptif, referensi opsi jawaban BARS terpilih, skor bobot poin, dan saran kualitatif.
- `id` (UUID, PK): Pengidentifikasi unik detail respons.
- `id_respon` (UUID, FK, NOT NULL): Rujukan ke `trx_respon_survei.id`.
- `id_pertanyaan` (UUID, FK, NOT NULL): Rujukan butir ke `trx_pertanyaan.id`.
- `id_opsi_jawaban` (UUID, FK): Rujukan ke opsi pilihan yang dipilih `trx_opsi_jawaban_pertanyaan.id`.
- `skor_nilai` (NUMERIC(4,2), NOT NULL): Skor level jawaban yang dipilih (misal: 1.00, 2.00, 3.00, 4.00, dst.; `CHECK (skor_nilai >= 1)`).
- `bobot_poin` (NUMERIC(5,2), DEFAULT 0.00): Nilai poin konversi dari opsi yang dipilih (0 s.d 100 pt).
- `catatan_saran` (TEXT): Rekomendasi/catatan perilaku kualitatif.

#### 26. Tabel `trx_nilai_resmi_survei`
Tabel agregasi kalkulasi skor akhir resmi 3 rater, pemetaan koordinat Matriks 2D (Sumbu X vs Sumbu Y ABS), dan klasifikasi 4 Kuadran APIP.
- `id` (UUID, PK): Pengidentifikasi unik skor resmi.
- `id_periode` (UUID, FK, NOT NULL): Rujukan ke `trx_periode_survei.id`.
- `id_jss_sasaran` (VARCHAR(50), FK, NOT NULL): Rujukan akun sasaran penerima nilai.
- `skor_atasan` (NUMERIC(5,2), NOT NULL): Rata-rata skor tertimbang tier Atasan.
- `skor_sejawat` (NUMERIC(5,2), NOT NULL): Rata-rata skor tertimbang tier Sejawat.
- `skor_bawahan` (NUMERIC(5,2), NOT NULL): Rata-rata skor tertimbang tier Bawahan.
- `skor_akhir` (NUMERIC(5,2), NOT NULL): Skor komposit akhir 360° (skala 0–100).
- `skor_sumbu_x` (NUMERIC(5,2)): Nilai absis horizontal Sumbu X (Indeks Capaian 360°, skala 1.00 s.d 4.00, ambang batas KPK $X \ge 3.20$).
- `skor_sumbu_y` (NUMERIC(5,2)): Nilai ordinat vertikal Sumbu Y (Kesenjangan Persepsi Atasan vs Bawahan: $Y = |\bar{S}_{\text{Atasan}} - \bar{S}_{\text{Bawahan}}|$, skala 0.00 s.d 3.00, ambang batas kesenjangan APIP $Y > 0.50$).
- `kuadran_apip` (VARCHAR(30)): Klasifikasi 4 Kuadran APIP (`Q1_RED_FLAG`, `Q2_BLIND_SPOT`, `Q3_SADAR_KAPABILITAS`, `Q4_TELADAN_SEJATI`).
- `predikat_nilai` (VARCHAR(50), NOT NULL): Kategori predikat (`Sangat Baik`, `Baik`, `Butuh Perbaikan`, `Kurang`).
- `ratified_at` (TIMESTAMPTZ): Waktu pengesahan skor oleh Inspektur.

#### 27. Tabel `trx_skor_dimensi_survei`
Tabel agregasi rincian nilai per-dimensi untuk menyajikan Spider Web Radar Chart komparatif 3 seri data (Atasan, Sejawat, Bawahan).
- `id` (UUID, PK): Pengidentifikasi unik skor dimensi.
- `id_nilai_resmi` (UUID, FK, NOT NULL): Rujukan ke skor resmi `trx_nilai_resmi_survei.id`.
- `id_dimensi` (UUID, FK, NOT NULL): Rujukan ke master dimensi `cfg_dimensi.id`.
- `skor_atasan` (NUMERIC(5,2), NOT NULL, DEFAULT 0.00): Rata-rata nilai dimensi dari kelompok Atasan.
- `skor_sejawat` (NUMERIC(5,2), NOT NULL, DEFAULT 0.00): Rata-rata nilai dimensi dari kelompok Sejawat.
- `skor_bawahan` (NUMERIC(5,2), NOT NULL, DEFAULT 0.00): Rata-rata nilai dimensi dari kelompok Bawahan.
- `skor_komposit` (NUMERIC(5,2), NOT NULL, DEFAULT 0.00): Nilai komposit tertimbang dimensi tersebut.

---

### 3.6 Kategori Tabel Log Audit & Jejak Forensik (`log_`)

#### 28. Tabel `log_sinkronisasi_simpeg`
Tabel rekam jejak audit riwayat penarikan data pegawai dari SIMPEG di Langkah 1.
- `id` (UUID, PK): Pengidentifikasi unik log sinkronisasi.
- `id_periode` (UUID, FK, NOT NULL): Rujukan ke `trx_periode_survei.id`.
- `sync_start_time` (TIMESTAMPTZ, NOT NULL): Waktu inisiasi sinkronisasi dimulai.
- `sync_end_time` (TIMESTAMPTZ, NOT NULL): Waktu proses sinkronisasi berakhir.
- `status_sinkronisasi` (VARCHAR(50), NOT NULL): Status proses (`BERHASIL`, `GAGAL`, `PARSIAL`).
- `jumlah_total_asn` (INTEGER, DEFAULT 0): Total ASN ditarik dari SIMPEG.
- `jumlah_data_diperbarui` (INTEGER, DEFAULT 0): Jumlah data ASN yang dimutakhirkan.
- `jumlah_data_anomali` (INTEGER, DEFAULT 0): Jumlah data anomali kepegawaian atau status Plt yang terdeteksi.
- `error_message` (TEXT): Pesan kegagalan API Gateway (jika terjadi kendala).
- `id_jss_operator` (VARCHAR(50), FK, NOT NULL): Rujukan akun operator eksekutor sinkronisasi.

#### 29. Tabel `log_aktivitas_audit`
Tabel rekam jejak forensik seluruh operasi mutasi data dan audit RBAC yang bersifat *append-only* (immutable dilindungi trigger basis data).
- `id` (UUID, PK): Pengidentifikasi unik log audit.
- `id_jss_pelaku` (VARCHAR(50), FK, NOT NULL): Rujukan akun pelaku aksi (`ms_pengguna.id_jss`).
- `nama_role` (VARCHAR(50), NOT NULL): Role aktif saat melakukan aksi.
- `action_type` (VARCHAR(50), NOT NULL): Jenis aksi (`LOGIN`, `SIMPEG_SYNC`, `SET_RULE`, `SUBMIT_SURVEY`, `RATIFY`).
- `endpoint_url` (VARCHAR(255), NOT NULL): URI rute API yang dipanggil.
- `ip_address` (INET, NOT NULL): Alamat IP klien jaringan.
- `user_agent` (TEXT): Agen peramban & sistem operasi perangkat klien.
- `status_code` (INTEGER, NOT NULL): Kode respon HTTP backend.
- `activity_details` (JSONB, NOT NULL): Payload data rincian aksi.
- `created_at` (TIMESTAMPTZ, DEFAULT NOW()): Waktu pencatatan rekam jejak audit.

---

## 4. Skrip DDL Lengkap PostgreSQL 16+

```sql
-- ============================================================================
-- DDL ARSITEKTUR BASIS DATA SISTEM INFORMASI SURVEI 360 DERAJAT PENILAIAN ASN
-- STANDAR PEMKOT YOGYAKARTA - POSTGRESQL 16+ CLEAN ARCHITECTURE
-- VERSI 3.7.0 (26 TABEL: BANK SOAL REUSABLE, 3 RATER, MATRIKS 2D & RADAR CHART)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. TABEL REFERENSI (ref_)
-- ----------------------------------------------------------------------------

CREATE TABLE ref_role (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kode_role VARCHAR(50) NOT NULL,
    nama_role VARCHAR(100) NOT NULL,
    deskripsi TEXT,
    is_system_protected BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ref_role_kode UNIQUE (kode_role)
);

CREATE TABLE ref_kategori_hubungan (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kode_tingkat VARCHAR(20) NOT NULL,
    label_tingkat VARCHAR(50) NOT NULL,
    urutan_tampilan INTEGER NOT NULL DEFAULT 1,
    deskripsi TEXT,
    CONSTRAINT uq_ref_kategori_hubungan_kode UNIQUE (kode_tingkat)
);

CREATE TABLE ref_nilai_dasar_berakhlak (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kode_nilai VARCHAR(50) NOT NULL,
    nama_nilai VARCHAR(100) NOT NULL,
    urutan_tampilan INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ref_nilai_dasar_berakhlak_kode UNIQUE (kode_nilai)
);

CREATE INDEX idx_ref_nilai_dasar_berakhlak_urutan ON ref_nilai_dasar_berakhlak(urutan_tampilan);

CREATE TABLE ref_status_periode (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kode_status VARCHAR(10) NOT NULL,
    label_status VARCHAR(100) NOT NULL,
    urutan_tahap INTEGER NOT NULL,
    badge_variant VARCHAR(50) NOT NULL DEFAULT 'primary-light',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ref_status_periode_kode UNIQUE (kode_status)
);

CREATE INDEX idx_ref_status_periode_urutan ON ref_status_periode(urutan_tahap);

-- ----------------------------------------------------------------------------
-- 2. TABEL DATA INDUK (ms_)
-- ----------------------------------------------------------------------------

CREATE TABLE ms_pengguna (
    id_jss VARCHAR(50) PRIMARY KEY,
    nip VARCHAR(18) NOT NULL,
    nama_lengkap VARCHAR(255) NOT NULL,
    nama_opd VARCHAR(255) NOT NULL,
    nama_jabatan VARCHAR(255) NOT NULL,
    tingkat_eselon VARCHAR(50) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ms_pengguna_nip UNIQUE (nip)
);

CREATE TABLE ms_profil_pegawai (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pegawai_simpeg_id INTEGER NOT NULL,
    nip VARCHAR(18) NOT NULL,
    jenkel_id INTEGER,
    jekel_nama VARCHAR(20),
    nik VARCHAR(16) NOT NULL,
    tanggal_lahir DATE NOT NULL,
    tempat_lahir VARCHAR(100),
    id_jss VARCHAR(50) REFERENCES ms_pengguna(id_jss) ON DELETE SET NULL,
    address TEXT,
    email VARCHAR(100),
    phone VARCHAR(30),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_ms_profil_pegawai_simpeg_id UNIQUE (pegawai_simpeg_id),
    CONSTRAINT uq_ms_profil_pegawai_nip UNIQUE (nip),
    CONSTRAINT uq_ms_profil_pegawai_nik UNIQUE (nik)
);

CREATE INDEX idx_ms_profil_pegawai_nip ON ms_profil_pegawai(nip);
CREATE INDEX idx_ms_profil_pegawai_simpeg_id ON ms_profil_pegawai(pegawai_simpeg_id);
CREATE INDEX idx_ms_profil_pegawai_nik ON ms_profil_pegawai(nik);
CREATE INDEX idx_ms_profil_pegawai_jss ON ms_profil_pegawai(id_jss);

CREATE TABLE ms_ambang_batas_evaluasi (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama VARCHAR(150) NOT NULL,
    ambang_apip NUMERIC(4,2) NOT NULL DEFAULT 3.20,
    ambang_gap NUMERIC(4,2) NOT NULL DEFAULT 0.50,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 3. TABEL SISTEM & RBAC (sys_)
-- ----------------------------------------------------------------------------

CREATE TABLE sys_menu (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_induk_menu UUID REFERENCES sys_menu(id) ON DELETE CASCADE,
    judul_menu VARCHAR(100) NOT NULL,
    rute_halaman VARCHAR(150) NOT NULL,
    nama_ikon VARCHAR(50) NOT NULL,
    grup_menu VARCHAR(50) NOT NULL,
    urutan_menu INTEGER NOT NULL,
    badge_label VARCHAR(50),
    badge_variant VARCHAR(20) DEFAULT 'default',
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX idx_sys_menu_induk ON sys_menu(id_induk_menu);

CREATE TABLE sys_izin_role (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_role UUID NOT NULL REFERENCES ref_role(id) ON DELETE CASCADE,
    id_menu UUID NOT NULL REFERENCES sys_menu(id) ON DELETE CASCADE,
    can_view BOOLEAN NOT NULL DEFAULT FALSE,
    can_create BOOLEAN NOT NULL DEFAULT FALSE,
    can_update BOOLEAN NOT NULL DEFAULT FALSE,
    can_delete BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT uq_sys_izin_role UNIQUE (id_role, id_menu)
);

CREATE INDEX idx_sys_izin_role_role ON sys_izin_role(id_role);
CREATE INDEX idx_sys_izin_role_menu ON sys_izin_role(id_menu);

CREATE TABLE sys_role_pengguna (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_jss_pengguna VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE CASCADE,
    id_role UUID NOT NULL REFERENCES ref_role(id) ON DELETE RESTRICT,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_sys_role_pengguna UNIQUE (id_jss_pengguna, id_role)
);

CREATE INDEX idx_sys_role_pengguna_jss ON sys_role_pengguna(id_jss_pengguna);
CREATE INDEX idx_sys_role_pengguna_role ON sys_role_pengguna(id_role);

-- ----------------------------------------------------------------------------
-- 4. TABEL TRANSAKSI UTAMA SIKLUS SURVEI (trx_periode_survei)
-- ----------------------------------------------------------------------------

CREATE TABLE trx_periode_survei (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama_periode VARCHAR(255) NOT NULL,
    tahun INTEGER NOT NULL,
    siklus VARCHAR(50) NOT NULL,
    tgl_mulai_soal DATE,
    tgl_selesai_soal DATE,
    tgl_mulai_operator DATE,
    tgl_selesai_operator DATE,
    tanggal_mulai DATE NOT NULL,
    tanggal_selesai DATE NOT NULL,
    deskripsi_periode TEXT,
    nama_dasar_hukum TEXT,
    id_ambang_batas UUID REFERENCES ms_ambang_batas_evaluasi(id) ON DELETE SET NULL,
    ambang_apip NUMERIC(4,2) NOT NULL DEFAULT 3.20,
    ambang_gap NUMERIC(4,2) NOT NULL DEFAULT 0.50,
    id_status_periode UUID NOT NULL REFERENCES ref_status_periode(id) ON DELETE RESTRICT,
    submitted_at TIMESTAMPTZ,
    catatan_verifikator TEXT,
    nomor_nota_pengajuan VARCHAR(100),
    diverifikasi_oleh VARCHAR(50) REFERENCES ms_pengguna(id_jss) ON DELETE SET NULL,
    verified_at TIMESTAMPTZ,
    disahkan_oleh VARCHAR(50) REFERENCES ms_pengguna(id_jss) ON DELETE SET NULL,
    ratified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_trx_periode_tanggal CHECK (tanggal_selesai >= tanggal_mulai),
    CONSTRAINT chk_trx_periode_tanggal_soal CHECK (tgl_selesai_soal IS NULL OR tgl_selesai_soal >= tgl_mulai_soal),
    CONSTRAINT chk_trx_periode_tanggal_operator CHECK (tgl_selesai_operator IS NULL OR tgl_selesai_operator >= tgl_mulai_operator)
);

CREATE INDEX idx_trx_periode_survei_id_status ON trx_periode_survei(id_status_periode);
CREATE INDEX idx_trx_periode_survei_ambang ON trx_periode_survei(id_ambang_batas);
CREATE INDEX idx_trx_periode_survei_verifikator ON trx_periode_survei(diverifikasi_oleh);
CREATE INDEX idx_trx_periode_survei_pengesah ON trx_periode_survei(disahkan_oleh);

-- ----------------------------------------------------------------------------
-- 5. TABEL TARGET ESELON PERIODE SURVEI
-- ----------------------------------------------------------------------------

CREATE TABLE trx_target_eselon_periode (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,
    kode_eselon VARCHAR(50) NOT NULL,
    CONSTRAINT uq_trx_target_eselon_periode UNIQUE (id_periode, kode_eselon)
);

CREATE INDEX idx_trx_target_eselon_periode_periode ON trx_target_eselon_periode(id_periode);

-- ----------------------------------------------------------------------------
-- 6. TABEL DOKUMEN SK PERIODE SURVEI (MULTI-DOKUMEN)
-- ----------------------------------------------------------------------------

CREATE TABLE trx_dokumen_sk_periode (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,
    nomor_sk VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_trx_dokumen_sk_periode_periode ON trx_dokumen_sk_periode(id_periode);

-- ----------------------------------------------------------------------------
-- 7. TABEL SENTRALISASI BERKAS UNGGAHAN MINIO (POLYMORPHIC FILE ATTACHMENTS)
-- ----------------------------------------------------------------------------

CREATE TABLE trx_berkas_unggahan (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_modul UUID NOT NULL,
    label_modul VARCHAR(50) NOT NULL,
    nama_berkas_asli VARCHAR(255) NOT NULL,
    path_object_minio VARCHAR(255) NOT NULL UNIQUE,
    tipe_mime VARCHAR(100) NOT NULL,
    ukuran_berkas_bytes BIGINT NOT NULL CHECK (ukuran_berkas_bytes > 0),
    checksum_sha256 VARCHAR(64),
    id_jss_pengunggah VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_trx_berkas_unggahan_modul ON trx_berkas_unggahan(id_modul, label_modul);
CREATE INDEX idx_trx_berkas_unggahan_pengunggah ON trx_berkas_unggahan(id_jss_pengunggah);
CREATE INDEX idx_trx_berkas_unggahan_created_at ON trx_berkas_unggahan(created_at);

-- ----------------------------------------------------------------------------
-- 8. TABEL SNAPSHOT KEPEGAWAIAN SIMPEG PERIODE SURVEI (Langkah 1)
-- ----------------------------------------------------------------------------

CREATE TABLE trx_pegawai_periode_survei (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,
    nip VARCHAR(18) NOT NULL REFERENCES ms_profil_pegawai(nip) ON DELETE CASCADE,
    id_jss_pengguna VARCHAR(50) REFERENCES ms_pengguna(id_jss) ON DELETE SET NULL,
    nama_lengkap VARCHAR(255) NOT NULL,
    opd_id INTEGER,
    nama_opd VARCHAR(255) NOT NULL,
    pokja_id INTEGER,
    nama_pokja VARCHAR(255),
    pangkat_id INTEGER,
    pangkat_golongan VARCHAR(20),
    pangkat_nama VARCHAR(100),
    pangkat_tmt DATE,
    jabatan VARCHAR(255) NOT NULL,
    jabatan_nama_sort VARCHAR(255),
    jabatantambahan_jabatan_id INTEGER,
    jabatantambahan_jabatan_name VARCHAR(255),
    kedudukanjabatan_id INTEGER,
    kedudukanjabatan_id_terbaru INTEGER,
    eselon_terakhir_terbaru INTEGER,
    eselon VARCHAR(50),
    tmt_pegawai DATE,
    kedudukankepegawaian_id INTEGER,
    jeniskedudukan_id INTEGER,
    jeniskedudukan_nama VARCHAR(100),
    pendidikantingkat_id INTEGER,
    pendidikantingkat_name VARCHAR(50),
    pendidikan_id VARCHAR(100),
    pendidikan_name VARCHAR(255),
    statuskepegawaian_id_terbaru INTEGER,
    sumber VARCHAR(50),
    hirarki_label VARCHAR(50) NOT NULL,
    hirarki_score INTEGER NOT NULL,
    is_plt BOOLEAN NOT NULL DEFAULT FALSE,
    catatan_plt TEXT,
    pegawaiplt_sk_no VARCHAR(100),
    pegawaiplt_sk_tanggal DATE,
    pegawaiplt_tmt DATE,
    pegawaiplt_selesai_tanggal DATE,
    is_subjek_evaluasi BOOLEAN NOT NULL DEFAULT FALSE,
    is_eligible_target BOOLEAN NOT NULL DEFAULT FALSE,
    synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_pegawai_periode UNIQUE (id_periode, nip),
    CONSTRAINT chk_trx_pegawai_plt_dates CHECK (
        pegawaiplt_selesai_tanggal IS NULL 
        OR pegawaiplt_tmt IS NULL 
        OR pegawaiplt_selesai_tanggal >= pegawaiplt_tmt
    )
);

CREATE INDEX idx_trx_pegawai_periode_survei_periode ON trx_pegawai_periode_survei(id_periode);
CREATE INDEX idx_trx_pegawai_periode_survei_nip ON trx_pegawai_periode_survei(nip);
CREATE INDEX idx_trx_pegawai_periode_survei_jss ON trx_pegawai_periode_survei(id_jss_pengguna);
CREATE INDEX idx_trx_pegawai_periode_survei_opd ON trx_pegawai_periode_survei(id_periode, nama_opd);
CREATE INDEX idx_trx_pegawai_periode_survei_eselon ON trx_pegawai_periode_survei(id_periode, eselon);
CREATE INDEX idx_trx_pegawai_periode_survei_sumber ON trx_pegawai_periode_survei(id_periode, sumber);
CREATE INDEX idx_trx_pegawai_periode_survei_hirarki ON trx_pegawai_periode_survei(id_periode, hirarki_score);
CREATE INDEX idx_trx_pegawai_periode_survei_subjek ON trx_pegawai_periode_survei(id_periode, is_subjek_evaluasi);
CREATE INDEX idx_trx_pegawai_periode_survei_plt ON trx_pegawai_periode_survei(id_periode, is_plt) WHERE is_plt = TRUE;

-- ----------------------------------------------------------------------------
-- 8. TABEL KONFIGURASI INSTRUMEN PERIODE & MATRIKS (cfg_)
-- ----------------------------------------------------------------------------

CREATE TABLE cfg_dimensi (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_nilai_dasar_berakhlak UUID NOT NULL REFERENCES ref_nilai_dasar_berakhlak(id) ON DELETE RESTRICT,
    kode_dimensi VARCHAR(50) NOT NULL,
    nama_dimensi VARCHAR(150) NOT NULL,
    deskripsi TEXT,
    urutan_tampilan INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_cfg_dimensi_kode UNIQUE (kode_dimensi)
);

CREATE INDEX idx_cfg_dimensi_berakhlak ON cfg_dimensi(id_nilai_dasar_berakhlak);
CREATE INDEX idx_cfg_dimensi_urutan ON cfg_dimensi(urutan_tampilan);

CREATE TABLE cfg_aturan_matriks_jabatan (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,
    eselon_sasaran VARCHAR(100) NOT NULL,
    id_kategori_hubungan UUID NOT NULL REFERENCES ref_kategori_hubungan(id) ON DELETE RESTRICT,
    kuota_penilai INTEGER NOT NULL CHECK (kuota_penilai >= 1),
    eselon_kelompok_penilai VARCHAR(150) NOT NULL,
    is_same_opd BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_cfg_aturan_matriks_jabatan_periode ON cfg_aturan_matriks_jabatan(id_periode);
CREATE INDEX idx_cfg_aturan_matriks_jabatan_kategori ON cfg_aturan_matriks_jabatan(id_kategori_hubungan);

-- ----------------------------------------------------------------------------
-- 9. TABEL OPERASIONAL PENUGASAN, SASARAN, INSTRUMEN & RESPON (trx_)
-- ----------------------------------------------------------------------------

CREATE TABLE trx_anggota_tim_survei (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,
    id_jss_pengguna VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE RESTRICT,
    peran_tim VARCHAR(50) NOT NULL
        CHECK (peran_tim IN ('KETUA_TIM', 'PJ_PENYUSUN_INSTRUMEN', 'STAF_PENYUSUN_INSTRUMEN', 'PJ_OPERATOR_SIMPEG', 'STAF_OPERATOR_SIMPEG')),
    kategori_tim VARCHAR(50) NOT NULL
        CHECK (kategori_tim IN ('PIMPINAN', 'PENYUSUN_INSTRUMEN', 'OPERATOR_SIMPEG')),
    id_jss_penanggung_jawab VARCHAR(50) REFERENCES ms_pengguna(id_jss) ON DELETE SET NULL,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_anggota_tim UNIQUE (id_periode, id_jss_pengguna, peran_tim)
);

CREATE INDEX idx_trx_anggota_tim_survei_periode ON trx_anggota_tim_survei(id_periode);
CREATE INDEX idx_trx_anggota_tim_survei_jss ON trx_anggota_tim_survei(id_jss_pengguna);
CREATE INDEX idx_trx_anggota_tim_survei_pj ON trx_anggota_tim_survei(id_jss_penanggung_jawab);

CREATE TABLE trx_sasaran_evaluasi_survei (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,
    id_pegawai_periode UUID NOT NULL REFERENCES trx_pegawai_periode_survei(id) ON DELETE CASCADE,
    id_jss_pengguna VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE RESTRICT,
    tingkat_eselon VARCHAR(50) NOT NULL,
    nama_jabatan VARCHAR(255) NOT NULL,
    is_plt BOOLEAN NOT NULL DEFAULT FALSE,
    id_jss_atasan_plt VARCHAR(50) REFERENCES ms_pengguna(id_jss) ON DELETE SET NULL,
    mode_evaluasi_plt VARCHAR(30) NOT NULL DEFAULT 'DUAL_TREE'
        CHECK (mode_evaluasi_plt IN ('DUAL_TREE', 'PLT_ONLY', 'DEFINITIF_ONLY')),
    tanggal_mulai_jabatan DATE,
    masa_jabatan_asli_hari INTEGER,
    masa_jabatan_plt_hari INTEGER,
    catatan_kelayakan TEXT,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT uq_trx_sasaran_evaluasi UNIQUE (id_periode, id_jss_pengguna),
    CONSTRAINT uq_trx_sasaran_evaluasi_pegawai UNIQUE (id_periode, id_pegawai_periode)
);

CREATE INDEX idx_trx_sasaran_evaluasi_survei_periode ON trx_sasaran_evaluasi_survei(id_periode);
CREATE INDEX idx_trx_sasaran_evaluasi_survei_pegawai ON trx_sasaran_evaluasi_survei(id_pegawai_periode);
CREATE INDEX idx_trx_sasaran_evaluasi_survei_jss ON trx_sasaran_evaluasi_survei(id_jss_pengguna);
CREATE INDEX idx_trx_sasaran_evaluasi_survei_atasan_plt ON trx_sasaran_evaluasi_survei(id_jss_atasan_plt);
CREATE INDEX idx_trx_sasaran_evaluasi_survei_plt ON trx_sasaran_evaluasi_survei(id_periode, is_plt) WHERE is_plt = TRUE;

CREATE TABLE trx_dimensi_periode (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,
    id_dimensi UUID NOT NULL REFERENCES cfg_dimensi(id) ON DELETE RESTRICT,
    persentase_bobot NUMERIC(5,2) NOT NULL CHECK (persentase_bobot >= 0 AND persentase_bobot <= 100),
    urutan_tampilan INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_dimensi_periode UNIQUE (id_periode, id_dimensi)
);

CREATE INDEX idx_trx_dimensi_periode_periode ON trx_dimensi_periode(id_periode);
CREATE INDEX idx_trx_dimensi_periode_dimensi ON trx_dimensi_periode(id_dimensi);

CREATE TABLE trx_pertanyaan (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,
    id_dimensi UUID NOT NULL REFERENCES cfg_dimensi(id) ON DELETE RESTRICT,
    kode_pertanyaan VARCHAR(50) NOT NULL,
    teks_indikator TEXT NOT NULL,
    jenis_jawaban VARCHAR(30) NOT NULL DEFAULT 'likert',
    jumlah_skala INTEGER NOT NULL DEFAULT 4,
    is_mandatory BOOLEAN NOT NULL DEFAULT TRUE,
    urutan_tampilan INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_pertanyaan_periode_kode UNIQUE (id_periode, kode_pertanyaan)
);

CREATE INDEX idx_trx_pertanyaan_periode ON trx_pertanyaan(id_periode);
CREATE INDEX idx_trx_pertanyaan_dimensi ON trx_pertanyaan(id_dimensi);
CREATE INDEX idx_trx_pertanyaan_kode ON trx_pertanyaan(id_periode, kode_pertanyaan);

CREATE TABLE trx_opsi_jawaban_pertanyaan (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_pertanyaan UUID NOT NULL REFERENCES trx_pertanyaan(id) ON DELETE CASCADE,
    skor_nilai NUMERIC(4,2) NOT NULL,
    urutan_opsi INTEGER NOT NULL,
    label_opsi VARCHAR(150) NOT NULL,
    bobot_poin NUMERIC(5,2) NOT NULL DEFAULT 0.00 CHECK (bobot_poin >= 0 AND bobot_poin <= 100),
    deskriptor_perilaku TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_opsi_pertanyaan UNIQUE (id_pertanyaan, urutan_opsi)
);

CREATE INDEX idx_trx_opsi_pertanyaan_soal ON trx_opsi_jawaban_pertanyaan(id_pertanyaan);
CREATE INDEX idx_trx_opsi_pertanyaan_urutan ON trx_opsi_jawaban_pertanyaan(id_pertanyaan, urutan_opsi);

CREATE TABLE trx_target_hubungan_pertanyaan (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_pertanyaan UUID NOT NULL REFERENCES trx_pertanyaan(id) ON DELETE CASCADE,
    id_kategori_hubungan UUID NOT NULL REFERENCES ref_kategori_hubungan(id) ON DELETE RESTRICT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_target_hubungan_pertanyaan UNIQUE (id_pertanyaan, id_kategori_hubungan)
);

CREATE INDEX idx_trx_target_hubungan_pertanyaan_pertanyaan ON trx_target_hubungan_pertanyaan(id_pertanyaan);
CREATE INDEX idx_trx_target_hubungan_pertanyaan_kategori ON trx_target_hubungan_pertanyaan(id_kategori_hubungan);

CREATE TABLE trx_penugasan_survei (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,
    id_jss_sasaran VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE CASCADE,
    id_jss_penilai VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE CASCADE,
    id_kategori_hubungan UUID NOT NULL REFERENCES ref_kategori_hubungan(id) ON DELETE RESTRICT,
    status_penugasan VARCHAR(50) NOT NULL DEFAULT 'BELUM_MENGISI'
        CHECK (status_penugasan IN ('BELUM_MENGISI', 'NDA_DISETUJUI', 'DRAFT_TERSIMPAN', 'SELESAI_DIKIRIM')),
    nda_agreed BOOLEAN NOT NULL DEFAULT FALSE,
    nda_agreed_at TIMESTAMPTZ,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    CONSTRAINT uq_trx_penugasan UNIQUE (id_periode, id_jss_sasaran, id_jss_penilai),
    CONSTRAINT chk_trx_penugasan_non_self CHECK (id_jss_sasaran <> id_jss_penilai)
);

CREATE INDEX idx_trx_penugasan_survei_periode ON trx_penugasan_survei(id_periode);
CREATE INDEX idx_trx_penugasan_survei_sasaran ON trx_penugasan_survei(id_jss_sasaran);
CREATE INDEX idx_trx_penugasan_survei_penilai ON trx_penugasan_survei(id_jss_penilai);
CREATE INDEX idx_trx_penugasan_survei_kategori ON trx_penugasan_survei(id_kategori_hubungan);
CREATE INDEX idx_trx_penugasan_survei_pending ON trx_penugasan_survei(id_periode, id_jss_sasaran) WHERE status_penugasan <> 'SELESAI_DIKIRIM';

CREATE TABLE trx_respon_survei (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,
    id_jss_sasaran VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE RESTRICT,
    id_kategori_hubungan UUID NOT NULL REFERENCES ref_kategori_hubungan(id) ON DELETE RESTRICT,
    id_penugasan UUID NOT NULL REFERENCES trx_penugasan_survei(id) ON DELETE RESTRICT,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_trx_respon_penugasan UNIQUE (id_penugasan)
);

CREATE INDEX idx_trx_respon_survei_periode ON trx_respon_survei(id_periode);
CREATE INDEX idx_trx_respon_survei_sasaran ON trx_respon_survei(id_jss_sasaran);
CREATE INDEX idx_trx_respon_survei_kategori ON trx_respon_survei(id_kategori_hubungan);

CREATE TABLE trx_detail_respon_survei (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_respon UUID NOT NULL REFERENCES trx_respon_survei(id) ON DELETE CASCADE,
    id_pertanyaan UUID NOT NULL REFERENCES trx_pertanyaan(id) ON DELETE RESTRICT,
    id_opsi_jawaban UUID REFERENCES trx_opsi_jawaban_pertanyaan(id) ON DELETE RESTRICT,
    skor_nilai NUMERIC(4,2) NOT NULL CHECK (skor_nilai >= 1),
    bobot_poin NUMERIC(5,2) NOT NULL DEFAULT 0.00 CHECK (bobot_poin >= 0 AND bobot_poin <= 100),
    catatan_saran TEXT,
    CONSTRAINT uq_trx_detail_respon_pertanyaan UNIQUE (id_respon, id_pertanyaan)
);

CREATE INDEX idx_trx_detail_respon_survei_respon ON trx_detail_respon_survei(id_respon);
CREATE INDEX idx_trx_detail_respon_survei_pertanyaan ON trx_detail_respon_survei(id_pertanyaan);
CREATE INDEX idx_trx_detail_respon_survei_opsi ON trx_detail_respon_survei(id_opsi_jawaban);

CREATE TABLE trx_nilai_resmi_survei (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,
    id_jss_sasaran VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE RESTRICT,
    skor_atasan NUMERIC(5,2) NOT NULL CHECK (skor_atasan >= 0 AND skor_atasan <= 100),
    skor_sejawat NUMERIC(5,2) NOT NULL CHECK (skor_sejawat >= 0 AND skor_sejawat <= 100),
    skor_bawahan NUMERIC(5,2) NOT NULL CHECK (skor_bawahan >= 0 AND skor_bawahan <= 100),
    skor_akhir NUMERIC(5,2) NOT NULL CHECK (skor_akhir >= 0 AND skor_akhir <= 100),
    skor_sumbu_x NUMERIC(5,2) CHECK (skor_sumbu_x >= 1.00 AND skor_sumbu_x <= 4.00),
    skor_sumbu_y NUMERIC(5,2) CHECK (skor_sumbu_y >= 0.00 AND skor_sumbu_y <= 3.00),
    kuadran_apip VARCHAR(30) CHECK (
        kuadran_apip IN ('Q1_RED_FLAG', 'Q2_BLIND_SPOT', 'Q3_SADAR_KAPABILITAS', 'Q4_TELADAN_SEJATI')
    ),
    predikat_nilai VARCHAR(50) NOT NULL,
    ratified_at TIMESTAMPTZ,
    CONSTRAINT uq_trx_nilai_resmi UNIQUE (id_periode, id_jss_sasaran)
);

CREATE INDEX idx_trx_nilai_resmi_survei_periode ON trx_nilai_resmi_survei(id_periode);
CREATE INDEX idx_trx_nilai_resmi_survei_sasaran ON trx_nilai_resmi_survei(id_jss_sasaran);

CREATE TABLE trx_skor_dimensi_survei (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_nilai_resmi UUID NOT NULL REFERENCES trx_nilai_resmi_survei(id) ON DELETE CASCADE,
    id_dimensi UUID NOT NULL REFERENCES cfg_dimensi(id) ON DELETE RESTRICT,
    skor_atasan NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    skor_sejawat NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    skor_bawahan NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    skor_komposit NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    CONSTRAINT uq_trx_skor_dimensi UNIQUE (id_nilai_resmi, id_dimensi)
);

CREATE INDEX idx_trx_skor_dimensi_nilai ON trx_skor_dimensi_survei(id_nilai_resmi);
CREATE INDEX idx_trx_skor_dimensi_dimensi ON trx_skor_dimensi_survei(id_dimensi);

-- ----------------------------------------------------------------------------
-- 10. TABEL LOG AUDIT & JEJAK FORENSIK (log_)
-- ----------------------------------------------------------------------------

CREATE TABLE log_sinkronisasi_simpeg (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,
    sync_start_time TIMESTAMPTZ NOT NULL,
    sync_end_time TIMESTAMPTZ NOT NULL,
    status_sinkronisasi VARCHAR(50) NOT NULL,
    jumlah_total_asn INTEGER NOT NULL DEFAULT 0,
    jumlah_data_diperbarui INTEGER NOT NULL DEFAULT 0,
    jumlah_data_anomali INTEGER NOT NULL DEFAULT 0,
    error_message TEXT,
    id_jss_operator VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE RESTRICT
);

CREATE INDEX idx_log_sinkronisasi_simpeg_periode ON log_sinkronisasi_simpeg(id_periode);
CREATE INDEX idx_log_sinkronisasi_simpeg_operator ON log_sinkronisasi_simpeg(id_jss_operator);
CREATE INDEX idx_log_sinkronisasi_simpeg_start ON log_sinkronisasi_simpeg(sync_start_time);

CREATE TABLE log_aktivitas_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    id_jss_pelaku VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE RESTRICT,
    nama_role VARCHAR(50) NOT NULL,
    action_type VARCHAR(50) NOT NULL,
    endpoint_url VARCHAR(255) NOT NULL,
    ip_address INET NOT NULL,
    user_agent TEXT,
    status_code INTEGER NOT NULL,
    activity_details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_log_aktivitas_audit_pelaku ON log_aktivitas_audit(id_jss_pelaku);
CREATE INDEX idx_log_aktivitas_audit_created ON log_aktivitas_audit(created_at);
CREATE INDEX idx_log_aktivitas_audit_action ON log_aktivitas_audit(action_type);
CREATE INDEX idx_log_aktivitas_audit_details_gin ON log_aktivitas_audit USING gin(activity_details);
CREATE INDEX idx_log_aktivitas_audit_brin ON log_aktivitas_audit USING BRIN(created_at);

-- ----------------------------------------------------------------------------
-- TRIGGER IMMUTABILITY LOG AUDIT (Mencegah UPDATE/DELETE pada Log)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION fn_prevent_log_mutation()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'Operasi % pada tabel log_aktivitas_audit DILARANG KERAS. Seluruh log audit bersifat immutable.', TG_OP;
END;
$$;

CREATE TRIGGER trg_log_aktivitas_immutable
    BEFORE UPDATE OR DELETE ON log_aktivitas_audit
    FOR EACH ROW EXECUTE FUNCTION fn_prevent_log_mutation();

-- ----------------------------------------------------------------------------
-- 15. STORED PROCEDURE SINKRONISASI SIMPEG & POPULATE ROSTER PERIODE (UPSERT)
-- ----------------------------------------------------------------------------

-- SP 1: Sinkronisasi Data Master SIMPEG (Pemisahan Statis vs Dinamis & Baris Baru)
-- Logika:
-- 1. Karyawan Baru -> INSERT lengkap (baris bertambah)
-- 2. Karyawan Lama -> UPDATE HANYA data dinamis (jabatan, OPD, eselon, pangkat, hirarki)
--    Data statis identitas (nip, nik, nama, tgl lahir) TIDAK DITIMPA
CREATE OR REPLACE PROCEDURE sp_sinkronisasi_simpeg(
    p_id_periode UUID,
    p_id_jss_operator VARCHAR(50),
    p_pegawai_payload JSONB
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_start_time TIMESTAMPTZ := NOW();
    v_total INTEGER := 0;
    v_updated INTEGER := 0;
    v_inserted INTEGER := 0;
    v_anomali INTEGER := 0;
    v_item JSONB;
    v_score INTEGER;
    v_label VARCHAR(50);
    v_sumber VARCHAR(50);
    v_eselon_num INTEGER;
BEGIN
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_pegawai_payload)
    LOOP
        v_total := v_total + 1;
        
        -- 1. Kalkulasi Hirarki Score & Label Otomatis
        CASE UPPER(COALESCE(v_item->>'eselon', v_item->>'jabatan_eselon', 'NON_ESELON'))
            WHEN 'II.A' THEN v_score := 7; v_label := 'II A';
            WHEN 'II.B' THEN v_score := 6; v_label := 'II B';
            WHEN 'III.A' THEN v_score := 5; v_label := 'III A';
            WHEN 'III.B' THEN v_score := 5; v_label := 'III B';
            WHEN 'IV.A' THEN v_score := 3; v_label := 'IV A';
            WHEN 'IV.B' THEN v_score := 3; v_label := 'IV B';
            ELSE
                IF UPPER(COALESCE(v_item->>'jabatan', v_item->>'jabatan_nama', '')) LIKE '%KTK%' OR UPPER(COALESCE(v_item->>'jabatan', v_item->>'jabatan_nama', '')) LIKE '%KOMPUTER%' THEN
                    v_score := 3; v_label := 'KTK';
                ELSIF UPPER(COALESCE(v_item->>'jeniskedudukan_nama', v_item->>'jabatan_jenis', '')) = 'JABATAN FUNGSIONAL' THEN
                    v_score := 3; v_label := 'JF_MUDA';
                ELSE
                    v_score := 1; v_label := 'STAF';
                END IF;
        END CASE;

        -- 2. Klasifikasi Sumber Jabatan
        v_eselon_num := COALESCE((v_item->>'eselon_terakhir_terbaru')::INTEGER, 0);
        IF v_item->>'jabatantambahan_jabatan_id' IS NOT NULL AND v_item->>'jabatantambahan_jabatan_name' ILIKE 'koordinator%' THEN
            v_sumber := 'Koordinator';
        ELSIF v_item->>'jabatantambahan_jabatan_id' IS NOT NULL AND v_item->>'jabatan' ILIKE '%guru%' THEN
            v_sumber := 'Kepala Sekolah';
        ELSIF v_item->>'jabatantambahan_jabatan_id' IS NOT NULL THEN
            v_sumber := 'Ketua Tim Kerja';
        ELSIF v_eselon_num IN (1, 2, 3, 4) THEN
            v_sumber := 'JPT';
        ELSIF v_eselon_num = 5 THEN
            v_sumber := 'Eselon IIIA';
        ELSIF v_eselon_num = 6 THEN
            v_sumber := 'Eselon IIIB';
        ELSIF v_eselon_num = 7 THEN
            v_sumber := 'Eselon IVA';
        ELSIF v_eselon_num = 8 THEN
            v_sumber := 'Eselon IVB';
        ELSIF COALESCE((v_item->>'jeniskedudukan_id')::INTEGER, 0) = 6 THEN
            v_sumber := 'Pelaksana';
        ELSE
            v_sumber := 'Lainnya';
        END IF;

        -- ====================================================================
        -- TAHAP 1: UPSERT DATA STATIS IDENTITAS KE ms_profil_pegawai (3NF)
        -- ====================================================================
        INSERT INTO ms_profil_pegawai (
            pegawai_simpeg_id,
            nip,
            jenkel_id,
            jekel_nama,
            nik,
            tanggal_lahir,
            tempat_lahir,
            id_jss,
            address,
            email,
            phone,
            created_at,
            updated_at
        ) VALUES (
            COALESCE((v_item->>'pegawai_simpeg_id')::INTEGER, (v_item->>'pegawai_id')::INTEGER),
            v_item->>'nip',
            (v_item->>'jenkel_id')::INTEGER,
            COALESCE(v_item->>'jekel_nama', v_item->>'jenkel_nama'),
            v_item->>'nik',
            (v_item->>'tanggal_lahir')::DATE,
            v_item->>'tempat_lahir',
            v_item->>'id_jss',
            v_item->>'address',
            v_item->>'email',
            v_item->>'phone',
            NOW(),
            NOW()
        )
        ON CONFLICT (nip) DO UPDATE SET
            pegawai_simpeg_id = EXCLUDED.pegawai_simpeg_id,
            jenkel_id = COALESCE(EXCLUDED.jenkel_id, ms_profil_pegawai.jenkel_id),
            jekel_nama = COALESCE(EXCLUDED.jekel_nama, ms_profil_pegawai.jekel_nama),
            nik = COALESCE(EXCLUDED.nik, ms_profil_pegawai.nik),
            tanggal_lahir = COALESCE(EXCLUDED.tanggal_lahir, ms_profil_pegawai.tanggal_lahir),
            tempat_lahir = COALESCE(EXCLUDED.tempat_lahir, ms_profil_pegawai.tempat_lahir),
            id_jss = COALESCE(EXCLUDED.id_jss, ms_profil_pegawai.id_jss),
            address = COALESCE(EXCLUDED.address, ms_profil_pegawai.address),
            email = COALESCE(EXCLUDED.email, ms_profil_pegawai.email),
            phone = COALESCE(EXCLUDED.phone, ms_profil_pegawai.phone),
            updated_at = NOW();

        -- ====================================================================
        -- TAHAP 2: UPSERT SNAPSHOT DINAMIS KE trx_pegawai_periode_survei
        -- ====================================================================
        INSERT INTO trx_pegawai_periode_survei (
            id_periode,
            nip,
            id_jss_pengguna,
            nama_lengkap,
            opd_id,
            nama_opd,
            pokja_id,
            nama_pokja,
            pangkat_id,
            pangkat_golongan,
            pangkat_nama,
            pangkat_tmt,
            jabatan,
            jabatan_nama_sort,
            jabatantambahan_jabatan_id,
            jabatantambahan_jabatan_name,
            kedudukanjabatan_id,
            kedudukanjabatan_id_terbaru,
            eselon_terakhir_terbaru,
            eselon,
            tmt_pegawai,
            kedudukankepegawaian_id,
            jeniskedudukan_id,
            jeniskedudukan_nama,
            pendidikantingkat_id,
            pendidikantingkat_name,
            pendidikan_id,
            pendidikan_name,
            statuskepegawaian_id_terbaru,
            sumber,
            hirarki_label,
            hirarki_score,
            is_plt,
            catatan_plt,
            pegawaiplt_sk_no,
            pegawaiplt_sk_tanggal,
            pegawaiplt_tmt,
            pegawaiplt_selesai_tanggal,
            is_subjek_evaluasi,
            is_eligible_target,
            synced_at
        ) VALUES (
            p_id_periode,
            v_item->>'nip',
            v_item->>'id_jss',
            COALESCE(v_item->>'nama_lengkap', v_item->>'nama'),
            (v_item->>'opd_id')::INTEGER,
            COALESCE(v_item->>'nama_opd', v_item->>'opd_nama'),
            (v_item->>'pokja_id')::INTEGER,
            COALESCE(v_item->>'nama_pokja', v_item->>'pokja_name'),
            (v_item->>'pangkat_id')::INTEGER,
            COALESCE(v_item->>'pangkat_golongan', v_item->>'pangkat_name'),
            COALESCE(v_item->>'pangkat_nama', v_item->>'pangkat_golongan'),
            (v_item->>'pangkat_tmt')::DATE,
            COALESCE(v_item->>'jabatan', v_item->>'jabatan_nama'),
            v_item->>'jabatan_nama_sort',
            (v_item->>'jabatantambahan_jabatan_id')::INTEGER,
            v_item->>'jabatantambahan_jabatan_name',
            (v_item->>'kedudukanjabatan_id')::INTEGER,
            (v_item->>'kedudukanjabatan_id_terbaru')::INTEGER,
            v_eselon_num,
            COALESCE(v_item->>'eselon', v_item->>'jabatan_eselon'),
            (v_item->>'tmt_pegawai')::DATE,
            (v_item->>'kedudukankepegawaian_id')::INTEGER,
            (v_item->>'jeniskedudukan_id')::INTEGER,
            COALESCE(v_item->>'jeniskedudukan_nama', v_item->>'jabatan_jenis'),
            (v_item->>'pendidikantingkat_id')::INTEGER,
            v_item->>'pendidikantingkat_name',
            v_item->>'pendidikan_id',
            v_item->>'pendidikan_name',
            COALESCE((v_item->>'statuskepegawaian_id_terbaru')::INTEGER, 2),
            v_sumber,
            v_label,
            v_score,
            COALESCE((v_item->>'is_plt')::BOOLEAN, (v_item->>'pegawaiplt_sk_no' IS NOT NULL AND v_item->>'pegawaiplt_sk_no' <> '') OR (v_item->>'jabatantambahan_jabatan_id' IS NOT NULL), FALSE),
            v_item->>'catatan_plt',
            v_item->>'pegawaiplt_sk_no',
            (v_item->>'pegawaiplt_sk_tanggal')::DATE,
            (v_item->>'pegawaiplt_tmt')::DATE,
            (v_item->>'pegawaiplt_selesai_tanggal')::DATE,
            FALSE,
            TRUE,
            NOW()
        )
        ON CONFLICT (id_periode, nip) DO UPDATE SET
            nama_lengkap = EXCLUDED.nama_lengkap,
            id_jss_pengguna = COALESCE(EXCLUDED.id_jss_pengguna, trx_pegawai_periode_survei.id_jss_pengguna),
            opd_id = EXCLUDED.opd_id,
            nama_opd = EXCLUDED.nama_opd,
            pokja_id = EXCLUDED.pokja_id,
            nama_pokja = EXCLUDED.nama_pokja,
            pangkat_id = EXCLUDED.pangkat_id,
            pangkat_golongan = EXCLUDED.pangkat_golongan,
            pangkat_nama = EXCLUDED.pangkat_nama,
            pangkat_tmt = EXCLUDED.pangkat_tmt,
            jabatan = EXCLUDED.jabatan,
            jabatan_nama_sort = EXCLUDED.jabatan_nama_sort,
            jabatantambahan_jabatan_id = EXCLUDED.jabatantambahan_jabatan_id,
            jabatantambahan_jabatan_name = EXCLUDED.jabatantambahan_jabatan_name,
            kedudukanjabatan_id = EXCLUDED.kedudukanjabatan_id,
            kedudukanjabatan_id_terbaru = EXCLUDED.kedudukanjabatan_id_terbaru,
            eselon_terakhir_terbaru = EXCLUDED.eselon_terakhir_terbaru,
            eselon = EXCLUDED.eselon,
            tmt_pegawai = EXCLUDED.tmt_pegawai,
            kedudukankepegawaian_id = EXCLUDED.kedudukankepegawaian_id,
            jeniskedudukan_id = EXCLUDED.jeniskedudukan_id,
            jeniskedudukan_nama = EXCLUDED.jeniskedudukan_nama,
            pendidikantingkat_id = EXCLUDED.pendidikantingkat_id,
            pendidikantingkat_name = EXCLUDED.pendidikantingkat_name,
            pendidikan_id = EXCLUDED.pendidikan_id,
            pendidikan_name = EXCLUDED.pendidikan_name,
            statuskepegawaian_id_terbaru = EXCLUDED.statuskepegawaian_id_terbaru,
            sumber = EXCLUDED.sumber,
            hirarki_label = EXCLUDED.hirarki_label,
            hirarki_score = EXCLUDED.hirarki_score,
            is_plt = EXCLUDED.is_plt,
            catatan_plt = EXCLUDED.catatan_plt,
            pegawaiplt_sk_no = EXCLUDED.pegawaiplt_sk_no,
            pegawaiplt_sk_tanggal = EXCLUDED.pegawaiplt_sk_tanggal,
            pegawaiplt_tmt = EXCLUDED.pegawaiplt_tmt,
            pegawaiplt_selesai_tanggal = EXCLUDED.pegawaiplt_selesai_tanggal,
            synced_at = NOW();

        IF FOUND THEN
            v_updated := v_updated + 1;
        ELSE
            v_inserted := v_inserted + 1;
        END IF;
    END LOOP;

    -- Catat rekam sinkronisasi ke tabel audit log
    INSERT INTO log_sinkronisasi_simpeg (
        id_periode, sync_start_time, sync_end_time,
        status_sinkronisasi, jumlah_total_asn,
        jumlah_data_diperbarui, jumlah_data_anomali,
        id_jss_operator
    ) VALUES (
        p_id_periode, v_start_time, NOW(),
        'BERHASIL', v_total,
        v_updated, v_anomali,
        p_id_jss_operator
    );
END;
$$;

-- ----------------------------------------------------------------------------
-- 10. VIEW ANALITIK SASARAN EVALUASI & KOMPUTASI MASA JABATAN (3NF Helpers)
-- ----------------------------------------------------------------------------

CREATE OR REPLACE VIEW v_sasaran_evaluasi_lengkap AS
SELECT 
    s.id AS id_sasaran,
    s.id_periode,
    p.nama_periode,
    s.id_pegawai_periode,
    s.id_jss_pengguna,
    peg.nama_lengkap,
    peg.nip,
    peg.nama_opd,
    s.nama_jabatan AS jabatan_definitif,
    s.tingkat_eselon,
    peg.tmt_pegawai AS tmt_jabatan_asli,
    -- Komputasi masa jabatan asli (tahun dan bulan)
    DATE_PART('year', AGE(COALESCE(p.tanggal_mulai, CURRENT_DATE), peg.tmt_pegawai)) || ' Tahun ' ||
    DATE_PART('month', AGE(COALESCE(p.tanggal_mulai, CURRENT_DATE), peg.tmt_pegawai)) || ' Bulan' AS masa_jabatan_asli_teks,
    s.is_plt,
    peg.jabatantambahan_jabatan_name AS jabatan_plt,
    peg.pegawaiplt_sk_no,
    peg.pegawaiplt_sk_tanggal,
    peg.pegawaiplt_tmt,
    peg.pegawaiplt_selesai_tanggal,
    -- Komputasi masa jabatan Plt (jika ada)
    CASE 
        WHEN s.is_plt AND peg.pegawaiplt_sk_tanggal IS NOT NULL THEN
            DATE_PART('year', AGE(COALESCE(peg.pegawaiplt_selesai_tanggal, p.tanggal_mulai, CURRENT_DATE), peg.pegawaiplt_sk_tanggal)) || ' Tahun ' ||
            DATE_PART('month', AGE(COALESCE(peg.pegawaiplt_selesai_tanggal, p.tanggal_mulai, CURRENT_DATE), peg.pegawaiplt_sk_tanggal)) || ' Bulan'
        ELSE NULL 
    END AS masa_jabatan_plt_teks,
    s.mode_evaluasi_plt,
    s.id_jss_atasan_plt,
    s.is_verified
FROM trx_sasaran_evaluasi_survei s
JOIN trx_pegawai_periode_survei peg ON s.id_pegawai_periode = peg.id
JOIN trx_periode_survei p ON s.id_periode = p.id;
```

---

## 5. Matriks Ketertelusuran Fitur Antarmuka ke Tabel Database (Traceability Matrix)

| Fitur / Layar Antarmuka | Komponen UI (`prototype-reui`) | Input / Aksi Pengguna | Tabel Database Terkait | Kunci Relasi / Kolom Kunci |
|---|---|---|---|---|
| **01 Sinkronisasi SIMPEG (Langkah 1)** | `SinkronisasiSimpegTab.jsx` / `SimpegSyncModal.jsx` | Operator menekan tombol *Tarik Data SIMPEG* di dalam periode berjalan | `log_sinkronisasi_simpeg`, `trx_pegawai_periode_survei` | `id_periode`, `nip`, `id_jss_operator` |
| **02 Matriks Afinitas Jabatan & Kuota Rater (Langkah 2)** | `MatriksEselonTab.jsx` / `MatriksEvaluasiEselonPage.jsx` | Konfigurasi afinitas penilai antar-eselon, kuota minimal rater, dan batasan lingkup OPD | `cfg_aturan_matriks_jabatan`, `ref_kategori_hubungan` | `id_periode`, `eselon_sasaran`, `id_kategori_hubungan`, `kuota_penilai`, `eselon_kelompok_penilai`, `is_same_opd` |
| **03 Target Eselon Periode** | `BuatPeriodeBaruPage.jsx` / `PeriodeFormModal.jsx` | Checkbox pemilihan jenjang eselon target sasaran evaluasi (II.a, II.b, III.a, III.b, IV.a) | `trx_target_eselon_periode` | `id_periode`, `kode_eselon` |
| **04 Seleksi Subjek ASN (Langkah 3)** | `SeleksiObjekTab.jsx` / `SeleksiKandidatPage.jsx` | Filter otomatis ASN sesuai target eselon periode, switch toggle Subjek 360°, penanganan anomali Plt (Dual/Plt Only), display masa jabatan asli & Plt | `trx_pegawai_periode_survei`, `trx_sasaran_evaluasi_survei` | `id_pegawai_periode`, `id_periode`, `id_jss_pengguna`, `is_subjek_evaluasi`, `is_plt`, `mode_evaluasi_plt`, `masa_jabatan_asli_hari`, `masa_jabatan_plt_hari` |
| **05 Studio Pemetaan Roster (Langkah 4)** | `StudioPemetaanTab.jsx` / `StudioPemetaanPage.jsx` | Pemetaan penilai Atasan, Sejawat, dan Bawahan sesuai kuota matriks eselon | `trx_penugasan_survei` | `id_periode`, `id_jss_sasaran`, `id_jss_penilai`, `id_kategori_hubungan` |
| **06 Review & Penyerahan (Langkah 5)** | `DashboardRingkasTab.jsx` | Ringkasan statistik kesiapan data periode dan handoff persetujuan ke Ketua Tim / APIP | `trx_periode_survei` | `id`, `id_status_periode` |
| **07 Verifikasi Penetapan APIP** | `VerifikasiPenetapanPage.jsx` | Verifikator APIP melakukan audit kepatuhan 3 pilar, uji petik rater, pencatatan revisi, dan pengesahan penetapan draf (`APPROVED_LOCKED`) | `trx_sasaran_evaluasi_survei`, `trx_periode_survei` | `id_periode`, `is_verified`, `id_status_periode`, `catatan_verifikator`, `diverifikasi_oleh`, `verified_at` |
| **08 Kuesioner Survei Anonim & NDA Gate** | `KuesionerLikertPage.jsx` | Responden menyetujui pakta kerahasiaan digital (NDA), memilih opsi skala Likert adaptif dan mengisi catatan saran secara anonim | `trx_penugasan_survei`, `trx_respon_survei`, `trx_detail_respon_survei`, `trx_opsi_jawaban_pertanyaan` | `id_penugasan`, `nda_agreed`, `id_respon`, `id_pertanyaan`, `id_opsi_jawaban`, `skor_nilai`, `bobot_poin` |
| **09 Rekap Rapor, Matriks 2D & Penyesuaian Ambang Batas** | `MatriksDiagnostik2DPage.jsx` / `DashboardEksekutifRadarPage.jsx` | Inspektur menandatangani berita acara, visualisasi 4 Kuadran APIP, dan penyesuaian fleksibel Batas Ambang APIP & GAP periode aktif | `trx_nilai_resmi_survei`, `trx_skor_dimensi_survei`, `trx_periode_survei` | `id_periode`, `id_jss_sasaran`, `skor_akhir`, `kuadran_apip`, `ambang_apip`, `ambang_gap`, `disahkan_oleh`, `ratified_at` |
| **10 Spider Web Radar Chart 3 Rater** | `DashboardEksekutifRadarPage.jsx` | Grafik radar komparatif skor Atasan, Sejawat, dan Bawahan per dimensi BerAKHLAK | `trx_skor_dimensi_survei`, `cfg_dimensi` | `id_nilai_resmi`, `id_dimensi`, `skor_atasan`, `skor_sejawat`, `skor_bawahan` |
| **11 Audit Trail Forensik Immutable** | `AuditTrailPage.jsx` | Pemantauan rekam jejak aktivitas pengguna oleh Superadmin & Pengawas dengan proteksi immutability trigger | `log_aktivitas_audit` | `id_jss_pelaku`, `action_type`, `ip_address`, `user_agent`, `created_at` |
| **12 Pembangun Instrumen Soal Periode, Opsi Likert Adaptif & Target Penilai** | `PembangunInstrumenPage.jsx` | Pengelolaan Butir Soal per Periode (`/instrumen/builder?period_id=x`), opsi tingkatan skala Likert adaptif beserta skor, urutan, label, bobot poin (0-100 pt), dan rubrik BARS konkret, serta pemetaan target penilai Atasan/Sejawat/Bawahan | `ref_nilai_dasar_berakhlak`, `cfg_dimensi`, `trx_pertanyaan`, `trx_opsi_jawaban_pertanyaan`, `trx_target_hubungan_pertanyaan`, `ref_kategori_hubungan`, `trx_periode_survei` | `id_periode`, `id_dimensi`, `kode_pertanyaan`, `id_pertanyaan`, `urutan_opsi`, `skor_nilai`, `bobot_poin`, `id_kategori_hubungan` |
| **13 Inisiasi Periode Baru, Pembobotan, Ambang Batas & Formasi Tim** | `BuatPeriodeBaruPage.jsx` / `PeriodeFormModal.jsx` | Pengisian identitas siklus, jadwal bertahap, multi-dokumen SK Tim, target eselon, pemilihan preset batas ambang master, pembobotan dimensi aktif 100%, serta penetapan Ketua, PJ, dan Staf | `trx_periode_survei`, `trx_dokumen_sk_periode`, `trx_target_eselon_periode`, `trx_dimensi_periode`, `trx_anggota_tim_survei`, `ms_ambang_batas_evaluasi` | `id`, `tahun`, `siklus`, `id_ambang_batas`, `ambang_apip`, `ambang_gap`, `id_periode`, `nomor_sk`, `id_dimensi`, `persentase_bobot`, `id_jss_pengguna`, `peran_tim` |
| **14 Sentralisasi Berkas Unggahan MinIO** | `BuatPeriodeBaruPage.jsx` / `VerifikasiPenetapanPage.jsx` / Seluruh Modal Upload | Pengunggahan berkas digital (Nota Pengajuan, SK Tim Pelaksana) yang dialirkan ke MinIO dengan deteksi modul dinamis | `trx_berkas_unggahan`, `ms_pengguna` | `id_modul`, `label_modul`, `path_object_minio`, `tipe_mime`, `id_jss_pengunggah` |
| **15 Master Batas Ambang Evaluasi 360°** | `MasterBatasAmbangPage.jsx` / `MasterAmbangDataGrid.jsx` | Pengelolaan data acuan master batas ambang APIP dan GAP lintas periode oleh Admin Sistem | `ms_ambang_batas_evaluasi` | `id`, `nama`, `ambang_apip`, `ambang_gap`, `is_default` |

