/**
 * Database Sample Data & Metadata Dictionary for Survey 360° ASN Pemkot Yogyakarta
 * Standard PostgreSQL 16+ Clean Architecture (29 Tables across 6 Swimlanes)
 * 100% Strictly Aligned with Canvas Mermaid Single Source of Truth & ERD.md
 * ID JSS standardized to 'JSSXX-XXX' (JSS01-001 for System Roles, JSS02-001 for ASN Directory)
 */

export const SCHEMA_CATEGORIES = [
  {
    "id": "ALL",
    "prefix": "",
    "label": "Semua Tabel",
    "count": 30,
    "badgeColor": "bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200"
  },
  {
    "id": "ref_",
    "prefix": "ref_",
    "label": "Reference (ref_)",
    "count": 4,
    "badgeColor": "bg-slate-100 text-slate-700 border-slate-400 dark:bg-slate-800 dark:text-slate-300",
    "dotColor": "#94a3b8",
    "description": "Tabel referensi statis sistem (Role, Kategori Hubungan Rater, Nilai BerAKHLAK, Status Periode)"
  },
  {
    "id": "ms_",
    "prefix": "ms_",
    "label": "Master Data (ms_)",
    "count": 3,
    "badgeColor": "bg-sky-50 text-sky-700 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300",
    "dotColor": "#38bdf8",
    "description": "Master pengguna JSS, master profil snapshot ASN, dan master batas ambang evaluasi 360°"
  },
  {
    "id": "sys_",
    "prefix": "sys_",
    "label": "System & RBAC (sys_)",
    "count": 3,
    "badgeColor": "bg-indigo-50 text-indigo-700 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-300",
    "dotColor": "#818cf8",
    "description": "Struktur menu navigasi, matriks izin hak akses role, dan penugasan peran"
  },
  {
    "id": "cfg_",
    "prefix": "cfg_",
    "label": "Configuration (cfg_)",
    "count": 2,
    "badgeColor": "bg-purple-50 text-purple-700 border-purple-300 dark:bg-purple-950/60 dark:text-purple-300",
    "dotColor": "#c084fc",
    "description": "Master bank dimensi BerAKHLAK global dan konfigurasi matriks eselon"
  },
  {
    "id": "trx_",
    "prefix": "trx_",
    "label": "Transactions (trx_)",
    "count": 16,
    "badgeColor": "bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300",
    "dotColor": "#4ade80",
    "description": "Siklus survei, berkas MinIO, tim kerja, instrumen butir soal periode, opsi skala Likert adaptif, penugasan, respon, skor resmi"
  },
  {
    "id": "log_",
    "prefix": "log_",
    "label": "Audit Logs (log_)",
    "count": 2,
    "badgeColor": "bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300",
    "dotColor": "#fcd34d",
    "description": "Log sinkronisasi SIMPEG dan log audit forensik immutable PostgreSQL trigger"
  }
];

export const ERD_TABLES_DATA = [
  {
    "tableName": "ref_role",
    "category": "ref_",
    "categoryLabel": "Reference",
    "displayName": "ref_role (Referensi Sistem)",
    "description": "Tabel referensi role wewenang sistem (RBAC).",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik role."
      },
      {
        "name": "kode_role",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Kode unik role (`SUPERADMIN`, `ADMIN_OPD`, `OPERATOR_SIMPEG`, `KETUA_TIM`, `VERIFIKATOR_APIP`, `INSPEKTUR`, `PENILAI_ASN`)."
      },
      {
        "name": "nama_role",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama label tampilan role pengguna."
      },
      {
        "name": "deskripsi",
        "type": "TEXT",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Uraian kewenangan role."
      },
      {
        "name": "is_system_protected",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": "true",
        "description": "Penanda role inti bawaan sistem yang tidak boleh dihapus."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu pembuatan data role."
      }
    ],
    "ddl": "CREATE TABLE ref_role (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    kode_role VARCHAR(50) NOT NULL,\r\n    nama_role VARCHAR(100) NOT NULL,\r\n    deskripsi TEXT,\r\n    is_system_protected BOOLEAN NOT NULL DEFAULT FALSE,\r\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    CONSTRAINT uq_ref_role_kode UNIQUE (kode_role)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0001",
        "kode_role": "SUPERADMIN",
        "nama_role": "Superadmin",
        "deskripsi": "Akses penuh seluruh modul, konfigurasi sistem, dan audit trail log",
        "is_system_protected": true,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0002",
        "kode_role": "PENGAWAS",
        "nama_role": "Pengawas / Auditor APIP",
        "deskripsi": "Pemantauan read-only dashboard analitik dan audit trail forensik aktivitas",
        "is_system_protected": true,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0003",
        "kode_role": "ADMIN",
        "nama_role": "Admin Perangkat Daerah",
        "deskripsi": "Pengelolaan user JSS, pemetaan role OPD, dan pengaturan aplikasi",
        "is_system_protected": true,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0004",
        "kode_role": "OPERATOR",
        "nama_role": "Operator Survei Kepegawaian",
        "deskripsi": "Operasional transaksi harian, sinkronisasi SIMPEG, dan penyusunan roster rater",
        "is_system_protected": true,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0005",
        "kode_role": "PENILAI_ASN",
        "nama_role": "Responden Penilai ASN",
        "deskripsi": "Pegawai ASN yang ditugaskan mengisi kuesioner evaluasi 360 secara anonim",
        "is_system_protected": false,
        "created_at": "2026-01-01 08:00:00+07"
      }
    ]
  },
  {
    "tableName": "ref_kategori_hubungan",
    "category": "ref_",
    "categoryLabel": "Reference",
    "displayName": "ref_kategori_hubungan (Referensi Sistem)",
    "description": "Tabel referensi 3 tier hubungan penilai multirater 360° (murni Atasan, Sejawat, Bawahan).",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik kategori hubungan."
      },
      {
        "name": "kode_tingkat",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Kode tingkat (`ATASAN`, `SEJAWAT`, `BAWAHAN`)."
      },
      {
        "name": "label_tingkat",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Label antarmuka kategori relasi."
      },
      {
        "name": "urutan_tampilan",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Urutan urutan baku tampilan rater (1=Atasan, 2=Sejawat, 3=Bawahan)."
      },
      {
        "name": "deskripsi",
        "type": "TEXT",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Uraian penjelasan hak dan perspektif penilaian."
      }
    ],
    "ddl": "CREATE TABLE ref_kategori_hubungan (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    kode_tingkat VARCHAR(20) NOT NULL,\r\n    label_tingkat VARCHAR(50) NOT NULL,\r\n    urutan_tampilan INTEGER NOT NULL DEFAULT 1,\r\n    deskripsi TEXT,\r\n    CONSTRAINT uq_ref_kategori_hubungan_kode UNIQUE (kode_tingkat)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0011",
        "kode_tingkat": "ATASAN",
        "label_tingkat": "Atasan Langsung",
        "urutan_tampilan": 1,
        "deskripsi": "Penilaian perilaku dari atasan langsung struktural atau PLT atasan sasaran evaluasi"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0012",
        "kode_tingkat": "SEJAWAT",
        "label_tingkat": "Rekan Sejawat (Peer)",
        "urutan_tampilan": 2,
        "deskripsi": "Penilaian perilaku dari rekan sejawat setara eselon/level di lingkungan unit kerja"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0013",
        "kode_tingkat": "BAWAHAN",
        "label_tingkat": "Bawahan Langsung",
        "urutan_tampilan": 3,
        "deskripsi": "Penilaian perilaku dari bawahan langsung yang berada dalam rentang kendali sasaran"
      }
    ]
  },
  {
    "tableName": "ref_nilai_dasar_berakhlak",
    "category": "ref_",
    "categoryLabel": "Reference",
    "displayName": "ref_nilai_dasar_berakhlak (Referensi Sistem)",
    "description": "Tabel referensi 7 Nilai Dasar BerAKHLAK (Core Values ASN Pemkot Yogyakarta).",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik nilai dasar BerAKHLAK."
      },
      {
        "name": "kode_nilai",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Kode unik nilai dasar (`BERORIENTASI_PELAYANAN`, `AKUNTABEL`, `KOMPETEN`, `HARMONIS`, `LOYAL`, `ADAPTIF`, `KOLABORATIF`)."
      },
      {
        "name": "nama_nilai",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama nilai BerAKHLAK."
      },
      {
        "name": "urutan_tampilan",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Urutan tampilan baku (1 s.d 7)."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu pencatatan referensi."
      }
    ],
    "ddl": "CREATE TABLE ref_nilai_dasar_berakhlak (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    kode_nilai VARCHAR(50) NOT NULL,\r\n    nama_nilai VARCHAR(100) NOT NULL,\r\n    urutan_tampilan INTEGER NOT NULL DEFAULT 1,\r\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    CONSTRAINT uq_ref_nilai_dasar_berakhlak_kode UNIQUE (kode_nilai)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0021",
        "kode_nilai": "BERORIENTASI_PELAYANAN",
        "nama_nilai": "Berorientasi Pelayanan",
        "urutan_tampilan": 1,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0022",
        "kode_nilai": "AKUNTABEL",
        "nama_nilai": "Akuntabel",
        "urutan_tampilan": 2,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0023",
        "kode_nilai": "KOMPETEN",
        "nama_nilai": "Kompeten",
        "urutan_tampilan": 3,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0024",
        "kode_nilai": "HARMONIS",
        "nama_nilai": "Harmonis",
        "urutan_tampilan": 4,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0025",
        "kode_nilai": "LOYAL",
        "nama_nilai": "Loyal",
        "urutan_tampilan": 5,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0026",
        "kode_nilai": "ADAPTIF",
        "nama_nilai": "Adaptif",
        "urutan_tampilan": 6,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0027",
        "kode_nilai": "KOLABORATIF",
        "nama_nilai": "Kolaboratif",
        "urutan_tampilan": 7,
        "created_at": "2026-01-01 08:00:00+07"
      }
    ]
  },
  {
    "tableName": "ref_status_periode",
    "category": "ref_",
    "categoryLabel": "Reference",
    "displayName": "ref_status_periode (Referensi Status Siklus)",
    "description": "Tabel referensi master status siklus survei 360 derajat yang memisahkan dan menstandardisasi seluruh siklus hidup evaluasi (Draf Persiapan, Diajukan ke APIP, Perlu Revisi, Diratifikasi, Sedang Berjalan, Pengisian Selesai, Hasil Disahkan) secara terpadu dan ternormalisasi (3NF).",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik master status periode."
      },
      {
        "name": "kode_status",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Kode status siklus numerik berurutan (`01`, `02`, `03`, `04`, `05`, `06`, `07`)."
      },
      {
        "name": "label_status",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Label nama status tampilan resmi antarmuka."
      },
      {
        "name": "urutan_tahap",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "1",
        "description": "Urutan linier alur progres tahapan siklus survei (1 s.d. 7)."
      },
      {
        "name": "badge_variant",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "'default'",
        "description": "Token styling badge ReUI (`warning-light`, `primary-light`, `destructive-light`, `info-light`, `mint`, `secondary`, `gold`)."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu registrasi status pada sistem."
      }
    ],
    "ddl": "CREATE TABLE ref_status_periode (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    kode_status VARCHAR(10) NOT NULL,\r\n    label_status VARCHAR(100) NOT NULL,\r\n    urutan_tahap INTEGER NOT NULL,\r\n    badge_variant VARCHAR(50) NOT NULL DEFAULT 'primary-light',\r\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    CONSTRAINT uq_ref_status_periode_kode UNIQUE (kode_status)\r\n);\r\n\r\nCREATE INDEX idx_ref_status_periode_urutan ON ref_status_periode(urutan_tahap);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0011",
        "kode_status": "01",
        "label_status": "Draf Persiapan",
        "urutan_tahap": 1,
        "badge_variant": "warning-light",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0012",
        "kode_status": "02",
        "label_status": "Diajukan ke APIP",
        "urutan_tahap": 2,
        "badge_variant": "primary-light",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0013",
        "kode_status": "03",
        "label_status": "Perlu Revisi",
        "urutan_tahap": 3,
        "badge_variant": "destructive-light",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0014",
        "kode_status": "04",
        "label_status": "Diratifikasi",
        "urutan_tahap": 4,
        "badge_variant": "info-light",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0015",
        "kode_status": "05",
        "label_status": "Sedang Berjalan",
        "urutan_tahap": 5,
        "badge_variant": "mint",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0016",
        "kode_status": "06",
        "label_status": "Pengisian Selesai",
        "urutan_tahap": 6,
        "badge_variant": "secondary",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0017",
        "kode_status": "07",
        "label_status": "Hasil Disahkan",
        "urutan_tahap": 7,
        "badge_variant": "gold",
        "created_at": "2026-01-01 08:00:00+07"
      }
    ]
  },
  {
    "tableName": "ms_pengguna",
    "category": "ms_",
    "categoryLabel": "Master Data",
    "displayName": "ms_pengguna (Master Data JSS)",
    "description": "Tabel akun pengguna terpusat yang terintegrasi dengan SSO JSS Keycloak.",
    "columns": [
      {
        "name": "id_jss",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Identitas akun SSO JSS Pemkot Yogyakarta."
      },
      {
        "name": "nip",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nomor Induk Pegawai 18 digit."
      },
      {
        "name": "nama_lengkap",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama lengkap pengguna beserta gelar."
      },
      {
        "name": "nama_opd",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama Organisasi Perangkat Daerah induk."
      },
      {
        "name": "nama_jabatan",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama jabatan kedinasan."
      },
      {
        "name": "tingkat_eselon",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Jenjang eselon pejabat."
      },
      {
        "name": "is_active",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": "true",
        "description": "Status aktif akun di aplikasi."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu registrasi awal akun."
      },
      {
        "name": "updated_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu pemutakhiran data akun."
      }
    ],
    "ddl": "CREATE TABLE ms_pengguna (\r\n    id_jss VARCHAR(50) PRIMARY KEY,\r\n    nip VARCHAR(18) NOT NULL,\r\n    nama_lengkap VARCHAR(255) NOT NULL,\r\n    nama_opd VARCHAR(255) NOT NULL,\r\n    nama_jabatan VARCHAR(255) NOT NULL,\r\n    tingkat_eselon VARCHAR(50) NOT NULL,\r\n    is_active BOOLEAN NOT NULL DEFAULT TRUE,\r\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    CONSTRAINT uq_ms_pengguna_nip UNIQUE (nip)\r\n);",
    "rows": [
      {
        "id_jss": "JSS01-001",
        "nip": "198503152010011001",
        "nama_lengkap": "Budi Wicaksono, S.Kom., M.Eng.",
        "nama_opd": "Dinas Komunikasi Informatika dan Persandian",
        "nama_jabatan": "Pranata Komputer Ahli Madya (Superadmin)",
        "tingkat_eselon": "NON_ESELON",
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id_jss": "JSS01-002",
        "nip": "197906202005012002",
        "nama_lengkap": "Dra. Siti Rahmawati, M.Si.",
        "nama_opd": "Inspektorat Kota Yogyakarta",
        "nama_jabatan": "Auditor Ahli Madya (Pengawas APIP)",
        "tingkat_eselon": "NON_ESELON",
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id_jss": "JSS01-003",
        "nip": "198211042008011003",
        "nama_lengkap": "Agus Prasetyo, S.IP.",
        "nama_opd": "Badan Kepegawaian dan Pengembangan SDM",
        "nama_jabatan": "Analis Kebijakan Ahli Muda (Admin)",
        "tingkat_eselon": "NON_ESELON",
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id_jss": "JSS01-004",
        "nip": "199008122014022004",
        "nama_lengkap": "Dewi Anggraini, S.Tr.IP.",
        "nama_opd": "Dinas Kesehatan Kota Yogyakarta",
        "nama_jabatan": "Pengelola SIMPEG / Operator OPD",
        "tingkat_eselon": "NON_ESELON",
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id_jss": "JSS-A0003",
        "nip": "198109042006041006",
        "nama_lengkap": "AAN SUPROBO, S.Kom.",
        "nama_opd": "DINAS KOMUNIKASI INFORMATIKA DAN PERSANDIAN",
        "nama_jabatan": "KEPALA BIDANG SISTEM INFORMASI DAN STATISTIK DINAS KOMUNIKASI INFORMATIKA DAN PERSANDIAN",
        "tingkat_eselon": "III B",
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id_jss": "JSS02-001",
        "nip": "197003121995031001",
        "nama_lengkap": "Hisyam Pratama, S.H., M.Hum.",
        "nama_opd": "Sekretariat Daerah Kota Yogyakarta",
        "nama_jabatan": "Asisten Sekda Bidang Pemerintahan & Kesra",
        "tingkat_eselon": "II.a",
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id_jss": "JSS02-002",
        "nip": "197204151998031005",
        "nama_lengkap": "Ir. H. Burhan Tri Harjono, M.T.",
        "nama_opd": "Dinas PUPKP Kota Yogyakarta",
        "nama_jabatan": "Kepala Dinas PUPKP",
        "tingkat_eselon": "II.b",
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id_jss": "JSS02-003",
        "nip": "197609282002121006",
        "nama_lengkap": "Drs. Reiza Hendro Wibowo, M.Si.",
        "nama_opd": "Dinas PUPKP Kota Yogyakarta",
        "nama_jabatan": "Sekretaris Dinas PUPKP",
        "tingkat_eselon": "III.a",
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id_jss": "JSS02-004",
        "nip": "198005172006041007",
        "nama_lengkap": "Budi Arif Nugroho, S.T., M.Eng.",
        "nama_opd": "Dinas PUPKP Kota Yogyakarta",
        "nama_jabatan": "Kepala Bidang Bina Marga",
        "tingkat_eselon": "III.b",
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id_jss": "JSS02-005",
        "nip": "198402232009032008",
        "nama_lengkap": "Bima Agus Wicaksono, S.STP., M.P.A.",
        "nama_opd": "Dinas PUPKP Kota Yogyakarta",
        "nama_jabatan": "Kasubag Umum & Kepegawaian",
        "tingkat_eselon": "IV.a",
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id_jss": "JSS02-006",
        "nip": "198811052011011009",
        "nama_lengkap": "Bagas Sulistyawan, S.Kom.",
        "nama_opd": "Dinas Komunikasi Informatika dan Persandian",
        "nama_jabatan": "Pranata Komputer (KTK)",
        "tingkat_eselon": "NON_ESELON",
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id_jss": "JSS02-007",
        "nip": "199201102016021009",
        "nama_lengkap": "Fajar Ramadhan, S.T.",
        "nama_opd": "Dinas PUPKP Kota Yogyakarta",
        "nama_jabatan": "Pengelola Teknis Jalan & Jembatan (JF Muda)",
        "tingkat_eselon": "NON_ESELON",
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id_jss": "JSS02-008",
        "nip": "199407052019032010",
        "nama_lengkap": "Larasati Putri, A.Md.",
        "nama_opd": "Dinas PUPKP Kota Yogyakarta",
        "nama_jabatan": "Pengadministrasi Teknis Pengairan (Staf)",
        "tingkat_eselon": "NON_ESELON",
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      }
    ]
  },
  {
    "tableName": "ms_profil_pegawai",
    "category": "ms_",
    "categoryLabel": "Master Data",
    "displayName": "ms_profil_pegawai (Master Data JSS)",
    "description": "Tabel data induk identitas aparatur sipil negara hasil sinkronisasi API SIMPEG global Pemkot Yogyakarta. Tabel ini berprinsip 3NF murni dan hanya menyimpan data permanen/invarian yang tidak atau sangat jarang berubah seumur hidup atau sepanjang karier ASN untuk mencegah redundansi antar-periode survei.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik profil pegawai."
      },
      {
        "name": "pegawai_simpeg_id",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "ID unik pegawai dari API SIMPEG Pemkot Yogyakarta."
      },
      {
        "name": "nip",
        "type": "VARCHAR(18)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Nomor Induk Pegawai 18 digit resmi BKN (kunci bisnis unik untuk integritas dan operasi UPSERT)."
      },
      {
        "name": "jenkel_id",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "ID referensi jenis kelamin SIMPEG (1: Laki-laki, 2: Perempuan)."
      },
      {
        "name": "jekel_nama",
        "type": "VARCHAR(20)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama sebutan jenis kelamin (Laki-laki / Perempuan)."
      },
      {
        "name": "nik",
        "type": "VARCHAR(16)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Nomor Induk Kependudukan KTP 16 digit."
      },
      {
        "name": "tanggal_lahir",
        "type": "DATE",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Tanggal lahir resmi ASN."
      },
      {
        "name": "tempat_lahir",
        "type": "VARCHAR(100)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Kota atau kabupaten tempat lahir ASN."
      },
      {
        "name": "id_jss",
        "type": "VARCHAR(50)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "ID akun Jogja Smart Service (JSS) yang berelasi ke ms_pengguna.id_jss."
      },
      {
        "name": "address",
        "type": "TEXT",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Alamat domisili tempat tinggal pegawai."
      },
      {
        "name": "email",
        "type": "VARCHAR(100)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Alamat surat elektronik resmi kedinasan pegawai Pemkot Yogyakarta."
      },
      {
        "name": "phone",
        "type": "VARCHAR(30)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nomor kontak telepon seluler / WhatsApp aktif."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu pencatatan data pertama kali di database SPI."
      },
      {
        "name": "updated_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu pemutakhiran data profil terakhir."
      }
    ],
    "ddl": "CREATE TABLE ms_profil_pegawai (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    pegawai_simpeg_id INTEGER NOT NULL,\n    nip VARCHAR(18) NOT NULL,\n    jenkel_id INTEGER,\n    jekel_nama VARCHAR(20),\n    nik VARCHAR(16) NOT NULL,\n    tanggal_lahir DATE NOT NULL,\n    tempat_lahir VARCHAR(100),\n    id_jss VARCHAR(50) REFERENCES ms_pengguna(id_jss) ON DELETE SET NULL,\n    address TEXT,\n    email VARCHAR(100),\n    phone VARCHAR(30),\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n    CONSTRAINT uq_ms_profil_pegawai_simpeg_id UNIQUE (pegawai_simpeg_id),\n    CONSTRAINT uq_ms_profil_pegawai_nip UNIQUE (nip),\n    CONSTRAINT uq_ms_profil_pegawai_nik UNIQUE (nik)\n);\n\nCREATE INDEX idx_ms_profil_pegawai_nip ON ms_profil_pegawai(nip);\nCREATE INDEX idx_ms_profil_pegawai_simpeg_id ON ms_profil_pegawai(pegawai_simpeg_id);\nCREATE INDEX idx_ms_profil_pegawai_nik ON ms_profil_pegawai(nik);\nCREATE INDEX idx_ms_profil_pegawai_jss ON ms_profil_pegawai(id_jss);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0040",
        "pegawai_simpeg_id": 14906,
        "nip": "198109042006041006",
        "jenkel_id": 1,
        "jekel_nama": "Laki-laki",
        "nik": "1805020409810003",
        "tanggal_lahir": "1981-09-04",
        "tempat_lahir": "LAMPUNG SELATAN",
        "id_jss": "JSS-A0003",
        "address": "JL. PANTI WREDHA PONGGALAN",
        "email": "aansuprobo@jogjakota.go.id",
        "phone": "085769694848",
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-16 02:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0041",
        "pegawai_simpeg_id": 11201,
        "nip": "197003121995031001",
        "jenkel_id": 1,
        "jekel_nama": "Laki-laki",
        "nik": "3471011203700001",
        "tanggal_lahir": "1970-03-12",
        "tempat_lahir": "YOGYAKARTA",
        "id_jss": "JSS02-001",
        "address": "JL. KENARI NO. 56 YOGYAKARTA",
        "email": "hisyam@jogjakota.go.id",
        "phone": "081227001001",
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-16 02:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0042",
        "pegawai_simpeg_id": 11202,
        "nip": "197204151998031005",
        "jenkel_id": 1,
        "jekel_nama": "Laki-laki",
        "nik": "3471021504720002",
        "tanggal_lahir": "1972-04-15",
        "tempat_lahir": "SLEMAN",
        "id_jss": "JSS02-002",
        "address": "JL. MAGELANG KM 4.5 YOGYAKARTA",
        "email": "burhan@jogjakota.go.id",
        "phone": "081227001002",
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-16 02:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0043",
        "pegawai_simpeg_id": 12301,
        "nip": "197609282002121006",
        "jenkel_id": 1,
        "jekel_nama": "Laki-laki",
        "nik": "3471032809760003",
        "tanggal_lahir": "1976-09-28",
        "tempat_lahir": "BANTUL",
        "id_jss": "JSS02-003",
        "address": "JL. KAPTEN TENDEAN NO. 12 YOGYAKARTA",
        "email": "reiza@jogjakota.go.id",
        "phone": "081227001003",
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-16 02:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0044",
        "pegawai_simpeg_id": 13401,
        "nip": "198005172006041007",
        "jenkel_id": 1,
        "jekel_nama": "Laki-laki",
        "nik": "3471041705800004",
        "tanggal_lahir": "1980-05-17",
        "tempat_lahir": "KULON PROGO",
        "id_jss": "JSS02-004",
        "address": "JL. KUSUMANEGARA NO. 88 YOGYAKARTA",
        "email": "budi@jogjakota.go.id",
        "phone": "081227001004",
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-16 02:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0045",
        "pegawai_simpeg_id": 14501,
        "nip": "198402232009032008",
        "jenkel_id": 1,
        "jekel_nama": "Laki-laki",
        "nik": "3471052302840005",
        "tanggal_lahir": "1984-02-23",
        "tempat_lahir": "YOGYAKARTA",
        "id_jss": "JSS02-005",
        "address": "JL. SURYOPRANOTO NO. 25 YOGYAKARTA",
        "email": "bima@jogjakota.go.id",
        "phone": "081227001005",
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-16 02:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0046",
        "pegawai_simpeg_id": 15601,
        "nip": "198811052011011009",
        "jenkel_id": 1,
        "jekel_nama": "Laki-laki",
        "nik": "3471060511880006",
        "tanggal_lahir": "1988-11-05",
        "tempat_lahir": "YOGYAKARTA",
        "id_jss": "JSS02-006",
        "address": "JL. GLAGOHTSARI NO. 14 YOGYAKARTA",
        "email": "bagas@jogjakota.go.id",
        "phone": "081227001006",
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-16 02:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0048",
        "pegawai_simpeg_id": 16701,
        "nip": "199407052019032010",
        "jenkel_id": 2,
        "jekel_nama": "Perempuan",
        "nik": "3471084507940008",
        "tanggal_lahir": "1994-07-05",
        "tempat_lahir": "SEMARANG",
        "id_jss": "JSS02-008",
        "address": "JL. GEDONGKUNING NO. 10 YOGYAKARTA",
        "email": "larasati@jogjakota.go.id",
        "phone": "081227001008",
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-16 02:00:00+07"
      }
    ]
  },
  {
    "tableName": "ms_ambang_batas_evaluasi",
    "category": "ms_",
    "categoryLabel": "Master Data",
    "displayName": "ms_ambang_batas_evaluasi (Master Batas Ambang)",
    "description": "Tabel data induk standar acuan batas ambang evaluasi 360° (Batas Ambang APIP & Batas Ambang GAP) yang reusable lintas periode survei.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik master ambang batas."
      },
      {
        "name": "nama",
        "type": "VARCHAR(150)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Nama label preset batas ambang evaluasi."
      },
      {
        "name": "ambang_apip",
        "type": "NUMERIC(4,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "3.20",
        "description": "Batas Ambang APIP capaian instrumen (Skala 0.00 – 4.00)."
      },
      {
        "name": "ambang_gap",
        "type": "NUMERIC(4,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "0.50",
        "description": "Batas Ambang GAP deviasi multi-rater (Skala 0.00 – 2.00)."
      },
      {
        "name": "is_default",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "false",
        "description": "Penanda preset acuan standar utama sistem."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu pembuatan data."
      },
      {
        "name": "updated_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu pembaruan data terakhir."
      }
    ],
    "ddl": "CREATE TABLE ms_ambang_batas_evaluasi (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    nama VARCHAR(150) NOT NULL,\n    ambang_apip NUMERIC(4,2) NOT NULL DEFAULT 3.20,\n    ambang_gap NUMERIC(4,2) NOT NULL DEFAULT 0.50,\n    is_default BOOLEAN NOT NULL DEFAULT FALSE,\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()\n);",
    "rows": [
      {
        "id": "th-standar-nilai-2026",
        "nama": "Standar Integritas Standar Nilai 2026",
        "ambang_apip": 3.20,
        "ambang_gap": 0.50,
        "is_default": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "th-reg-2026",
        "nama": "Reguler Pemkot Yogyakarta",
        "ambang_apip": 3.00,
        "ambang_gap": 0.60,
        "is_default": false,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "th-e2-promo",
        "nama": "Seleksi Terbuka JPTP Eselon II",
        "ambang_apip": 3.40,
        "ambang_gap": 0.40,
        "is_default": false,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "th-riksus-apip",
        "nama": "Pemeriksaan Khusus (Riksus) APIP",
        "ambang_apip": 3.50,
        "ambang_gap": 0.35,
        "is_default": false,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      }
    ]
  },
  {
    "tableName": "sys_menu",
    "category": "sys_",
    "categoryLabel": "System & RBAC",
    "displayName": "sys_menu (Sistem & Akses)",
    "description": "Tabel hirarki navigasi menu dan sub-menu aplikasi.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik menu."
      },
      {
        "name": "id_induk_menu",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Referensi mandiri menu induk (self-referencing)."
      },
      {
        "name": "judul_menu",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Label teks menu navigasi."
      },
      {
        "name": "rute_halaman",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Alamat URI halaman antarmuka."
      },
      {
        "name": "nama_ikon",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama ikon visual Lucide."
      },
      {
        "name": "grup_menu",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Pengelompokan grup bilah menu samping."
      },
      {
        "name": "urutan_menu",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Posisi pengurutan menu (drag-to-reorder)."
      },
      {
        "name": "badge_label",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Label penanda status/notifikasi visual (misal: `NEW`, `BETA`, jumlah tugas)."
      },
      {
        "name": "badge_variant",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Varian gaya badge (`default`, `success`, `warning`, `destructive`)."
      },
      {
        "name": "is_active",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": "true",
        "description": "Status aktif menu."
      }
    ],
    "ddl": "CREATE TABLE sys_menu (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_induk_menu UUID REFERENCES sys_menu(id) ON DELETE CASCADE,\r\n    judul_menu VARCHAR(100) NOT NULL,\r\n    rute_halaman VARCHAR(150) NOT NULL,\r\n    nama_ikon VARCHAR(50) NOT NULL,\r\n    grup_menu VARCHAR(50) NOT NULL,\r\n    urutan_menu INTEGER NOT NULL,\r\n    badge_label VARCHAR(50),\r\n    badge_variant VARCHAR(20) DEFAULT 'default',\r\n    is_active BOOLEAN NOT NULL DEFAULT TRUE\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0051",
        "id_induk_menu": null,
        "judul_menu": "Dashboard Eksekutif",
        "rute_halaman": "/dashboard",
        "nama_ikon": "LayoutDashboard",
        "grup_menu": "UTAMA",
        "urutan_menu": 1,
        "badge_label": "Live",
        "badge_variant": "emerald",
        "is_active": true
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0052",
        "id_induk_menu": null,
        "judul_menu": "Siklus Survei 360",
        "rute_halaman": "/survei/periode",
        "nama_ikon": "CalendarRange",
        "grup_menu": "TRANSAKSI",
        "urutan_menu": 2,
        "badge_label": "Aktif",
        "badge_variant": "blue",
        "is_active": true
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0053",
        "id_induk_menu": null,
        "judul_menu": "Penugasan Rater",
        "rute_halaman": "/survei/penugasan",
        "nama_ikon": "Users",
        "grup_menu": "TRANSAKSI",
        "urutan_menu": 3,
        "badge_label": null,
        "badge_variant": null,
        "is_active": true
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0054",
        "id_induk_menu": null,
        "judul_menu": "Kuesioner Evaluasi",
        "rute_halaman": "/survei/kuesioner",
        "nama_ikon": "ClipboardCheck",
        "grup_menu": "TRANSAKSI",
        "urutan_menu": 4,
        "badge_label": "3 Rater",
        "badge_variant": "purple",
        "is_active": true
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0055",
        "id_induk_menu": null,
        "judul_menu": "Hasil & Kuadran APIP",
        "rute_halaman": "/survei/hasil",
        "nama_ikon": "BarChart3",
        "grup_menu": "PELAPORAN",
        "urutan_menu": 5,
        "badge_label": null,
        "badge_variant": null,
        "is_active": true
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0056",
        "id_induk_menu": null,
        "judul_menu": "Bank Soal BerAKHLAK",
        "rute_halaman": "/pengaturan/bank-soal",
        "nama_ikon": "BookOpen",
        "grup_menu": "PENGATURAN",
        "urutan_menu": 6,
        "badge_label": null,
        "badge_variant": null,
        "is_active": true
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0057",
        "id_induk_menu": null,
        "judul_menu": "Matriks Jabatan",
        "rute_halaman": "/pengaturan/matriks",
        "nama_ikon": "Grid",
        "grup_menu": "PENGATURAN",
        "urutan_menu": 7,
        "badge_label": null,
        "badge_variant": null,
        "is_active": true
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0058",
        "id_induk_menu": null,
        "judul_menu": "Log Aktivitas Audit",
        "rute_halaman": "/audit/log",
        "nama_ikon": "ShieldAlert",
        "grup_menu": "AUDIT",
        "urutan_menu": 8,
        "badge_label": "APIP",
        "badge_variant": "rose",
        "is_active": true
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0059",
        "id_induk_menu": null,
        "judul_menu": "ERD Canvas & Data",
        "rute_halaman": "/erd/data",
        "nama_ikon": "Database",
        "grup_menu": "SISTEM",
        "urutan_menu": 9,
        "badge_label": "29 Tab",
        "badge_variant": "amber",
        "is_active": true
      }
    ]
  },
  {
    "tableName": "sys_izin_role",
    "category": "sys_",
    "categoryLabel": "System & RBAC",
    "displayName": "sys_izin_role (Sistem & Akses)",
    "description": "Tabel matriks kontrol hak akses granular 4-aksi (`can_view`, `can_create`, `can_update`, `can_delete`).",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik izin."
      },
      {
        "name": "id_role",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke tabel `ref_role.id`."
      },
      {
        "name": "id_menu",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke tabel `sys_menu.id`."
      },
      {
        "name": "can_view",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Izin melihat halaman/data."
      },
      {
        "name": "can_create",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Izin menambah data baru."
      },
      {
        "name": "can_update",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Izin memperbarui data."
      },
      {
        "name": "can_delete",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Izin menghapus data."
      }
    ],
    "ddl": "CREATE TABLE sys_izin_role (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_role UUID NOT NULL REFERENCES ref_role(id) ON DELETE CASCADE,\r\n    id_menu UUID NOT NULL REFERENCES sys_menu(id) ON DELETE CASCADE,\r\n    can_view BOOLEAN NOT NULL DEFAULT FALSE,\r\n    can_create BOOLEAN NOT NULL DEFAULT FALSE,\r\n    can_update BOOLEAN NOT NULL DEFAULT FALSE,\r\n    can_delete BOOLEAN NOT NULL DEFAULT FALSE,\r\n    CONSTRAINT uq_sys_izin_role UNIQUE (id_role, id_menu)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0061",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0001",
        "id_menu": "0192e4a8-6f14-7291-8b20-1a2f4c6e0051",
        "can_view": true,
        "can_create": true,
        "can_update": true,
        "can_delete": true
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0062",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0001",
        "id_menu": "0192e4a8-6f14-7291-8b20-1a2f4c6e0058",
        "can_view": true,
        "can_create": true,
        "can_update": true,
        "can_delete": true
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0063",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0002",
        "id_menu": "0192e4a8-6f14-7291-8b20-1a2f4c6e0051",
        "can_view": true,
        "can_create": false,
        "can_update": false,
        "can_delete": false
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0064",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0002",
        "id_menu": "0192e4a8-6f14-7291-8b20-1a2f4c6e0058",
        "can_view": true,
        "can_create": false,
        "can_update": false,
        "can_delete": false
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0065",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0004",
        "id_menu": "0192e4a8-6f14-7291-8b20-1a2f4c6e0052",
        "can_view": true,
        "can_create": true,
        "can_update": true,
        "can_delete": false
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0066",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0005",
        "id_menu": "0192e4a8-6f14-7291-8b20-1a2f4c6e0054",
        "can_view": true,
        "can_create": true,
        "can_update": false,
        "can_delete": false
      }
    ]
  },
  {
    "tableName": "sys_role_pengguna",
    "category": "sys_",
    "categoryLabel": "System & RBAC",
    "displayName": "sys_role_pengguna (Sistem & Akses)",
    "description": "Tabel relasi penugasan role sistem kepada pengguna SSO JSS.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik relasi role pengguna."
      },
      {
        "name": "id_jss_pengguna",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke `ms_pengguna.id_jss`."
      },
      {
        "name": "id_role",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke `ref_role.id`."
      },
      {
        "name": "assigned_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu penetapan role."
      }
    ],
    "ddl": "CREATE TABLE sys_role_pengguna (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_jss_pengguna VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE CASCADE,\r\n    id_role UUID NOT NULL REFERENCES ref_role(id) ON DELETE RESTRICT,\r\n    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    CONSTRAINT uq_sys_role_pengguna UNIQUE (id_jss_pengguna, id_role)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0071",
        "id_jss_pengguna": "JSS01-001",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0001",
        "assigned_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0072",
        "id_jss_pengguna": "JSS01-002",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0002",
        "assigned_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0073",
        "id_jss_pengguna": "JSS01-003",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0003",
        "assigned_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0074",
        "id_jss_pengguna": "JSS01-004",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0004",
        "assigned_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0075",
        "id_jss_pengguna": "JSS02-001",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0005",
        "assigned_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0076",
        "id_jss_pengguna": "JSS02-002",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0005",
        "assigned_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0077",
        "id_jss_pengguna": "JSS02-003",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0005",
        "assigned_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0078",
        "id_jss_pengguna": "JSS02-004",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0005",
        "assigned_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0079",
        "id_jss_pengguna": "JSS02-005",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0005",
        "assigned_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e007a",
        "id_jss_pengguna": "JSS02-006",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0005",
        "assigned_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e007b",
        "id_jss_pengguna": "JSS02-007",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0005",
        "assigned_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e007c",
        "id_jss_pengguna": "JSS02-008",
        "id_role": "0192e4a8-6f14-7291-8b20-1a2f4c6e0005",
        "assigned_at": "2026-01-01 08:00:00+07"
      }
    ]
  },
  {
    "tableName": "cfg_dimensi",
    "category": "cfg_",
    "categoryLabel": "Configuration",
    "displayName": "cfg_dimensi (Konfigurasi Survei)",
    "description": "Tabel master parameter evaluasi kinerja dan integritas (Core Values BerAKHLAK) yang bersifat **terpusat dan reusable lintas periode survei**.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik master dimensi parameter."
      },
      {
        "name": "id_nilai_dasar_berakhlak",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke nilai dasar ASN `ref_nilai_dasar_berakhlak.id`."
      },
      {
        "name": "kode_dimensi",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Kode unik dimensi global (misal: `INT`, `LDR`, `KOM`, `AKN`, `PEL`, `HAR`, `LOY`, `ADP`, `KOL`)."
      },
      {
        "name": "nama_dimensi",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama lengkap dimensi evaluasi (misal: `Integritas & Anti-Korupsi`, `Efektivitas Kepemimpinan`)."
      },
      {
        "name": "deskripsi",
        "type": "TEXT",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Uraian penjelasan cakupan dimensi evaluasi."
      },
      {
        "name": "urutan_tampilan",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Urutan urutan baku tampilan master dimensi."
      },
      {
        "name": "is_active",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": "true",
        "description": "Status keaktifan dimensi di master bank soal."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu perumusan dimensi awal."
      },
      {
        "name": "updated_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu pembaruan dimensi."
      }
    ],
    "ddl": "CREATE TABLE cfg_dimensi (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_nilai_dasar_berakhlak UUID NOT NULL REFERENCES ref_nilai_dasar_berakhlak(id) ON DELETE RESTRICT,\r\n    kode_dimensi VARCHAR(50) NOT NULL,\r\n    nama_dimensi VARCHAR(150) NOT NULL,\r\n    deskripsi TEXT,\r\n    urutan_tampilan INTEGER NOT NULL DEFAULT 1,\r\n    is_active BOOLEAN NOT NULL DEFAULT TRUE,\r\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    CONSTRAINT uq_cfg_dimensi_kode UNIQUE (kode_dimensi)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0031",
        "id_nilai_dasar_berakhlak": "0192e4a8-6f14-7291-8b20-1a2f4c6e0021",
        "kode_dimensi": "DIM_PELAYANAN",
        "nama_dimensi": "Komitmen Kualitas Pelayanan Publik",
        "deskripsi": "Kemampuan memahami kebutuhan masyarakat dan rekan kerja serta memberikan solusi prima solutif",
        "urutan_tampilan": 1,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0032",
        "id_nilai_dasar_berakhlak": "0192e4a8-6f14-7291-8b20-1a2f4c6e0022",
        "kode_dimensi": "DIM_AKUNTABILITAS",
        "nama_dimensi": "Integritas & Tanggung Jawab Amanah",
        "deskripsi": "Melaksanakan tugas dengan jujur, disiplin, berintegritas tinggi, dan tidak menyalahgunakan kewenangan",
        "urutan_tampilan": 2,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0033",
        "id_nilai_dasar_berakhlak": "0192e4a8-6f14-7291-8b20-1a2f4c6e0023",
        "kode_dimensi": "DIM_KOMPETENSI",
        "nama_dimensi": "Kapasitas & Pembelajaran Berkelanjutan",
        "deskripsi": "Meningkatkan kompetensi diri untuk menjawab tantangan dan membantu orang lain belajar",
        "urutan_tampilan": 3,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0034",
        "id_nilai_dasar_berakhlak": "0192e4a8-6f14-7291-8b20-1a2f4c6e0024",
        "kode_dimensi": "DIM_HARMONIS",
        "nama_dimensi": "Kepedulian & Menghargai Perbedaan",
        "deskripsi": "Membangun lingkungan kerja yang kondusif, inklusif, dan menghargai keberagaman",
        "urutan_tampilan": 4,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0035",
        "id_nilai_dasar_berakhlak": "0192e4a8-6f14-7291-8b20-1a2f4c6e0025",
        "kode_dimensi": "DIM_LOYALITAS",
        "nama_dimensi": "Dedikasi & Menjaga Nama Baik Bangsa",
        "deskripsi": "Memegang teguh ideologi Pancasila, UUD 1945, NKRI, dan menjaga rahasia jabatan",
        "urutan_tampilan": 5,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0036",
        "id_nilai_dasar_berakhlak": "0192e4a8-6f14-7291-8b20-1a2f4c6e0026",
        "kode_dimensi": "DIM_ADAPTIF",
        "nama_dimensi": "Inovasi & Antusias Menghadapi Perubahan",
        "deskripsi": "Cepat menyesuaikan diri menghadapi perubahan zaman dan terus berinovasi",
        "urutan_tampilan": 6,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0037",
        "id_nilai_dasar_berakhlak": "0192e4a8-6f14-7291-8b20-1a2f4c6e0027",
        "kode_dimensi": "DIM_KOLABORATIF",
        "nama_dimensi": "Sinergi Kemitraan Antar Instansi",
        "deskripsi": "Memberi kesempatan kepada berbagai pihak untuk berkontribusi demi nilai tambah",
        "urutan_tampilan": 7,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      }
    ]
  },
  {
    "tableName": "trx_pertanyaan",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_pertanyaan (Transaksi Survei 360)",
    "description": "Tabel butir soal indikator perilaku teramati (observable behavior) yang dibuat khusus dan terikat pada periode survei tertentu (/instrumen/builder?period_id=x), mendukung ragam tipe jawaban dan skala, terhubung dengan tabel opsi skala Likert adaptif trx_opsi_jawaban_pertanyaan, serta dinormalisasi target rater ke pivot trx_target_hubungan_pertanyaan.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik butir pertanyaan."
      },
      {
        "name": "id_periode",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": false,
        "defaultValue": null,
        "description": "Rujukan ke siklus survei pemilik butir soal trx_periode_survei.id (ON DELETE CASCADE)."
      },
      {
        "name": "id_dimensi",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": false,
        "defaultValue": null,
        "description": "Rujukan ke dimensi evaluasi cfg_dimensi.id (ON DELETE RESTRICT)."
      },
      {
        "name": "kode_pertanyaan",
        "type": "VARCHAR(50)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Kode unik butir instrumen dalam periode (misal: SOAL_BER_01, SOAL_AKU_01)."
      },
      {
        "name": "teks_indikator",
        "type": "TEXT",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Kalimat rumusan indikator perilaku kerja teramati spesifik."
      },
      {
        "name": "jenis_jawaban",
        "type": "VARCHAR(30)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "'likert'",
        "description": "Jenis format respon jawaban kuesioner (likert, rating, pilihan_ganda)."
      },
      {
        "name": "jumlah_skala",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "4",
        "description": "Jumlah tingkatan opsi respon skala (default 4 tingkat)."
      },
      {
        "name": "is_mandatory",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "true",
        "description": "Sifat butir pertanyaan (TRUE = Wajib diisi tanpa boleh dilewati; FALSE = Opsional)."
      },
      {
        "name": "urutan_tampilan",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "1",
        "description": "Posisi nomor urut butir dalam instrumen kuesioner periode."
      },
      {
        "name": "is_active",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "true",
        "description": "Status keaktifan butir pertanyaan dalam instrumen periode."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu pembuatan butir soal."
      },
      {
        "name": "updated_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu pembaruan butir soal."
      }
    ],
    "ddl": "CREATE TABLE trx_pertanyaan (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,\r\n    id_dimensi UUID NOT NULL REFERENCES cfg_dimensi(id) ON DELETE RESTRICT,\r\n    kode_pertanyaan VARCHAR(50) NOT NULL,\r\n    teks_indikator TEXT NOT NULL,\r\n    jenis_jawaban VARCHAR(30) NOT NULL DEFAULT 'likert',\r\n    jumlah_skala INTEGER NOT NULL DEFAULT 4,\r\n    is_mandatory BOOLEAN NOT NULL DEFAULT TRUE,\r\n    urutan_tampilan INTEGER NOT NULL DEFAULT 1,\r\n    is_active BOOLEAN NOT NULL DEFAULT TRUE,\r\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    CONSTRAINT uq_trx_pertanyaan_periode_kode UNIQUE (id_periode, kode_pertanyaan)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0081",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0031",
        "kode_pertanyaan": "SOAL_BER_01",
        "teks_indikator": "Pejabat secara proaktif mengidentifikasi dan merespon keluhan pemangku kepentingan secara cepat dan tuntas.",
        "jenis_jawaban": "likert",
        "jumlah_skala": 4,
        "is_mandatory": true,
        "urutan_tampilan": 1,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0082",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0032",
        "kode_pertanyaan": "SOAL_AKU_01",
        "teks_indikator": "Pejabat bertanggung jawab penuh atas hasil kerja unitnya dan menolak segala bentuk gratifikasi.",
        "jenis_jawaban": "likert",
        "jumlah_skala": 4,
        "is_mandatory": true,
        "urutan_tampilan": 2,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0083",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0033",
        "kode_pertanyaan": "SOAL_KOM_01",
        "teks_indikator": "Pejabat menunjukkan penguasaan regulasi teknis dan mendorong tim mengembangkan keterampilan kerja baru.",
        "jenis_jawaban": "likert",
        "jumlah_skala": 4,
        "is_mandatory": true,
        "urutan_tampilan": 3,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0084",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0034",
        "kode_pertanyaan": "SOAL_HAR_01",
        "teks_indikator": "Pejabat mampu menyelesaikan konflik internal secara adil dan menciptakan suasana kerja yang saling menghargai.",
        "jenis_jawaban": "likert",
        "jumlah_skala": 4,
        "is_mandatory": true,
        "urutan_tampilan": 4,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0085",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0035",
        "kode_pertanyaan": "SOAL_LOY_01",
        "teks_indikator": "Pejabat mengutamakan kepentingan dinas di atas kepentingan pribadi dan setia pada arahan pimpinan yang sah.",
        "jenis_jawaban": "likert",
        "jumlah_skala": 4,
        "is_mandatory": true,
        "urutan_tampilan": 5,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0086",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0036",
        "kode_pertanyaan": "SOAL_ADA_01",
        "teks_indikator": "Pejabat sigap beradaptasi dengan sistem digital baru dan mendorong perbaikan proses kerja berkelanjutan.",
        "jenis_jawaban": "likert",
        "jumlah_skala": 4,
        "is_mandatory": true,
        "urutan_tampilan": 6,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0087",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0037",
        "kode_pertanyaan": "SOAL_KOL_01",
        "teks_indikator": "Pejabat aktif membangun kemitraan lintas OPD untuk mempercepat pencapaian target kinerja daerah.",
        "jenis_jawaban": "likert",
        "jumlah_skala": 4,
        "is_mandatory": true,
        "urutan_tampilan": 7,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07",
        "updated_at": "2026-01-01 08:00:00+07"
      }
    ]
  },
  {
    "tableName": "trx_opsi_jawaban_pertanyaan",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_opsi_jawaban_pertanyaan (Transaksi Survei 360)",
    "description": "Tabel child opsi pilihan jawaban kuesioner skala Likert adaptif (skala 4, 5, 7, atau kustom) yang menampung urutan pilihan, tingkatan skor, label teks, nilai bobot poin riil (0-100 pt), dan rubrik deskriptor perilaku teramati (BARS).",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik opsi jawaban."
      },
      {
        "name": "id_pertanyaan",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": false,
        "defaultValue": null,
        "description": "Rujukan ke butir pertanyaan trx_pertanyaan.id (ON DELETE CASCADE)."
      },
      {
        "name": "skor_nilai",
        "type": "NUMERIC(4,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Angka tingkatan skor skala (1.00, 2.00, 3.00, 4.00, dst)."
      },
      {
        "name": "urutan_opsi",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "1",
        "description": "Urutan posisi kartu opsi pilihan (1, 2, 3, 4, dst)."
      },
      {
        "name": "label_opsi",
        "type": "VARCHAR(150)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Teks label nama pilihan opsi (Sangat Kurang, Kurang, Baik, Sangat Baik)."
      },
      {
        "name": "bobot_poin",
        "type": "NUMERIC(5,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "0.00",
        "description": "Nilai poin konversi untuk kalkulasi indeks (0.00 s.d 100.00 pt)."
      },
      {
        "name": "deskriptor_perilaku",
        "type": "TEXT",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Rubrik indikator perilaku konkret teramati (BARS)."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu pembuatan opsi jawaban."
      }
    ],
    "ddl": "CREATE TABLE trx_opsi_jawaban_pertanyaan (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_pertanyaan UUID NOT NULL REFERENCES trx_pertanyaan(id) ON DELETE CASCADE,\r\n    skor_nilai NUMERIC(4,2) NOT NULL,\r\n    urutan_opsi INTEGER NOT NULL,\r\n    label_opsi VARCHAR(150) NOT NULL,\r\n    bobot_poin NUMERIC(5,2) NOT NULL DEFAULT 0.00 CHECK (bobot_poin >= 0 AND bobot_poin <= 100),\r\n    deskriptor_perilaku TEXT,\r\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    CONSTRAINT uq_trx_opsi_pertanyaan UNIQUE (id_pertanyaan, urutan_opsi)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0201",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0081",
        "skor_nilai": 1.0,
        "urutan_opsi": 1,
        "label_opsi": "Sangat Kurang / Abai",
        "bobot_poin": 25.0,
        "deskriptor_perilaku": "Jarang merespon keluhan layanan atau membiarkan masalah berlarut-larut tanpa penyelesaian.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0202",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0081",
        "skor_nilai": 2.0,
        "urutan_opsi": 2,
        "label_opsi": "Kurang / Pasif",
        "bobot_poin": 50.0,
        "deskriptor_perilaku": "Merespon keluhan hanya saat diminta secara formal oleh atasan atau ada teguran.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0203",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0081",
        "skor_nilai": 3.0,
        "urutan_opsi": 3,
        "label_opsi": "Baik / Standar SOP",
        "bobot_poin": 75.0,
        "deskriptor_perilaku": "Secara konsisten menangani komplain sesuai SOP dan standar waktu pelayanan.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0204",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0081",
        "skor_nilai": 4.0,
        "urutan_opsi": 4,
        "label_opsi": "Sangat Baik / Role Model",
        "bobot_poin": 100.0,
        "deskriptor_perilaku": "Proaktif mengantisipasi potensi masalah, berinovasi menciptakan kanal solusi baru, dan menjadi role model pelayanan prima.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0205",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0082",
        "skor_nilai": 1.0,
        "urutan_opsi": 1,
        "label_opsi": "Sangat Kurang / Tidak Transparan",
        "bobot_poin": 25.0,
        "deskriptor_perilaku": "Sering melalaikan tanggung jawab dan tidak transparan dalam pelaporan hasil kerja.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0206",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0082",
        "skor_nilai": 2.0,
        "urutan_opsi": 2,
        "label_opsi": "Kurang / Sekadar Menggugurkan",
        "bobot_poin": 50.0,
        "deskriptor_perilaku": "Menyelesaikan kewajiban sebatas menggugurkan kewajiban administratif tanpa ketelitian integritas.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0207",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0082",
        "skor_nilai": 3.0,
        "urutan_opsi": 3,
        "label_opsi": "Baik / Akuntabel",
        "bobot_poin": 75.0,
        "deskriptor_perilaku": "Melaksanakan tugas dengan penuh integritas, tepat waktu, akuntabel, dan menolak gratifikasi.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0208",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0082",
        "skor_nilai": 4.0,
        "urutan_opsi": 4,
        "label_opsi": "Sangat Baik / Teladan Integritas",
        "bobot_poin": 100.0,
        "deskriptor_perilaku": "Menjadi teladan integritas anti korupsi, menerapkan zero tolerance terhadap suap, dan selalu mendorong transparansi penuh dalam unit kerjanya.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0209",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0083",
        "skor_nilai": 1.0,
        "urutan_opsi": 1,
        "label_opsi": "Sangat Kurang / Pasif",
        "bobot_poin": 25.0,
        "deskriptor_perilaku": "Pasif terhadap regulasi baru dan enggan meningkatkan kapabilitas diri atau tim.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0210",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0083",
        "skor_nilai": 2.0,
        "urutan_opsi": 2,
        "label_opsi": "Kurang / Reaktif",
        "bobot_poin": 50.0,
        "deskriptor_perilaku": "Hanya mempelajari aturan teknis bila diwajibkan dalam penugasan mendesak.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0211",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0083",
        "skor_nilai": 3.0,
        "urutan_opsi": 3,
        "label_opsi": "Baik / Menguasai SOP",
        "bobot_poin": 75.0,
        "deskriptor_perilaku": "Menguasai regulasi teknis dengan baik dan konsisten membagikan ilmu kepada rekan sejawat.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0212",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0083",
        "skor_nilai": 4.0,
        "urutan_opsi": 4,
        "label_opsi": "Sangat Baik / Inovator Berbagi Ilmu",
        "bobot_poin": 100.0,
        "deskriptor_perilaku": "Secara proaktif memfasilitasi transfer pengetahuan berkala, mendorong inovasi tim, dan adaptif terhadap standar kompetensi tertinggi.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0213",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0084",
        "skor_nilai": 1.0,
        "urutan_opsi": 1,
        "label_opsi": "Sangat Kurang / Memicu Friksi",
        "bobot_poin": 25.0,
        "deskriptor_perilaku": "Memicu gesekan internal atau bersikap diskriminatif terhadap rekan kerja dan bawahan.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0214",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0084",
        "skor_nilai": 2.0,
        "urutan_opsi": 2,
        "label_opsi": "Kurang / Acuh",
        "bobot_poin": 50.0,
        "deskriptor_perilaku": "Cenderung menghindar saat terjadi friksi internal dan kurang peduli keharmonisan tim.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0215",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0084",
        "skor_nilai": 3.0,
        "urutan_opsi": 3,
        "label_opsi": "Baik / Adil & Menghargai",
        "bobot_poin": 75.0,
        "deskriptor_perilaku": "Mampu menyelesaikan konflik internal secara adil dan menciptakan suasana kerja yang saling menghargai.",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0216",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0084",
        "skor_nilai": 4.0,
        "urutan_opsi": 4,
        "label_opsi": "Sangat Baik / Perekat Tim Inklusif",
        "bobot_poin": 100.0,
        "deskriptor_perilaku": "Menjadi perekat persatuan lintas unit, proaktif membangun iklim kerja inklusif, kondusif, dan sinergis.",
        "created_at": "2026-01-01 08:00:00+07"
      }
    ]
  },
  {
    "tableName": "trx_target_hubungan_pertanyaan",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_target_hubungan_pertanyaan (Transaksi Survei 360)",
    "description": "Tabel pivot normalisasi 3NF pemetaan kelompok hubungan evaluator (Atasan, Sejawat, Bawahan) yang berhak mengevaluasi butir pertanyaan tertentu, merujuk langsung ke trx_pertanyaan dan ref_kategori_hubungan.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik relasi target evaluator pertanyaan."
      },
      {
        "name": "id_pertanyaan",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke butir pertanyaan trx_pertanyaan.id (ON DELETE CASCADE)."
      },
      {
        "name": "id_kategori_hubungan",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke kategori penilai ref_kategori_hubungan.id (ATASAN, SEJAWAT, BAWAHAN)."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu pemetaan relasi dibuat."
      }
    ],
    "ddl": "CREATE TABLE trx_target_hubungan_pertanyaan (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_pertanyaan UUID NOT NULL REFERENCES trx_pertanyaan(id) ON DELETE CASCADE,\r\n    id_kategori_hubungan UUID NOT NULL REFERENCES ref_kategori_hubungan(id) ON DELETE RESTRICT,\r\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    CONSTRAINT uq_trx_target_hubungan_pertanyaan UNIQUE (id_pertanyaan, id_kategori_hubungan)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0091",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0081",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0011",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0092",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0081",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0012",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0093",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0081",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0013",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0094",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0082",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0011",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0095",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0082",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0012",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0096",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0082",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0013",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0097",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0083",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0011",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0098",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0083",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0012",
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0099",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0083",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0013",
        "created_at": "2026-01-01 08:00:00+07"
      }
    ]
  },
  {
    "tableName": "cfg_aturan_matriks_jabatan",
    "category": "cfg_",
    "categoryLabel": "Configuration",
    "displayName": "cfg_aturan_matriks_jabatan (Konfigurasi Survei)",
    "description": "Tabel konfigurasi matriks pemetaan afinitas penilai antar-jenjang eselon dan kuota rater per periode survei sesuai modal *Tambah Aturan Matriks Baru*.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik aturan matriks."
      },
      {
        "name": "id_periode",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke `trx_periode_survei.id`."
      },
      {
        "name": "eselon_sasaran",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Jenjang eselon pejabat target yang dinilai (misal: `Eselon II.b (Kepala Dinas / Kepala Badan)`)."
      },
      {
        "name": "id_kategori_hubungan",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan kategori tier relasi rater ke `ref_kategori_hubungan.id` (`ATASAN`, `SEJAWAT`, `BAWAHAN`)."
      },
      {
        "name": "kuota_penilai",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Jumlah kuota penilai yang wajib dipenuhi per sasaran (min. 1)."
      },
      {
        "name": "eselon_kelompok_penilai",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Persyaratan jenjang eselon kelompok penilai evaluator (misal: `Sesama Eselon II.b (Kepala OPD Lain)`, `Kepala Daerah / Pj. Walikota`)."
      },
      {
        "name": "is_same_opd",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": "true",
        "description": "Penentu batasan lingkup instansi OPD penilai (`TRUE` = Internal Satu OPD yang sama, `FALSE` = Lintas Perangkat Daerah / OPD Lain)."
      },
      {
        "name": "is_active",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": "true",
        "description": "Status keaktifan aturan matriks."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu perumusan aturan matriks."
      }
    ],
    "ddl": "CREATE TABLE cfg_aturan_matriks_jabatan (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,\r\n    eselon_sasaran VARCHAR(100) NOT NULL,\r\n    id_kategori_hubungan UUID NOT NULL REFERENCES ref_kategori_hubungan(id) ON DELETE RESTRICT,\r\n    kuota_penilai INTEGER NOT NULL CHECK (kuota_penilai >= 1),\r\n    eselon_kelompok_penilai VARCHAR(150) NOT NULL,\r\n    is_same_opd BOOLEAN NOT NULL DEFAULT FALSE,\r\n    is_active BOOLEAN NOT NULL DEFAULT TRUE,\r\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00b1",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "eselon_sasaran": "II.b",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0011",
        "kuota_penilai": 1,
        "eselon_kelompok_penilai": "II.a",
        "is_same_opd": false,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00b2",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "eselon_sasaran": "II.b",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0012",
        "kuota_penilai": 3,
        "eselon_kelompok_penilai": "II.b",
        "is_same_opd": false,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00b3",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "eselon_sasaran": "II.b",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0013",
        "kuota_penilai": 5,
        "eselon_kelompok_penilai": "III.a,III.b",
        "is_same_opd": true,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00b4",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "eselon_sasaran": "III.a",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0011",
        "kuota_penilai": 1,
        "eselon_kelompok_penilai": "II.b",
        "is_same_opd": true,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00b5",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "eselon_sasaran": "III.a",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0012",
        "kuota_penilai": 3,
        "eselon_kelompok_penilai": "III.a,III.b",
        "is_same_opd": true,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00b6",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "eselon_sasaran": "III.a",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0013",
        "kuota_penilai": 3,
        "eselon_kelompok_penilai": "IV.a,NON_ESELON",
        "is_same_opd": true,
        "is_active": true,
        "created_at": "2026-01-01 08:00:00+07"
      }
    ]
  },
  {
    "tableName": "trx_periode_survei",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_periode_survei (Transaksi Survei 360)",
    "description": "Tabel utama siklus pelaksanaan survei 360 derajat yang memuat seluruh parameter formulir inisiasi `/admin/periode-baru`, siklus pengajuan & revisi APIP, serta state machine resmi. Seluruh berkas fisik (Dasar Hukum, Nota Pengajuan) dialirkan ke `trx_berkas_unggahan`.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik siklus survei."
      },
      {
        "name": "nama_periode",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama lengkap siklus survei."
      },
      {
        "name": "tahun",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Tahun anggaran pelaksanaan evaluasi."
      },
      {
        "name": "siklus",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Siklus evaluasi (`TW1`, `TW2`, `TW3`, `TW4`, `ADHOC`)."
      },
      {
        "name": "tgl_mulai_soal",
        "type": "DATE",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Batas awal jadwal penyusunan bank soal oleh Tim Penyusun (Tahap 1)."
      },
      {
        "name": "tgl_selesai_soal",
        "type": "DATE",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Batas akhir/deadline penyusunan butir instrumen soal."
      },
      {
        "name": "tgl_mulai_operator",
        "type": "DATE",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Batas awal jadwal pemetaan pegawai dan matriks oleh Operator SIMPEG (Tahap 2)."
      },
      {
        "name": "tgl_selesai_operator",
        "type": "DATE",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Batas akhir/deadline pemetaan pegawai oleh Operator."
      },
      {
        "name": "tanggal_mulai",
        "type": "DATE",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Tanggal pembukaan pengisian kuesioner bagi seluruh responden rater."
      },
      {
        "name": "tanggal_selesai",
        "type": "DATE",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Batas akhir pengisian kuesioner sebelum penutupan otomatis (*closing*)."
      },
      {
        "name": "deskripsi_periode",
        "type": "TEXT",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Uraian penjelasan maksud, sasaran kebijakan, dan arahan teknis evaluasi."
      },
      {
        "name": "nama_dasar_hukum",
        "type": "TEXT",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Judul regulasi acuan hukum formal (misal: *Rekomendasi Indikator SPI RI & Perwal No. 18 Tahun 2024*). Nullable saat draf awal."
      },
      {
        "name": "id_ambang_batas",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke master acuan `ms_ambang_batas_evaluasi.id`."
      },
      {
        "name": "ambang_apip",
        "type": "NUMERIC(4,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "3.20",
        "description": "Batas Ambang APIP efektif yang berlaku pada periode ini."
      },
      {
        "name": "ambang_gap",
        "type": "NUMERIC(4,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "0.50",
        "description": "Batas Ambang GAP efektif yang berlaku pada periode ini."
      },
      {
        "name": "id_status_periode",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": false,
        "defaultValue": null,
        "description": "Rujukan ke master status siklus `ref_status_periode.id`."
      },
      {
        "name": "submitted_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu pengajuan draf lengkap oleh Ketua Tim ke Inspektorat."
      },
      {
        "name": "catatan_verifikator",
        "type": "TEXT",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Uraian catatan perbaikan/revisi resmi dari Verifikator APIP."
      },
      {
        "name": "nomor_nota_pengajuan",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nomor surat Nota Dinas pengajuan/penyerahan dari Ketua Tim."
      },
      {
        "name": "diverifikasi_oleh",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan akun Verifikator APIP (`ms_pengguna.id_jss`)."
      },
      {
        "name": "verified_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu persetujuan penetapan draf awal instrumen & pemetaan oleh APIP (`APPROVED_LOCKED`)."
      },
      {
        "name": "disahkan_oleh",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan akun Inspektur (`ms_pengguna.id_jss`)."
      },
      {
        "name": "ratified_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu pengesahan berita acara nilai akhir resmi pleno (`RESULT_RATIFIED`)."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu pembuatan draf periode."
      },
      {
        "name": "updated_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu pembaruan data periode."
      }
    ],
    "ddl": "CREATE TABLE trx_periode_survei (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    nama_periode VARCHAR(255) NOT NULL,\r\n    tahun INTEGER NOT NULL,\r\n    siklus VARCHAR(50) NOT NULL,\r\n    tgl_mulai_soal DATE,\r\n    tgl_selesai_soal DATE,\r\n    tgl_mulai_operator DATE,\r\n    tgl_selesai_operator DATE,\r\n    tanggal_mulai DATE NOT NULL,\r\n    tanggal_selesai DATE NOT NULL,\r\n    deskripsi_periode TEXT,\r\n    nama_dasar_hukum TEXT,\r\n    id_ambang_batas UUID REFERENCES ms_ambang_batas_evaluasi(id) ON DELETE SET NULL,\r\n    ambang_apip NUMERIC(4,2) NOT NULL DEFAULT 3.20,\r\n    ambang_gap NUMERIC(4,2) NOT NULL DEFAULT 0.50,\r\n    id_status_periode UUID NOT NULL REFERENCES ref_status_periode(id) ON DELETE RESTRICT,\r\n    submitted_at TIMESTAMPTZ,\r\n    catatan_verifikator TEXT,\r\n    nomor_nota_pengajuan VARCHAR(100),\r\n    diverifikasi_oleh VARCHAR(50) REFERENCES ms_pengguna(id_jss) ON DELETE SET NULL,\r\n    verified_at TIMESTAMPTZ,\r\n    disahkan_oleh VARCHAR(50) REFERENCES ms_pengguna(id_jss) ON DELETE SET NULL,\r\n    ratified_at TIMESTAMPTZ,\r\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    CONSTRAINT chk_trx_periode_tanggal CHECK (tanggal_selesai >= tanggal_mulai),\r\n    CONSTRAINT chk_trx_periode_tanggal_soal CHECK (tgl_selesai_soal IS NULL OR tgl_selesai_soal >= tgl_mulai_soal),\r\n    CONSTRAINT chk_trx_periode_tanggal_operator CHECK (tgl_selesai_operator IS NULL OR tgl_selesai_operator >= tgl_mulai_operator)\r\n);\r\n\r\nCREATE INDEX idx_trx_periode_survei_id_status ON trx_periode_survei(id_status_periode);\r\nCREATE INDEX idx_trx_periode_survei_ambang ON trx_periode_survei(id_ambang_batas);\r\nCREATE INDEX idx_trx_periode_survei_verifikator ON trx_periode_survei(diverifikasi_oleh);\r\nCREATE INDEX idx_trx_periode_survei_pengesah ON trx_periode_survei(disahkan_oleh);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0050",
        "nama_periode": "Survei Penilaian Perilaku 360° ASN Pemkot Yogyakarta Semester II Tahun 2026",
        "tahun": 2026,
        "siklus": 2,
        "tgl_mulai_soal": "2026-07-01",
        "tgl_selesai_soal": "2026-07-15",
        "tgl_mulai_operator": "2026-07-16",
        "tgl_selesai_operator": "2026-07-31",
        "tanggal_mulai": "2026-08-01",
        "tanggal_selesai": "2026-08-31",
        "deskripsi_periode": "Inisiasi persiapan siklus evaluasi 360 derajat semester kedua tahun anggaran 2026 untuk seluruh ASN.",
        "nama_dasar_hukum": "Surat Edaran Sekretaris Daerah Kota Yogyakarta Nomor 800/215/2026",
        "id_ambang_batas": "th-standar-nilai-2026",
        "ambang_apip": 3.20,
        "ambang_gap": 0.50,
        "id_status_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0011",
        "submitted_at": null,
        "catatan_verifikator": null,
        "nomor_nota_pengajuan": null,
        "diverifikasi_oleh": null,
        "verified_at": null,
        "disahkan_oleh": null,
        "ratified_at": null,
        "created_at": "2026-07-01 08:30:00+07",
        "updated_at": "2026-07-02 10:15:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0060",
        "nama_periode": "Survei Integritas & Kepemimpinan 360° Pejabat Administrator TW2 2026",
        "tahun": 2026,
        "siklus": 2,
        "tgl_mulai_soal": "2026-04-01",
        "tgl_selesai_soal": "2026-04-14",
        "tgl_mulai_operator": "2026-04-15",
        "tgl_selesai_operator": "2026-04-30",
        "tanggal_mulai": "2026-05-02",
        "tanggal_selesai": "2026-05-31",
        "deskripsi_periode": "Evaluasi kompetensi kepemimpinan dan integritas pejabat administrator (Eselon III) yang telah dirampungkan tim kerja dan diajukan ke APIP.",
        "nama_dasar_hukum": "Instruksi Walikota Yogyakarta No. 12 Tahun 2026 tentang Peningkatan Integritas ASN",
        "id_ambang_batas": "th-standar-nilai-2026",
        "ambang_apip": 3.20,
        "ambang_gap": 0.50,
        "id_status_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0012",
        "submitted_at": "2026-04-30 16:45:00+07",
        "catatan_verifikator": null,
        "nomor_nota_pengajuan": "ND/BKPSDM/700/2026/042",
        "diverifikasi_oleh": null,
        "verified_at": null,
        "disahkan_oleh": null,
        "ratified_at": null,
        "created_at": "2026-04-01 08:00:00+07",
        "updated_at": "2026-04-30 16:45:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0070",
        "nama_periode": "Survei 360° Evaluasi Khusus ASN Pelayanan Publik Triwulan I 2026",
        "tahun": 2026,
        "siklus": 1,
        "tgl_mulai_soal": "2026-01-10",
        "tgl_selesai_soal": "2026-01-20",
        "tgl_mulai_operator": "2026-01-21",
        "tgl_selesai_operator": "2026-01-30",
        "tanggal_mulai": "2026-02-15",
        "tanggal_selesai": "2026-03-15",
        "deskripsi_periode": "Evaluasi khusus unit kerja pelayanan perizinan. Dikembalikan verifikator APIP karena anomali kuota penilai sejawat di 2 OPD.",
        "nama_dasar_hukum": "Keputusan Walikota Yogyakarta Nomor 800/045/2026",
        "id_ambang_batas": "th-riksus-apip",
        "ambang_apip": 3.50,
        "ambang_gap": 0.35,
        "id_status_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0013",
        "submitted_at": "2026-01-30 14:20:00+07",
        "catatan_verifikator": "Ditemukan 3 Pejabat di DPMPTSP belum memenuhi kuota minimal 3 penilai sejawat. Mohon lakukan pemetaan ulang pada Studio Pemetaan.",
        "nomor_nota_pengajuan": "ND/BKPSDM/700/2026/028",
        "diverifikasi_oleh": "JSS01-002",
        "verified_at": null,
        "disahkan_oleh": null,
        "ratified_at": null,
        "created_at": "2026-01-10 09:00:00+07",
        "updated_at": "2026-02-02 11:30:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0080",
        "nama_periode": "Survei Penilaian Perilaku 360° Pejabat Pengawas TW1 Tahun 2026",
        "tahun": 2026,
        "siklus": 1,
        "tgl_mulai_soal": "2026-01-05",
        "tgl_selesai_soal": "2026-01-18",
        "tgl_mulai_operator": "2026-01-19",
        "tgl_selesai_operator": "2026-01-29",
        "tanggal_mulai": "2026-03-01",
        "tanggal_selesai": "2026-03-31",
        "deskripsi_periode": "Survei penilaian 360 derajat untuk Eselon IV (Pengawas) yang telah lolos audit kepatuhan APIP dan telah diratifikasi resmi, menunggu tanggal pembukaan kuesioner.",
        "nama_dasar_hukum": "Perwal Kota Yogyakarta Nomor 45 Tahun 2025",
        "id_ambang_batas": "th-reg-2026",
        "ambang_apip": 3.00,
        "ambang_gap": 0.60,
        "id_status_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0014",
        "submitted_at": "2026-01-29 15:00:00+07",
        "catatan_verifikator": "Seluruh 85 target pejabat pengawas dan 680 penilai telah terverifikasi memenuhi syarat integritas dan afinitas. Berkas disetujui & diratifikasi.",
        "nomor_nota_pengajuan": "ND/BKPSDM/700/2026/019",
        "diverifikasi_oleh": "JSS01-002",
        "verified_at": "2026-02-05 13:45:00+07",
        "disahkan_oleh": null,
        "ratified_at": null,
        "created_at": "2026-01-05 08:30:00+07",
        "updated_at": "2026-02-05 13:45:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "nama_periode": "Survei Penilaian Perilaku 360° ASN Pemkot Yogyakarta Semester I Tahun 2026",
        "tahun": 2026,
        "siklus": 1,
        "tgl_mulai_soal": "2026-01-02",
        "tgl_selesai_soal": "2026-01-15",
        "tgl_mulai_operator": "2026-01-16",
        "tgl_selesai_operator": "2026-01-31",
        "tanggal_mulai": "2026-02-01",
        "tanggal_selesai": "2026-02-28",
        "deskripsi_periode": "Pelaksanaan evaluasi 360 derajat untuk seluruh Pejabat Struktural Eselon II, III, dan IV di lingkungan Pemerintah Kota Yogyakarta sesuai PermenPAN-RB No. 6 Tahun 2022.",
        "nama_dasar_hukum": "Perwal Kota Yogyakarta Nomor 45 Tahun 2025 tentang Evaluasi Kinerja Pegawai BerAKHLAK 360",
        "id_ambang_batas": "th-standar-nilai-2026",
        "ambang_apip": 3.20,
        "ambang_gap": 0.50,
        "id_status_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0015",
        "submitted_at": "2026-01-31 16:30:00+07",
        "catatan_verifikator": "Roster penilai telah memenuhi kuota minimal 1 Atasan, 3 Sejawat, 5 Bawahan. Lolos verifikasi APIP.",
        "nomor_nota_pengajuan": "ND/BKPSDM/700/2026/014",
        "diverifikasi_oleh": "JSS01-002",
        "verified_at": "2026-02-01 09:15:00+07",
        "disahkan_oleh": "JSS01-001",
        "ratified_at": null,
        "created_at": "2026-01-02 08:00:00+07",
        "updated_at": "2026-02-01 09:15:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0150",
        "nama_periode": "Survei Penilaian Perilaku 360° Pejabat Administrator TW3 2025",
        "tahun": 2025,
        "siklus": 3,
        "tgl_mulai_soal": "2025-07-01",
        "tgl_selesai_soal": "2025-07-15",
        "tgl_mulai_operator": "2025-07-16",
        "tgl_selesai_operator": "2025-07-31",
        "tanggal_mulai": "2025-08-01",
        "tanggal_selesai": "2025-08-31",
        "deskripsi_periode": "Pelaksanaan evaluasi kepemimpinan administrator triwulan ketiga tahun 2025. Masa pengisian kuesioner telah berakhir, data respons 100% terkumpul menunggu sidang pleno pengesahan hasil.",
        "nama_dasar_hukum": "Keputusan Walikota Yogyakarta Nomor 800/105/2025",
        "id_ambang_batas": "th-reg-2026",
        "ambang_apip": 3.00,
        "ambang_gap": 0.60,
        "id_status_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0016",
        "submitted_at": "2025-07-31 16:00:00+07",
        "catatan_verifikator": "Pengisian kuesioner resmi ditutup. Response rate 92.4%, verifikator mempersiapkan kuadran 2D untuk sidang pleno.",
        "nomor_nota_pengajuan": "ND/BKPSDM/700/2025/065",
        "diverifikasi_oleh": "JSS01-002",
        "verified_at": "2025-08-01 09:30:00+07",
        "disahkan_oleh": null,
        "ratified_at": null,
        "created_at": "2025-07-01 08:00:00+07",
        "updated_at": "2025-09-01 10:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0200",
        "nama_periode": "Survei Evaluasi Tahunan 360° ASN Pemkot Yogyakarta Tahun 2025",
        "tahun": 2025,
        "siklus": 2,
        "tgl_mulai_soal": "2025-10-01",
        "tgl_selesai_soal": "2025-10-15",
        "tgl_mulai_operator": "2025-10-16",
        "tgl_selesai_operator": "2025-10-31",
        "tanggal_mulai": "2025-11-01",
        "tanggal_selesai": "2025-11-30",
        "deskripsi_periode": "Evaluasi tahunan perilaku BerAKHLAK siklus tutup tahun anggaran 2025.",
        "nama_dasar_hukum": "Keputusan Sekretaris Daerah Kota Yogyakarta Nomor 800/120/2025",
        "id_ambang_batas": "th-standar-nilai-2026",
        "ambang_apip": 3.20,
        "ambang_gap": 0.50,
        "id_status_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0017",
        "submitted_at": "2025-10-31 17:00:00+07",
        "catatan_verifikator": "Hasil kalkulasi 100% lengkap, kuadran APIP disahkan Inspektur.",
        "nomor_nota_pengajuan": "ND/BKPSDM/700/2025/088",
        "diverifikasi_oleh": "JSS01-002",
        "verified_at": "2025-11-01 10:00:00+07",
        "disahkan_oleh": "JSS01-001",
        "ratified_at": "2025-12-05 14:00:00+07",
        "created_at": "2025-10-01 08:00:00+07",
        "updated_at": "2025-12-05 14:00:00+07"
      }
    ]
  },
  {
    "tableName": "trx_target_eselon_periode",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_target_eselon_periode (Transaksi Survei 360)",
    "description": "Tabel referensi target jenjang eselon yang dinilai pada suatu periode survei.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik target eselon."
      },
      {
        "name": "id_periode",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke `trx_periode_survei.id`."
      },
      {
        "name": "kode_eselon",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Jenjang eselon target (e.g. `Eselon II.a`, `Eselon II.b`, `Eselon III.a`, `Eselon III.b`, `Eselon IV.a`)."
      }
    ],
    "ddl": "CREATE TABLE trx_target_eselon_periode (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,\r\n    kode_eselon VARCHAR(50) NOT NULL,\r\n    CONSTRAINT uq_trx_target_eselon_periode UNIQUE (id_periode, kode_eselon)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00c1",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "kode_eselon": "II.a"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00c2",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "kode_eselon": "II.b"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00c3",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "kode_eselon": "III.a"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00c4",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "kode_eselon": "III.b"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00c5",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "kode_eselon": "IV.a"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00c6",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "kode_eselon": "IV.b"
      }
    ]
  },
  {
    "tableName": "trx_dokumen_sk_periode",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_dokumen_sk_periode (Transaksi Survei 360)",
    "description": "Tabel nomor surat Surat Keputusan (SK) Tim Pelaksana Survei multi-dokumen (SK awal, SK perubahan, SK adendum) per periode survei. Berkas fisik dokumen SK PDF dialirkan dan dikelola di `trx_berkas_unggahan` dengan `id_modul = trx_dokumen_sk_periode.id` dan `label_modul = 'SK_TIM_SURVEI'`.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik berkas dokumen SK."
      },
      {
        "name": "id_periode",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke `trx_periode_survei.id`."
      },
      {
        "name": "nomor_sk",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nomor resmi Surat Keputusan (SK) yang diinputkan pengguna."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu pencatatan dokumen SK ke sistem."
      }
    ],
    "ddl": "CREATE TABLE trx_dokumen_sk_periode (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,\r\n    nomor_sk VARCHAR(100) NOT NULL,\r\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00d1",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "nomor_sk": "SK Walikota Yogyakarta No. 188/45 Tahun 2026",
        "created_at": "2026-01-02 08:30:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00d2",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0200",
        "nomor_sk": "SK Walikota Yogyakarta No. 188/320 Tahun 2025",
        "created_at": "2025-10-01 09:00:00+07"
      }
    ]
  },
  {
    "tableName": "trx_berkas_unggahan",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_berkas_unggahan (Transaksi Survei 360)",
    "description": "Tabel sentralisasi penyimpanan metadata berkas unggahan pengguna (*Polymorphic File Upload*) yang dialirkan ke MinIO Object Storage, mendeteksi ID modul dan label modul secara dinamis.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik rekaman berkas unggahan."
      },
      {
        "name": "id_modul",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Pengidentifikasi unik record entitas pemilik berkas (misal: `trx_periode_survei.id`, `trx_dokumen_sk_periode.id`)."
      },
      {
        "name": "label_modul",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Kategori/label modul bisnis pengunggah (misal: `'DASAR_HUKUM_PERIODE'`, `'NOTA_PENGAJUAN_APIP'`, `'SK_TIM_SURVEI'`, `'BERITA_ACARA_PLENO'`)."
      },
      {
        "name": "nama_berkas_asli",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama fisik file asli saat diunggah oleh pengguna (misal: `SK_Walikota_2026.pdf`)."
      },
      {
        "name": "path_object_minio",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Path / Key objek unik di MinIO Object Storage (misal: `periode/4b82d3e1-8971-464a-95b8-500e84b8062f_1727500000.pdf`)."
      },
      {
        "name": "tipe_mime",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Tipe MIME berkas hasil validasi biner Magic Bytes (misal: `application/pdf`)."
      },
      {
        "name": "ukuran_berkas_bytes",
        "type": "BIGINT",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Ukuran berkas dalam bytes (`CHECK (ukuran_berkas_bytes > 0)`)."
      },
      {
        "name": "checksum_sha256",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Hash biner SHA-256 untuk audit integritas dan deteksi anti-tamper berkas."
      },
      {
        "name": "id_jss_pengunggah",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan akun pengguna JSS yang mengunggah berkas (`ms_pengguna.id_jss`)."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu berkas berhasil diunggah dan disimpan ke MinIO."
      }
    ],
    "ddl": "CREATE TABLE trx_berkas_unggahan (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_modul UUID NOT NULL,\r\n    label_modul VARCHAR(50) NOT NULL,\r\n    nama_berkas_asli VARCHAR(255) NOT NULL,\r\n    path_object_minio VARCHAR(255) NOT NULL UNIQUE,\r\n    tipe_mime VARCHAR(100) NOT NULL,\r\n    ukuran_berkas_bytes BIGINT NOT NULL CHECK (ukuran_berkas_bytes > 0),\r\n    checksum_sha256 VARCHAR(64),\r\n    id_jss_pengunggah VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE RESTRICT,\r\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00e1",
        "id_modul": "MOD_PERIODE",
        "label_modul": "Dokumen Dasar Hukum",
        "nama_berkas_asli": "Perwal_No_45_Tahun_2025_Evaluasi_360.pdf",
        "path_object_minio": "survey-360/periode/2026/perwal_45_2025.pdf",
        "tipe_mime": "application/pdf",
        "ukuran_berkas_bytes": 2458190,
        "checksum_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        "id_jss_pengunggah": "JSS01-004",
        "created_at": "2026-01-05 10:15:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00e2",
        "id_modul": "MOD_SK_TIM",
        "label_modul": "Surat Keputusan Tim Pelaksana",
        "nama_berkas_asli": "SK_Tim_Pelaksana_Survei_360_2026.pdf",
        "path_object_minio": "survey-360/sk/2026/sk_tim_pelaksana_2026.pdf",
        "tipe_mime": "application/pdf",
        "ukuran_berkas_bytes": 1845120,
        "checksum_sha256": "cca2c9a1a8c3d18e597c23bc9658f8b50f75e888628a7e0f2b38b29f076c49e2",
        "id_jss_pengunggah": "JSS01-001",
        "created_at": "2026-01-05 11:20:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00e3",
        "id_modul": "MOD_PAKTA_INTEGRITAS",
        "label_modul": "Pakta Integritas Kerahasiaan Rater",
        "nama_berkas_asli": "Pakta_Integritas_Kerahasiaan_Rater_360.pdf",
        "path_object_minio": "survey-360/legal/pakta_integritas_rater.pdf",
        "tipe_mime": "application/pdf",
        "ukuran_berkas_bytes": 520440,
        "checksum_sha256": "7d793037a0760186574b0282f2f435e70ec0e54ff580ff79ecd6e01032da47d3",
        "id_jss_pengunggah": "JSS01-001",
        "created_at": "2026-01-08 09:00:00+07"
      }
    ]
  },
  {
    "tableName": "trx_pegawai_periode_survei",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_pegawai_periode_survei (Transaksi Survei 360)",
    "description": "Tabel snapshot roster peserta ASN yang dilibatkan dalam satu siklus survei 360° tertentu (Langkah 1), mengawetkan seluruh data kepegawaian dinamis (OPD, pokja, jabatan, eselon, pangkat, golongan, kedudukan, pendidikan, status kepegawaian) yang dibekukan untuk periode survei tertentu beserta kalkulasi skor hirarki penilai multirater.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik snapshot peserta survei periode."
      },
      {
        "name": "id_periode",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": false,
        "defaultValue": null,
        "description": "Rujukan ke siklus survei trx_periode_survei.id."
      },
      {
        "name": "nip",
        "type": "VARCHAR(18)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": false,
        "defaultValue": null,
        "description": "NIP 18 digit ASN merujuk ke data induk ms_profil_pegawai.nip."
      },
      {
        "name": "id_jss_pengguna",
        "type": "VARCHAR(50)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan akun SSO JSS jika ASN telah mengaktivasi akun JSS (ms_pengguna.id_jss)."
      },
      {
        "name": "nama_lengkap",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Nama lengkap ASN beserta gelar kedinasan pada periode berjalan."
      },
      {
        "name": "opd_id",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "ID master Organisasi Perangkat Daerah (OPD) penempatan pegawai saat periode survei."
      },
      {
        "name": "nama_opd",
        "type": "VARCHAR(255)",
        "typeCategory": "string",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Nama OPD kedinasan tempat pegawai bertugas saat periode survei berjalan."
      },
      {
        "name": "pokja_id",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "ID kelompok kerja / bidang struktural SIMPEG penugasan periode."
      },
      {
        "name": "nama_pokja",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama bidang / kelompok kerja penugasan pegawai periode berjalan."
      },
      {
        "name": "pangkat_id",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "ID referensi pangkat golongan kepegawaian BKN."
      },
      {
        "name": "pangkat_golongan",
        "type": "VARCHAR(20)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Kode golongan ruang kepangkatan terakhir (misal: III/d, IV/c)."
      },
      {
        "name": "pangkat_nama",
        "type": "VARCHAR(100)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama sebutan gelar pangkat kedinasan (misal: Pembina Utama Muda, Penata Tingkat I)."
      },
      {
        "name": "pangkat_tmt",
        "type": "DATE",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Tanggal Mulai Tugas (TMT) berlakunya pangkat golongan terakhir."
      },
      {
        "name": "jabatan",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Nama jabatan kedinasan lengkap ASN saat survei berjalan."
      },
      {
        "name": "jabatan_nama_sort",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama jabatan versi ringkas / sortable."
      },
      {
        "name": "jabatantambahan_jabatan_id",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "ID tugas tambahan pimpinan atau Plt (jika ada)."
      },
      {
        "name": "jabatantambahan_jabatan_name",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama jabatan penugasan tugas tambahan atau Plt."
      },
      {
        "name": "kedudukanjabatan_id",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "ID kedudukan jabatan pegawai."
      },
      {
        "name": "kedudukanjabatan_id_terbaru",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "ID kedudukan jabatan termutakhir hasil pembaruan SIMPEG."
      },
      {
        "name": "eselon_terakhir_terbaru",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Kode numerik tingkatan eselon SIMPEG (misal: 6 untuk III B, 21 untuk II A)."
      },
      {
        "name": "eselon",
        "type": "VARCHAR(50)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Jenjang eselon jabatan ASN saat survei berjalan (misal: Eselon II.a, Eselon III.b)."
      },
      {
        "name": "tmt_pegawai",
        "type": "DATE",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Tanggal Mulai Tugas pengangkatan pertama kepegawaian."
      },
      {
        "name": "kedudukankepegawaian_id",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "ID status kedudukan hukum kepegawaian SIMPEG."
      },
      {
        "name": "jeniskedudukan_id",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "ID klasifikasi jenis kedudukan jabatan."
      },
      {
        "name": "jeniskedudukan_nama",
        "type": "VARCHAR(100)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama klasifikasi jenis kedudukan jabatan (JABATAN FUNGSIONAL, JABATAN STRUKTURAL)."
      },
      {
        "name": "pendidikantingkat_id",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "ID jenjang kualifikasi pendidikan SIMPEG."
      },
      {
        "name": "pendidikantingkat_name",
        "type": "VARCHAR(50)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama jenjang kualifikasi pendidikan terakhir (S1, S2, D3)."
      },
      {
        "name": "pendidikan_id",
        "type": "VARCHAR(100)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Kode hash pengenal program studi SIMPEG."
      },
      {
        "name": "pendidikan_name",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama program studi atau jurusan kelulusan pendidikan terakhir."
      },
      {
        "name": "statuskepegawaian_id_terbaru",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Status kepegawaian termutakhir (1: CPNS, 2: PNS, 3: PPPK)."
      },
      {
        "name": "sumber",
        "type": "VARCHAR(50)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Kategori sumber klasifikasi jabatan ASN saat periode survei berlangsung (JPT, Eselon IIIA, KTK, Pelaksana)."
      },
      {
        "name": "hirarki_label",
        "type": "VARCHAR(50)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Label hirarki penilai pada periode survei (II A, II B, III A, KTK, STAF)."
      },
      {
        "name": "hirarki_score",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Skor numerik hirarki penilai periode (skor 1 s.d 7) untuk pemetaan rater."
      },
      {
        "name": "is_plt",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "false",
        "description": "Penanda apakah pejabat menduduki posisi Pelaksana Tugas (Plt)."
      },
      {
        "name": "catatan_plt",
        "type": "TEXT",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Catatan penyesuaian penugasan Plt dari Operator/SIMPEG."
      },
      {
        "name": "pegawaiplt_sk_no",
        "type": "VARCHAR(100)",
        "typeCategory": "string",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nomor Surat Keputusan (SK) penugasan Plt dari SIMPEG (misal: '800.1.11.1 / 763')."
      },
      {
        "name": "pegawaiplt_sk_tanggal",
        "type": "DATE",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Tanggal penetapan SK penugasan Plt (dasar penentuan lama masa jabatan Plt)."
      },
      {
        "name": "pegawaiplt_tmt",
        "type": "DATE",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Tanggal Mulai Tugas (TMT) penugasan Plt."
      },
      {
        "name": "pegawaiplt_selesai_tanggal",
        "type": "DATE",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Tanggal batas akhir berlakunya penugasan Plt (nullable jika belum berakhir/open-ended)."
      },
      {
        "name": "is_subjek_evaluasi",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "false",
        "description": "Penanda apakah ASN dipilih menjadi Subjek Sasaran 360° di Langkah 3."
      },
      {
        "name": "is_eligible_target",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "false",
        "description": "Penanda apakah eselon ASN masuk kriteria target sasaran periode."
      },
      {
        "name": "synced_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu pencatatan roster snapshot ke dalam periode survei."
      }
    ],
    "ddl": "CREATE TABLE trx_pegawai_periode_survei (\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\n    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,\n    nip VARCHAR(18) NOT NULL REFERENCES ms_profil_pegawai(nip) ON DELETE CASCADE,\n    id_jss_pengguna VARCHAR(50) REFERENCES ms_pengguna(id_jss) ON DELETE SET NULL,\n    nama_lengkap VARCHAR(255) NOT NULL,\n    opd_id INTEGER,\n    nama_opd VARCHAR(255) NOT NULL,\n    pokja_id INTEGER,\n    nama_pokja VARCHAR(255),\n    pangkat_id INTEGER,\n    pangkat_golongan VARCHAR(20),\n    pangkat_nama VARCHAR(100),\n    pangkat_tmt DATE,\n    jabatan VARCHAR(255) NOT NULL,\n    jabatan_nama_sort VARCHAR(255),\n    jabatantambahan_jabatan_id INTEGER,\n    jabatantambahan_jabatan_name VARCHAR(255),\n    kedudukanjabatan_id INTEGER,\n    kedudukanjabatan_id_terbaru INTEGER,\n    eselon_terakhir_terbaru INTEGER,\n    eselon VARCHAR(50),\n    tmt_pegawai DATE,\n    kedudukankepegawaian_id INTEGER,\n    jeniskedudukan_id INTEGER,\n    jeniskedudukan_nama VARCHAR(100),\n    pendidikantingkat_id INTEGER,\n    pendidikantingkat_name VARCHAR(50),\n    pendidikan_id VARCHAR(100),\n    pendidikan_name VARCHAR(255),\n    statuskepegawaian_id_terbaru INTEGER,\n    sumber VARCHAR(50),\n    hirarki_label VARCHAR(50) NOT NULL,\n    hirarki_score INTEGER NOT NULL,\n    is_plt BOOLEAN NOT NULL DEFAULT FALSE,\n    catatan_plt TEXT,\n    pegawaiplt_sk_no VARCHAR(100),\n    pegawaiplt_sk_tanggal DATE,\n    pegawaiplt_tmt DATE,\n    pegawaiplt_selesai_tanggal DATE,\n    is_subjek_evaluasi BOOLEAN NOT NULL DEFAULT FALSE,\n    is_eligible_target BOOLEAN NOT NULL DEFAULT FALSE,\n    synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\n    CONSTRAINT uq_trx_pegawai_periode UNIQUE (id_periode, nip),\n    CONSTRAINT chk_trx_pegawai_plt_dates CHECK (\n        pegawaiplt_selesai_tanggal IS NULL \n        OR pegawaiplt_tmt IS NULL \n        OR pegawaiplt_selesai_tanggal >= pegawaiplt_tmt\n    )\n);\n\nCREATE INDEX idx_trx_pegawai_periode_survei_periode ON trx_pegawai_periode_survei(id_periode);\nCREATE INDEX idx_trx_pegawai_periode_survei_nip ON trx_pegawai_periode_survei(nip);\nCREATE INDEX idx_trx_pegawai_periode_survei_jss ON trx_pegawai_periode_survei(id_jss_pengguna);\nCREATE INDEX idx_trx_pegawai_periode_survei_opd ON trx_pegawai_periode_survei(id_periode, nama_opd);\nCREATE INDEX idx_trx_pegawai_periode_survei_eselon ON trx_pegawai_periode_survei(id_periode, eselon);\nCREATE INDEX idx_trx_pegawai_periode_survei_sumber ON trx_pegawai_periode_survei(id_periode, sumber);\nCREATE INDEX idx_trx_pegawai_periode_survei_hirarki ON trx_pegawai_periode_survei(id_periode, hirarki_score);\nCREATE INDEX idx_trx_pegawai_periode_survei_subjek ON trx_pegawai_periode_survei(id_periode, is_subjek_evaluasi);\nCREATE INDEX idx_trx_pegawai_periode_survei_plt ON trx_pegawai_periode_survei(id_periode, is_plt) WHERE is_plt = TRUE;",
    "procedureDdl": "CREATE OR REPLACE PROCEDURE sp_sinkronisasi_simpeg(\n    p_id_periode UUID,\n    p_id_jss_operator VARCHAR(50),\n    p_pegawai_payload JSONB\n)\nLANGUAGE plpgsql\nAS $$\nDECLARE\n    v_start_time TIMESTAMPTZ := NOW();\n    v_total INTEGER := 0;\n    v_updated INTEGER := 0;\n    v_inserted INTEGER := 0;\n    v_anomali INTEGER := 0;\n    v_item JSONB;\n    v_score INTEGER;\n    v_label VARCHAR(50);\n    v_sumber VARCHAR(50);\n    v_eselon_num INTEGER;\nBEGIN\n    FOR v_item IN SELECT * FROM jsonb_array_elements(p_pegawai_payload)\n    LOOP\n        v_total := v_total + 1;\n        \n        -- 1. Kalkulasi Hirarki Score & Label Otomatis\n        CASE UPPER(COALESCE(v_item->>'eselon', v_item->>'jabatan_eselon', 'NON_ESELON'))\n            WHEN 'II.A' THEN v_score := 7; v_label := 'II A';\n            WHEN 'II.B' THEN v_score := 6; v_label := 'II B';\n            WHEN 'III.A' THEN v_score := 5; v_label := 'III A';\n            WHEN 'III.B' THEN v_score := 5; v_label := 'III B';\n            WHEN 'IV.A' THEN v_score := 3; v_label := 'IV A';\n            WHEN 'IV.B' THEN v_score := 3; v_label := 'IV B';\n            ELSE\n                IF UPPER(COALESCE(v_item->>'jabatan', v_item->>'jabatan_nama', '')) LIKE '%KTK%' OR UPPER(COALESCE(v_item->>'jabatan', v_item->>'jabatan_nama', '')) LIKE '%KOMPUTER%' THEN\n                    v_score := 3; v_label := 'KTK';\n                ELSIF UPPER(COALESCE(v_item->>'jeniskedudukan_nama', v_item->>'jabatan_jenis', '')) = 'JABATAN FUNGSIONAL' THEN\n                    v_score := 3; v_label := 'JF_MUDA';\n                ELSE\n                    v_score := 1; v_label := 'STAF';\n                END IF;\n        END CASE;\n\n        -- 2. Klasifikasi Sumber Jabatan\n        v_eselon_num := COALESCE((v_item->>'eselon_terakhir_terbaru')::INTEGER, 0);\n        IF v_item->>'jabatantambahan_jabatan_id' IS NOT NULL AND v_item->>'jabatantambahan_jabatan_name' ILIKE 'koordinator%' THEN\n            v_sumber := 'Koordinator';\n        ELSIF v_item->>'jabatantambahan_jabatan_id' IS NOT NULL AND v_item->>'jabatan' ILIKE '%guru%' THEN\n            v_sumber := 'Kepala Sekolah';\n        ELSIF v_item->>'jabatantambahan_jabatan_id' IS NOT NULL THEN\n            v_sumber := 'Ketua Tim Kerja';\n        ELSIF v_eselon_num IN (1, 2, 3, 4) THEN\n            v_sumber := 'JPT';\n        ELSIF v_eselon_num = 5 THEN\n            v_sumber := 'Eselon IIIA';\n        ELSIF v_eselon_num = 6 THEN\n            v_sumber := 'Eselon IIIB';\n        ELSIF v_eselon_num = 7 THEN\n            v_sumber := 'Eselon IVA';\n        ELSIF v_eselon_num = 8 THEN\n            v_sumber := 'Eselon IVB';\n        ELSIF COALESCE((v_item->>'jeniskedudukan_id')::INTEGER, 0) = 6 THEN\n            v_sumber := 'Pelaksana';\n        ELSE\n            v_sumber := 'Lainnya';\n        END IF;\n\n        -- ====================================================================\n        -- TAHAP 1: UPSERT DATA STATIS IDENTITAS KE ms_profil_pegawai (3NF)\n        -- ====================================================================\n        INSERT INTO ms_profil_pegawai (\n            pegawai_simpeg_id,\n            nip,\n            jenkel_id,\n            jekel_nama,\n            nik,\n            tanggal_lahir,\n            tempat_lahir,\n            id_jss,\n            address,\n            email,\n            phone,\n            created_at,\n            updated_at\n        ) VALUES (\n            COALESCE((v_item->>'pegawai_simpeg_id')::INTEGER, (v_item->>'pegawai_id')::INTEGER),\n            v_item->>'nip',\n            (v_item->>'jenkel_id')::INTEGER,\n            COALESCE(v_item->>'jekel_nama', v_item->>'jenkel_nama'),\n            v_item->>'nik',\n            (v_item->>'tanggal_lahir')::DATE,\n            v_item->>'tempat_lahir',\n            v_item->>'id_jss',\n            v_item->>'address',\n            v_item->>'email',\n            v_item->>'phone',\n            NOW(),\n            NOW()\n        )\n        ON CONFLICT (nip) DO UPDATE SET\n            pegawai_simpeg_id = EXCLUDED.pegawai_simpeg_id,\n            jenkel_id = COALESCE(EXCLUDED.jenkel_id, ms_profil_pegawai.jenkel_id),\n            jekel_nama = COALESCE(EXCLUDED.jekel_nama, ms_profil_pegawai.jekel_nama),\n            nik = COALESCE(EXCLUDED.nik, ms_profil_pegawai.nik),\n            tanggal_lahir = COALESCE(EXCLUDED.tanggal_lahir, ms_profil_pegawai.tanggal_lahir),\n            tempat_lahir = COALESCE(EXCLUDED.tempat_lahir, ms_profil_pegawai.tempat_lahir),\n            id_jss = COALESCE(EXCLUDED.id_jss, ms_profil_pegawai.id_jss),\n            address = COALESCE(EXCLUDED.address, ms_profil_pegawai.address),\n            email = COALESCE(EXCLUDED.email, ms_profil_pegawai.email),\n            phone = COALESCE(EXCLUDED.phone, ms_profil_pegawai.phone),\n            updated_at = NOW();\n\n        -- ====================================================================\n        -- TAHAP 2: UPSERT SNAPSHOT DINAMIS KE trx_pegawai_periode_survei\n        -- ====================================================================\n        INSERT INTO trx_pegawai_periode_survei (\n            id_periode,\n            nip,\n            id_jss_pengguna,\n            nama_lengkap,\n            opd_id,\n            nama_opd,\n            pokja_id,\n            nama_pokja,\n            pangkat_id,\n            pangkat_golongan,\n            pangkat_nama,\n            pangkat_tmt,\n            jabatan,\n            jabatan_nama_sort,\n            jabatantambahan_jabatan_id,\n            jabatantambahan_jabatan_name,\n            kedudukanjabatan_id,\n            kedudukanjabatan_id_terbaru,\n            eselon_terakhir_terbaru,\n            eselon,\n            tmt_pegawai,\n            kedudukankepegawaian_id,\n            jeniskedudukan_id,\n            jeniskedudukan_nama,\n            pendidikantingkat_id,\n            pendidikantingkat_name,\n            pendidikan_id,\n            pendidikan_name,\n            statuskepegawaian_id_terbaru,\n            sumber,\n            hirarki_label,\n            hirarki_score,\n            is_plt,\n            catatan_plt,\n            pegawaiplt_sk_no,\n            pegawaiplt_sk_tanggal,\n            pegawaiplt_tmt,\n            pegawaiplt_selesai_tanggal,\n            is_subjek_evaluasi,\n            is_eligible_target,\n            synced_at\n        ) VALUES (\n            p_id_periode,\n            v_item->>'nip',\n            v_item->>'id_jss',\n            COALESCE(v_item->>'nama_lengkap', v_item->>'nama'),\n            (v_item->>'opd_id')::INTEGER,\n            COALESCE(v_item->>'nama_opd', v_item->>'opd_nama'),\n            (v_item->>'pokja_id')::INTEGER,\n            COALESCE(v_item->>'nama_pokja', v_item->>'pokja_name'),\n            (v_item->>'pangkat_id')::INTEGER,\n            COALESCE(v_item->>'pangkat_golongan', v_item->>'pangkat_name'),\n            COALESCE(v_item->>'pangkat_nama', v_item->>'pangkat_golongan'),\n            (v_item->>'pangkat_tmt')::DATE,\n            COALESCE(v_item->>'jabatan', v_item->>'jabatan_nama'),\n            v_item->>'jabatan_nama_sort',\n            (v_item->>'jabatantambahan_jabatan_id')::INTEGER,\n            v_item->>'jabatantambahan_jabatan_name',\n            (v_item->>'kedudukanjabatan_id')::INTEGER,\n            (v_item->>'kedudukanjabatan_id_terbaru')::INTEGER,\n            v_eselon_num,\n            COALESCE(v_item->>'eselon', v_item->>'jabatan_eselon'),\n            (v_item->>'tmt_pegawai')::DATE,\n            (v_item->>'kedudukankepegawaian_id')::INTEGER,\n            (v_item->>'jeniskedudukan_id')::INTEGER,\n            COALESCE(v_item->>'jeniskedudukan_nama', v_item->>'jabatan_jenis'),\n            (v_item->>'pendidikantingkat_id')::INTEGER,\n            v_item->>'pendidikantingkat_name',\n            v_item->>'pendidikan_id',\n            v_item->>'pendidikan_name',\n            COALESCE((v_item->>'statuskepegawaian_id_terbaru')::INTEGER, 2),\n            v_sumber,\n            v_label,\n            v_score,\n            COALESCE((v_item->>'is_plt')::BOOLEAN, (v_item->>'pegawaiplt_sk_no' IS NOT NULL AND v_item->>'pegawaiplt_sk_no' <> '') OR (v_item->>'jabatantambahan_jabatan_id' IS NOT NULL), FALSE),\n            v_item->>'catatan_plt',\n            v_item->>'pegawaiplt_sk_no',\n            (v_item->>'pegawaiplt_sk_tanggal')::DATE,\n            (v_item->>'pegawaiplt_tmt')::DATE,\n            (v_item->>'pegawaiplt_selesai_tanggal')::DATE,\n            FALSE,\n            TRUE,\n            NOW()\n        )\n        ON CONFLICT (id_periode, nip) DO UPDATE SET\n            nama_lengkap = EXCLUDED.nama_lengkap,\n            id_jss_pengguna = COALESCE(EXCLUDED.id_jss_pengguna, trx_pegawai_periode_survei.id_jss_pengguna),\n            opd_id = EXCLUDED.opd_id,\n            nama_opd = EXCLUDED.nama_opd,\n            pokja_id = EXCLUDED.pokja_id,\n            nama_pokja = EXCLUDED.nama_pokja,\n            pangkat_id = EXCLUDED.pangkat_id,\n            pangkat_golongan = EXCLUDED.pangkat_golongan,\n            pangkat_nama = EXCLUDED.pangkat_nama,\n            pangkat_tmt = EXCLUDED.pangkat_tmt,\n            jabatan = EXCLUDED.jabatan,\n            jabatan_nama_sort = EXCLUDED.jabatan_nama_sort,\n            jabatantambahan_jabatan_id = EXCLUDED.jabatantambahan_jabatan_id,\n            jabatantambahan_jabatan_name = EXCLUDED.jabatantambahan_jabatan_name,\n            kedudukanjabatan_id = EXCLUDED.kedudukanjabatan_id,\n            kedudukanjabatan_id_terbaru = EXCLUDED.kedudukanjabatan_id_terbaru,\n            eselon_terakhir_terbaru = EXCLUDED.eselon_terakhir_terbaru,\n            eselon = EXCLUDED.eselon,\n            tmt_pegawai = EXCLUDED.tmt_pegawai,\n            kedudukankepegawaian_id = EXCLUDED.kedudukankepegawaian_id,\n            jeniskedudukan_id = EXCLUDED.jeniskedudukan_id,\n            jeniskedudukan_nama = EXCLUDED.jeniskedudukan_nama,\n            pendidikantingkat_id = EXCLUDED.pendidikantingkat_id,\n            pendidikantingkat_name = EXCLUDED.pendidikantingkat_name,\n            pendidikan_id = EXCLUDED.pendidikan_id,\n            pendidikan_name = EXCLUDED.pendidikan_name,\n            statuskepegawaian_id_terbaru = EXCLUDED.statuskepegawaian_id_terbaru,\n            sumber = EXCLUDED.sumber,\n            hirarki_label = EXCLUDED.hirarki_label,\n            hirarki_score = EXCLUDED.hirarki_score,\n            is_plt = EXCLUDED.is_plt,\n            catatan_plt = EXCLUDED.catatan_plt,\n            pegawaiplt_sk_no = EXCLUDED.pegawaiplt_sk_no,\n            pegawaiplt_sk_tanggal = EXCLUDED.pegawaiplt_sk_tanggal,\n            pegawaiplt_tmt = EXCLUDED.pegawaiplt_tmt,\n            pegawaiplt_selesai_tanggal = EXCLUDED.pegawaiplt_selesai_tanggal,\n            synced_at = NOW();\n\n        IF FOUND THEN\n            v_updated := v_updated + 1;\n        ELSE\n            v_inserted := v_inserted + 1;\n        END IF;\n    END LOOP;\n\n    -- Catat rekam sinkronisasi ke tabel audit log\n    INSERT INTO log_sinkronisasi_simpeg (\n        id_periode, sync_start_time, sync_end_time,\n        status_sinkronisasi, jumlah_total_asn,\n        jumlah_data_diperbarui, jumlah_data_anomali,\n        id_jss_operator\n    ) VALUES (\n        p_id_periode, v_start_time, NOW(),\n        'BERHASIL', v_total,\n        v_updated, v_anomali,\n        p_id_jss_operator\n    );\nEND;\n$$;",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00f0",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "nip": "198109042006041006",
        "id_jss_pengguna": "JSS-A0003",
        "nama_lengkap": "AAN SUPROBO, S.Kom.",
        "opd_id": 145,
        "nama_opd": "DINAS KOMUNIKASI INFORMATIKA DAN PERSANDIAN",
        "pokja_id": 2676,
        "nama_pokja": "BIDANG SISTEM INFORMASI DAN STATISTIK",
        "pangkat_id": 12,
        "pangkat_golongan": "III/d",
        "pangkat_nama": "Penata Tingkat I",
        "pangkat_tmt": "2021-04-01",
        "jabatan": "KEPALA BIDANG SISTEM INFORMASI DAN STATISTIK",
        "jabatan_nama_sort": "KEPALA BIDANG SISTEM INFORMASI DAN STATISTIK ",
        "jabatantambahan_jabatan_id": null,
        "jabatantambahan_jabatan_name": null,
        "kedudukanjabatan_id": 2077,
        "kedudukanjabatan_id_terbaru": 168195,
        "eselon_terakhir_terbaru": 6,
        "eselon": "Eselon III B",
        "tmt_pegawai": "2006-04-01",
        "kedudukankepegawaian_id": 1,
        "jeniskedudukan_id": 1,
        "jeniskedudukan_nama": "JABATAN FUNGSIONAL",
        "pendidikantingkat_id": 9,
        "pendidikantingkat_name": "S1",
        "pendidikan_id": "A5EB03E21982F6A0E040640A040252AD",
        "pendidikan_name": "S-1 SISTEM INFORMASI",
        "statuskepegawaian_id_terbaru": 2,
        "sumber": "Eselon IIIB",
        "hirarki_label": "III B",
        "hirarki_score": 5,
        "is_plt": false,
        "catatan_plt": null,
        "pegawaiplt_sk_no": null,
        "pegawaiplt_sk_tanggal": null,
        "pegawaiplt_tmt": null,
        "pegawaiplt_selesai_tanggal": null,
        "is_subjek_evaluasi": true,
        "is_eligible_target": true,
        "synced_at": "2026-01-16 02:15:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00f1",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "nip": "197003121995031001",
        "id_jss_pengguna": "JSS02-001",
        "nama_lengkap": "Hisyam Pratama, S.H., M.Hum.",
        "opd_id": 10,
        "nama_opd": "Sekretariat Daerah Kota Yogyakarta",
        "pokja_id": 101,
        "nama_pokja": "ASISTEN PEMERINTAHAN DAN KESRA",
        "pangkat_id": 42,
        "pangkat_golongan": "IV/d",
        "pangkat_nama": "Pembina Utama Madya",
        "pangkat_tmt": "2023-04-01",
        "jabatan": "Asisten Sekda Bidang Pemerintahan & Kesra",
        "jabatan_nama_sort": "ASISTEN SEKDA BIDANG PEMERINTAHAN DAN KESRA",
        "jabatantambahan_jabatan_id": null,
        "jabatantambahan_jabatan_name": null,
        "kedudukanjabatan_id": 1001,
        "kedudukanjabatan_id_terbaru": 150001,
        "eselon_terakhir_terbaru": 2,
        "eselon": "Eselon II A",
        "tmt_pegawai": "1995-03-01",
        "kedudukankepegawaian_id": 1,
        "jeniskedudukan_id": 2,
        "jeniskedudukan_nama": "JABATAN STRUKTURAL",
        "pendidikantingkat_id": 10,
        "pendidikantingkat_name": "S2",
        "pendidikan_id": "B1FC02D11980F6A0E040640A04021001",
        "pendidikan_name": "S-2 MAGISTER ILMU HUKUM",
        "statuskepegawaian_id_terbaru": 2,
        "sumber": "JPT",
        "hirarki_label": "II A",
        "hirarki_score": 7,
        "is_plt": false,
        "catatan_plt": null,
        "pegawaiplt_sk_no": null,
        "pegawaiplt_sk_tanggal": null,
        "pegawaiplt_tmt": null,
        "pegawaiplt_selesai_tanggal": null,
        "is_subjek_evaluasi": true,
        "is_eligible_target": true,
        "synced_at": "2026-01-16 02:15:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00f2",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "nip": "197204151998031005",
        "id_jss_pengguna": "JSS02-002",
        "nama_lengkap": "Ir. H. Burhan Tri Harjono, M.T.",
        "opd_id": 20,
        "nama_opd": "Dinas PUPKP Kota Yogyakarta",
        "pokja_id": 201,
        "nama_pokja": "PIMPINAN DINAS PUPKP",
        "pangkat_id": 41,
        "pangkat_golongan": "IV/c",
        "pangkat_nama": "Pembina Utama Muda",
        "pangkat_tmt": "2023-10-01",
        "jabatan": "Kepala Dinas PUPKP",
        "jabatan_nama_sort": "KEPALA DINAS PUPKP",
        "jabatantambahan_jabatan_id": null,
        "jabatantambahan_jabatan_name": null,
        "kedudukanjabatan_id": 1002,
        "kedudukanjabatan_id_terbaru": 150002,
        "eselon_terakhir_terbaru": 3,
        "eselon": "Eselon II B",
        "tmt_pegawai": "1998-03-01",
        "kedudukankepegawaian_id": 1,
        "jeniskedudukan_id": 2,
        "jeniskedudukan_nama": "JABATAN STRUKTURAL",
        "pendidikantingkat_id": 10,
        "pendidikantingkat_name": "S2",
        "pendidikan_id": "B1FC02D11980F6A0E040640A04021002",
        "pendidikan_name": "S-2 MAGISTER TEKNIK SIPIL",
        "statuskepegawaian_id_terbaru": 2,
        "sumber": "JPT",
        "hirarki_label": "II B",
        "hirarki_score": 6,
        "is_plt": false,
        "catatan_plt": null,
        "pegawaiplt_sk_no": null,
        "pegawaiplt_sk_tanggal": null,
        "pegawaiplt_tmt": null,
        "pegawaiplt_selesai_tanggal": null,
        "is_subjek_evaluasi": true,
        "is_eligible_target": true,
        "synced_at": "2026-01-16 02:15:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00f3",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "nip": "197609282002121006",
        "id_jss_pengguna": "JSS02-003",
        "nama_lengkap": "Drs. Reiza Hendro Wibowo, M.Si.",
        "opd_id": 145,
        "nama_opd": "Dinas PUPKP Kota Yogyakarta",
        "pokja_id": 301,
        "nama_pokja": "SEKRETARIAT DINAS KOMINFOSAN",
        "pangkat_id": 34,
        "pangkat_golongan": "IV/b",
        "pangkat_nama": "Pembina Tingkat I",
        "pangkat_tmt": "2022-10-01",
        "jabatan": "Sekretaris Dinas (Plt. Kepala Dinas PUPKP)",
        "jabatan_nama_sort": "SEKRETARIS DINAS KOMINFOSAN",
        "jabatantambahan_jabatan_id": 1002,
        "jabatantambahan_jabatan_name": "PLT KEPALA DINAS PUPKP",
        "kedudukanjabatan_id": 1003,
        "kedudukanjabatan_id_terbaru": 150003,
        "eselon_terakhir_terbaru": 5,
        "eselon": "Eselon III A",
        "tmt_pegawai": "2002-12-01",
        "kedudukankepegawaian_id": 1,
        "jeniskedudukan_id": 2,
        "jeniskedudukan_nama": "JABATAN STRUKTURAL",
        "pendidikantingkat_id": 10,
        "pendidikantingkat_name": "S2",
        "pendidikan_id": "B1FC02D11980F6A0E040640A04021003",
        "pendidikan_name": "S-2 MAGISTER ADMINISTRASI PUBLIK",
        "statuskepegawaian_id_terbaru": 2,
        "sumber": "Eselon IIIA",
        "hirarki_label": "III A",
        "hirarki_score": 5,
        "is_plt": true,
        "catatan_plt": "Mandat penugasan Plt Kepala Dinas PUPKP berdasarkan SK Walikota",
        "pegawaiplt_sk_no": "800.1.11.1 / 763",
        "pegawaiplt_sk_tanggal": "2026-03-31",
        "pegawaiplt_tmt": "2026-03-31",
        "pegawaiplt_selesai_tanggal": "2026-06-29",
        "is_subjek_evaluasi": true,
        "is_eligible_target": true,
        "synced_at": "2026-01-16 02:15:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00f4",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "nip": "198005172006041007",
        "id_jss_pengguna": "JSS02-004",
        "nama_lengkap": "Budi Arif Nugroho, S.T., M.Eng.",
        "opd_id": 20,
        "nama_opd": "Dinas PUPKP Kota Yogyakarta",
        "pokja_id": 202,
        "nama_pokja": "BIDANG BINA MARGA",
        "pangkat_id": 33,
        "pangkat_golongan": "IV/a",
        "pangkat_nama": "Pembina",
        "pangkat_tmt": "2024-04-01",
        "jabatan": "Kepala Bidang Bina Marga",
        "jabatan_nama_sort": "KEPALA BIDANG BINA MARGA",
        "jabatantambahan_jabatan_id": null,
        "jabatantambahan_jabatan_name": null,
        "kedudukanjabatan_id": 1004,
        "kedudukanjabatan_id_terbaru": 150004,
        "eselon_terakhir_terbaru": 6,
        "eselon": "Eselon III B",
        "tmt_pegawai": "2006-04-01",
        "kedudukankepegawaian_id": 1,
        "jeniskedudukan_id": 2,
        "jeniskedudukan_nama": "JABATAN STRUKTURAL",
        "pendidikantingkat_id": 10,
        "pendidikantingkat_name": "S2",
        "pendidikan_id": "B1FC02D11980F6A0E040640A04021004",
        "pendidikan_name": "S-2 MAGISTER TEKNIK TRANSPORTASI",
        "statuskepegawaian_id_terbaru": 2,
        "sumber": "Eselon IIIB",
        "hirarki_label": "III B",
        "hirarki_score": 5,
        "is_plt": false,
        "catatan_plt": null,
        "pegawaiplt_sk_no": null,
        "pegawaiplt_sk_tanggal": null,
        "pegawaiplt_tmt": null,
        "pegawaiplt_selesai_tanggal": null,
        "is_subjek_evaluasi": true,
        "is_eligible_target": true,
        "synced_at": "2026-01-16 02:15:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00f5",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "nip": "198402232009032008",
        "id_jss_pengguna": "JSS02-005",
        "nama_lengkap": "Bima Agus Wicaksono, S.STP., M.P.A.",
        "opd_id": 40,
        "nama_opd": "Dinas Komunikasi Informatika dan Persandian",
        "pokja_id": 401,
        "nama_pokja": "PIMPINAN KEMANTREN DANUREJAN",
        "pangkat_id": 32,
        "pangkat_golongan": "III/d",
        "pangkat_nama": "Penata Tingkat I",
        "pangkat_tmt": "2023-10-01",
        "jabatan": "Kasubag Umum & Kepegawaian",
        "jabatan_nama_sort": "MANTRI ANOM DANUREJAN",
        "jabatantambahan_jabatan_id": null,
        "jabatantambahan_jabatan_name": null,
        "kedudukanjabatan_id": 1005,
        "kedudukanjabatan_id_terbaru": 150005,
        "eselon_terakhir_terbaru": 7,
        "eselon": "Eselon IV A",
        "tmt_pegawai": "2009-03-01",
        "kedudukankepegawaian_id": 1,
        "jeniskedudukan_id": 2,
        "jeniskedudukan_nama": "JABATAN STRUKTURAL",
        "pendidikantingkat_id": 10,
        "pendidikantingkat_name": "S2",
        "pendidikan_id": "B1FC02D11980F6A0E040640A04021005",
        "pendidikan_name": "S-2 MAGISTER ADMINISTRASI PUBLIK",
        "statuskepegawaian_id_terbaru": 2,
        "sumber": "Eselon IVA",
        "hirarki_label": "IV A",
        "hirarki_score": 3,
        "is_plt": false,
        "catatan_plt": null,
        "pegawaiplt_sk_no": null,
        "pegawaiplt_sk_tanggal": null,
        "pegawaiplt_tmt": null,
        "pegawaiplt_selesai_tanggal": null,
        "is_subjek_evaluasi": false,
        "is_eligible_target": true,
        "synced_at": "2026-01-16 02:15:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00f6",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "nip": "198811052011011009",
        "id_jss_pengguna": "JSS02-006",
        "nama_lengkap": "Bagas Sulistyawan, S.Kom.",
        "opd_id": 145,
        "nama_opd": "Dinas Komunikasi Informatika dan Persandian",
        "pokja_id": 2676,
        "nama_pokja": "BIDANG SISTEM INFORMASI DAN STATISTIK",
        "pangkat_id": 32,
        "pangkat_golongan": "III/d",
        "pangkat_nama": "Penata Tingkat I",
        "pangkat_tmt": "2023-04-01",
        "jabatan": "Pranata Komputer (KTK)",
        "jabatan_nama_sort": "PRANATA KOMPUTER AHLI MUDA",
        "jabatantambahan_jabatan_id": 901,
        "jabatantambahan_jabatan_name": "KETUA TIM KERJA PENGEMBANGAN APLIKASI INFORMATIKA",
        "kedudukanjabatan_id": 2088,
        "kedudukanjabatan_id_terbaru": 169001,
        "eselon_terakhir_terbaru": 99,
        "eselon": "Non-Eselon",
        "tmt_pegawai": "2011-01-01",
        "kedudukankepegawaian_id": 1,
        "jeniskedudukan_id": 1,
        "jeniskedudukan_nama": "JABATAN FUNGSIONAL",
        "pendidikantingkat_id": 9,
        "pendidikantingkat_name": "S1",
        "pendidikan_id": "A5EB03E21982F6A0E040640A040252AE",
        "pendidikan_name": "S-1 TEKNIK INFORMATIKA",
        "statuskepegawaian_id_terbaru": 2,
        "sumber": "Ketua Tim Kerja",
        "hirarki_label": "KTK",
        "hirarki_score": 3,
        "is_plt": false,
        "catatan_plt": null,
        "pegawaiplt_sk_no": null,
        "pegawaiplt_sk_tanggal": null,
        "pegawaiplt_tmt": null,
        "pegawaiplt_selesai_tanggal": null,
        "is_subjek_evaluasi": false,
        "is_eligible_target": false,
        "synced_at": "2026-01-16 02:15:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e00f7",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0200",
        "nip": "198402232009032008",
        "id_jss_pengguna": "JSS02-005",
        "nama_lengkap": "Bima Agus Wicaksono, S.STP., M.P.A.",
        "opd_id": 40,
        "nama_opd": "Dinas Pekerjaan Umum Perumahan dan Kawasan Permukiman",
        "pokja_id": 401,
        "nama_pokja": "PIMPINAN KEMANTREN DANUREJAN",
        "pangkat_id": 32,
        "pangkat_golongan": "III/d",
        "pangkat_nama": "Penata Tingkat I",
        "pangkat_tmt": "2023-10-01",
        "jabatan": "Kepala Bidang Tata Ruang",
        "jabatan_nama_sort": "MANTRI ANOM DANUREJAN",
        "jabatantambahan_jabatan_id": null,
        "jabatantambahan_jabatan_name": null,
        "kedudukanjabatan_id": 1005,
        "kedudukanjabatan_id_terbaru": 150005,
        "eselon_terakhir_terbaru": 7,
        "eselon": "Eselon III B",
        "tmt_pegawai": "2009-03-01",
        "kedudukankepegawaian_id": 1,
        "jeniskedudukan_id": 2,
        "jeniskedudukan_nama": "JABATAN STRUKTURAL",
        "pendidikantingkat_id": 10,
        "pendidikantingkat_name": "S2",
        "pendidikan_id": "B1FC02D11980F6A0E040640A04021005",
        "pendidikan_name": "S-2 MAGISTER ADMINISTRASI PUBLIK",
        "statuskepegawaian_id_terbaru": 2,
        "sumber": "Eselon IIIB",
        "hirarki_label": "III B",
        "hirarki_score": 5,
        "is_plt": false,
        "catatan_plt": "Promosi Eselon III.b & Mutasi OPD Terhitung TMT 01-01-2026",
        "pegawaiplt_sk_no": null,
        "pegawaiplt_sk_tanggal": null,
        "pegawaiplt_tmt": null,
        "pegawaiplt_selesai_tanggal": null,
        "is_subjek_evaluasi": true,
        "is_eligible_target": true,
        "synced_at": "2026-02-01 08:30:00+07"
      }
    ]
  },
  {
    "tableName": "trx_anggota_tim_survei",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_anggota_tim_survei (Transaksi Survei 360)",
    "description": "Tabel susunan personel tim kerja operasional pelaksana survei berdasarkan Surat Keputusan (SK) dengan hirarki Leader dan Staf Pembantu per divisi (Verifikator APIP adalah Role Sistem mandiri).",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik keanggotaan tim."
      },
      {
        "name": "id_periode",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke siklus survei `trx_periode_survei.id`."
      },
      {
        "name": "id_jss_pengguna",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan akun personel ke `ms_pengguna.id_jss`."
      },
      {
        "name": "peran_tim",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Peran spesifik operasional dalam tim (`KETUA_TIM`, `PJ_PENYUSUN_INSTRUMEN`, `STAF_PENYUSUN_INSTRUMEN`, `PJ_OPERATOR_SIMPEG`, `STAF_OPERATOR_SIMPEG`). Status kepemimpinan (PJ/Leader) melekat langsung pada nilai peran."
      },
      {
        "name": "kategori_tim",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Divisi tim kerja (`PIMPINAN`, `PENYUSUN_INSTRUMEN`, `OPERATOR_SIMPEG`)."
      },
      {
        "name": "id_jss_penanggung_jawab",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan akun penanggung jawab/leader jika posisi sebagai staf pembantu."
      },
      {
        "name": "assigned_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu penetapan penugasan tim."
      }
    ],
    "ddl": "CREATE TABLE trx_anggota_tim_survei (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,\r\n    id_jss_pengguna VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE RESTRICT,\r\n    peran_tim VARCHAR(50) NOT NULL\r\n        CHECK (peran_tim IN ('KETUA_TIM', 'PJ_PENYUSUN_INSTRUMEN', 'STAF_PENYUSUN_INSTRUMEN', 'PJ_OPERATOR_SIMPEG', 'STAF_OPERATOR_SIMPEG')),\r\n    kategori_tim VARCHAR(50) NOT NULL\r\n        CHECK (kategori_tim IN ('PIMPINAN', 'PENYUSUN_INSTRUMEN', 'OPERATOR_SIMPEG')),\r\n    id_jss_penanggung_jawab VARCHAR(50) REFERENCES ms_pengguna(id_jss) ON DELETE SET NULL,\r\n    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    CONSTRAINT uq_trx_anggota_tim UNIQUE (id_periode, id_jss_pengguna, peran_tim)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0111",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_jss_pengguna": "JSS01-001",
        "peran_tim": "PENGARAH",
        "kategori_tim": "TIM_INTI_KOTA",
        "id_jss_penanggung_jawab": null,
        "assigned_at": "2026-01-02 09:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0112",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_jss_pengguna": "JSS01-002",
        "peran_tim": "VERIFIKATOR",
        "kategori_tim": "TIM_PENGAWASAN_APIP",
        "id_jss_penanggung_jawab": "JSS01-001",
        "assigned_at": "2026-01-02 09:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0113",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_jss_pengguna": "JSS01-004",
        "peran_tim": "OPERATOR",
        "kategori_tim": "TIM_OPERASIONAL_OPD",
        "id_jss_penanggung_jawab": "JSS01-001",
        "assigned_at": "2026-01-02 09:00:00+07"
      }
    ]
  },
  {
    "tableName": "trx_sasaran_evaluasi_survei",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_sasaran_evaluasi_survei (Transaksi Survei 360)",
    "description": "Tabel penetapan formal pejabat ASN yang menjadi sasaran evaluasi 360° (Ratee) yang diseleksi di Langkah 3, lengkap dengan informasi masa jabatan asli, status & masa jabatan Plt, serta status verifikasi APIP.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik sasaran evaluasi."
      },
      {
        "name": "id_periode",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke `trx_periode_survei.id`."
      },
      {
        "name": "id_pegawai_periode",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke record snapshot kepegawaian `trx_pegawai_periode_survei.id`."
      },
      {
        "name": "id_jss_pengguna",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan akun sasaran (`ms_pengguna.id_jss`)."
      },
      {
        "name": "tingkat_eselon",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Jenjang eselon pejabat sasaran saat dievaluasi."
      },
      {
        "name": "nama_jabatan",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nama jabatan pejabat saat dievaluasi."
      },
      {
        "name": "is_plt",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": "false",
        "description": "Status kepemilikan jabatan Plt (validasi utama percabangan hierarki evaluator)."
      },
      {
        "name": "id_jss_atasan_plt",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan akun atasan di unit kerja Plt jika sasaran berstatus Plt."
      },
      {
        "name": "mode_evaluasi_plt",
        "type": "VARCHAR(30)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "'DUAL_TREE'",
        "description": "Mode evaluasi untuk pejabat Plt: DUAL_TREE, PLT_ONLY, DEFINITIF_ONLY."
      },
      {
        "name": "tanggal_mulai_jabatan",
        "type": "DATE",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Tanggal mulai mengemban jabatan terkini dari SIMPEG."
      },
      {
        "name": "masa_jabatan_asli_hari",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Informasi lama masa jabatan asli saat snapshot evaluasi dihitung (hari dari tmt_pegawai)."
      },
      {
        "name": "masa_jabatan_plt_hari",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Informasi lama masa jabatan Plt saat snapshot evaluasi dihitung (hari dari pegawaiplt_sk_tanggal)."
      },
      {
        "name": "catatan_kelayakan",
        "type": "TEXT",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Catatan informasional/keterangan penugasan sasaran evaluasi."
      },
      {
        "name": "is_verified",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": "true",
        "description": "Status persetujuan verifikasi uji petik APIP."
      }
    ],
    "ddl": "CREATE TABLE trx_sasaran_evaluasi_survei (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,\r\n    id_pegawai_periode UUID NOT NULL REFERENCES trx_pegawai_periode_survei(id) ON DELETE CASCADE,\r\n    id_jss_pengguna VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE RESTRICT,\r\n    tingkat_eselon VARCHAR(50) NOT NULL,\r\n    nama_jabatan VARCHAR(255) NOT NULL,\r\n    is_plt BOOLEAN NOT NULL DEFAULT FALSE,\r\n    id_jss_atasan_plt VARCHAR(50) REFERENCES ms_pengguna(id_jss) ON DELETE SET NULL,\r\n    mode_evaluasi_plt VARCHAR(30) NOT NULL DEFAULT 'DUAL_TREE'\r\n        CHECK (mode_evaluasi_plt IN ('DUAL_TREE', 'PLT_ONLY', 'DEFINITIF_ONLY')),\r\n    tanggal_mulai_jabatan DATE,\r\n    masa_jabatan_asli_hari INTEGER,\r\n    masa_jabatan_plt_hari INTEGER,\r\n    catatan_kelayakan TEXT,\r\n    is_verified BOOLEAN NOT NULL DEFAULT FALSE,\r\n    CONSTRAINT uq_trx_sasaran_evaluasi UNIQUE (id_periode, id_jss_pengguna),\r\n    CONSTRAINT uq_trx_sasaran_evaluasi_pegawai UNIQUE (id_periode, id_pegawai_periode)\r\n);\r\n\r\nCREATE INDEX idx_trx_sasaran_evaluasi_survei_periode ON trx_sasaran_evaluasi_survei(id_periode);\r\nCREATE INDEX idx_trx_sasaran_evaluasi_survei_pegawai ON trx_sasaran_evaluasi_survei(id_pegawai_periode);\r\nCREATE INDEX idx_trx_sasaran_evaluasi_survei_jss ON trx_sasaran_evaluasi_survei(id_jss_pengguna);\r\nCREATE INDEX idx_trx_sasaran_evaluasi_survei_atasan_plt ON trx_sasaran_evaluasi_survei(id_jss_atasan_plt);\r\nCREATE INDEX idx_trx_sasaran_evaluasi_survei_plt ON trx_sasaran_evaluasi_survei(id_periode, is_plt) WHERE is_plt = TRUE;",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0121",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_pegawai_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e00f1",
        "id_jss_pengguna": "JSS02-002",
        "tingkat_eselon": "II.b",
        "nama_jabatan": "Kepala Dinas PUPKP",
        "is_plt": false,
        "id_jss_atasan_plt": null,
        "mode_evaluasi_plt": "DEFINITIF_ONLY",
        "tanggal_mulai_jabatan": "2021-03-01",
        "masa_jabatan_asli_hari": 1780,
        "masa_jabatan_plt_hari": null,
        "catatan_kelayakan": "Pejabat definitif aktif. Masa jabatan asli 1.780 hari. Memenuhi kuota rater.",
        "is_verified": true
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0122",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_pegawai_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e00f2",
        "id_jss_pengguna": "JSS02-003",
        "tingkat_eselon": "III.a",
        "nama_jabatan": "Sekretaris Dinas PUPKP",
        "is_plt": true,
        "id_jss_atasan_plt": "JSS02-002",
        "mode_evaluasi_plt": "DUAL_TREE",
        "tanggal_mulai_jabatan": "2023-01-15",
        "masa_jabatan_asli_hari": 1100,
        "masa_jabatan_plt_hari": 90,
        "catatan_kelayakan": "Memiliki jabatan tambahan Plt (SK 800.1.11.1 / 763). Mode evaluasi Dual Tree aktif.",
        "is_verified": true
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0123",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_pegawai_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e00f3",
        "id_jss_pengguna": "JSS02-004",
        "tingkat_eselon": "III.b",
        "nama_jabatan": "Kepala Bidang Bina Marga",
        "is_plt": false,
        "id_jss_atasan_plt": null,
        "mode_evaluasi_plt": "DEFINITIF_ONLY",
        "tanggal_mulai_jabatan": "2024-02-01",
        "masa_jabatan_asli_hari": 720,
        "masa_jabatan_plt_hari": null,
        "catatan_kelayakan": "Pejabat definitif aktif. Masa jabatan asli 720 hari. Kuota rater terpenuhi.",
        "is_verified": true
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0124",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_pegawai_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e00f4",
        "id_jss_pengguna": "JSS02-005",
        "tingkat_eselon": "IV.a",
        "nama_jabatan": "Kasubag Umum & Kepegawaian",
        "is_plt": false,
        "id_jss_atasan_plt": null,
        "mode_evaluasi_plt": "DEFINITIF_ONLY",
        "tanggal_mulai_jabatan": "2024-06-01",
        "masa_jabatan_asli_hari": 600,
        "masa_jabatan_plt_hari": null,
        "catatan_kelayakan": "Pejabat definitif aktif. Masa jabatan asli 600 hari. Kuota rater terpenuhi.",
        "is_verified": true
      }
    ]
  },
  {
    "tableName": "trx_dimensi_periode",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_dimensi_periode (Transaksi Survei 360)",
    "description": "Tabel aktivasi dan pembobotan parameter dimensi per periode survei yang menghubungkan siklus survei dengan Master Bank Soal Global.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik aktivasi dimensi periode."
      },
      {
        "name": "id_periode",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke siklus survei `trx_periode_survei.id`."
      },
      {
        "name": "id_dimensi",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke master dimensi `cfg_dimensi.id`."
      },
      {
        "name": "persentase_bobot",
        "type": "NUMERIC(5,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Bobot persentase dimensi terhadap total 100.00% pada periode terkait."
      },
      {
        "name": "urutan_tampilan",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Urutan kartu dimensi pada kuesioner periode terkait."
      },
      {
        "name": "is_active",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": "true",
        "description": "Status keaktifan dimensi pada periode terkait."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu penetapan dimensi pada periode."
      }
    ],
    "ddl": "CREATE TABLE trx_dimensi_periode (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,\r\n    id_dimensi UUID NOT NULL REFERENCES cfg_dimensi(id) ON DELETE RESTRICT,\r\n    persentase_bobot NUMERIC(5,2) NOT NULL CHECK (persentase_bobot >= 0 AND persentase_bobot <= 100),\r\n    urutan_tampilan INTEGER NOT NULL DEFAULT 1,\r\n    is_active BOOLEAN NOT NULL DEFAULT TRUE,\r\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    CONSTRAINT uq_trx_dimensi_periode UNIQUE (id_periode, id_dimensi)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0131",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0031",
        "persentase_bobot": 15,
        "urutan_tampilan": 1,
        "is_active": true,
        "created_at": "2026-01-03 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0132",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0032",
        "persentase_bobot": 15,
        "urutan_tampilan": 2,
        "is_active": true,
        "created_at": "2026-01-03 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0133",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0033",
        "persentase_bobot": 15,
        "urutan_tampilan": 3,
        "is_active": true,
        "created_at": "2026-01-03 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0134",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0034",
        "persentase_bobot": 15,
        "urutan_tampilan": 4,
        "is_active": true,
        "created_at": "2026-01-03 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0135",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0035",
        "persentase_bobot": 15,
        "urutan_tampilan": 5,
        "is_active": true,
        "created_at": "2026-01-03 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0136",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0036",
        "persentase_bobot": 15,
        "urutan_tampilan": 6,
        "is_active": true,
        "created_at": "2026-01-03 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0137",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0037",
        "persentase_bobot": 10,
        "urutan_tampilan": 7,
        "is_active": true,
        "created_at": "2026-01-03 08:00:00+07"
      }
    ]
  },
  {
    "tableName": "trx_penugasan_survei",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_penugasan_survei (Transaksi Survei 360)",
    "description": "Tabel penugasan responden penilai (Rater) untuk menilai sasaran (Ratee) yang dilengkapi gerbang Pakta Kerahasiaan (NDA).",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik penugasan rater."
      },
      {
        "name": "id_periode",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke `trx_periode_survei.id`."
      },
      {
        "name": "id_jss_sasaran",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan akun sasaran yang dinilai."
      },
      {
        "name": "id_jss_penilai",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan akun penilai yang ditugaskan."
      },
      {
        "name": "id_kategori_hubungan",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke `ref_kategori_hubungan.id` (`ATASAN`, `SEJAWAT`, `BAWAHAN`)."
      },
      {
        "name": "status_penugasan",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Status kuesioner (`BELUM_MENGISI`, `NDA_DISETUJUI`, `DRAFT_TERSIMPAN`, `SELESAI_DIKIRIM`)."
      },
      {
        "name": "nda_agreed",
        "type": "BOOLEAN",
        "typeCategory": "boolean",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Penanda persetujuan lembar Pakta Kerahasiaan Digital (NDA)."
      },
      {
        "name": "nda_agreed_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu persetujuan Pakta Kerahasiaan ditandatangani digital."
      },
      {
        "name": "assigned_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu penetapan roster penilai."
      },
      {
        "name": "completed_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu pengiriman kuesioner selesai."
      }
    ],
    "ddl": "CREATE TABLE trx_penugasan_survei (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,\r\n    id_jss_sasaran VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE CASCADE,\r\n    id_jss_penilai VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE CASCADE,\r\n    id_kategori_hubungan UUID NOT NULL REFERENCES ref_kategori_hubungan(id) ON DELETE RESTRICT,\r\n    status_penugasan VARCHAR(50) NOT NULL DEFAULT 'BELUM_MENGISI'\r\n        CHECK (status_penugasan IN ('BELUM_MENGISI', 'NDA_DISETUJUI', 'DRAFT_TERSIMPAN', 'SELESAI_DIKIRIM')),\r\n    nda_agreed BOOLEAN NOT NULL DEFAULT FALSE,\r\n    nda_agreed_at TIMESTAMPTZ,\r\n    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    completed_at TIMESTAMPTZ,\r\n    CONSTRAINT uq_trx_penugasan UNIQUE (id_periode, id_jss_sasaran, id_jss_penilai),\r\n    CONSTRAINT chk_trx_penugasan_non_self CHECK (id_jss_sasaran <> id_jss_penilai)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0151",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_jss_sasaran": "JSS02-003",
        "id_jss_penilai": "JSS02-002",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0011",
        "status_penugasan": "COMPLETED",
        "nda_agreed": true,
        "nda_agreed_at": "2026-02-02 10:00:00+07",
        "assigned_at": "2026-02-01 08:00:00+07",
        "completed_at": "2026-02-02 10:45:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0152",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_jss_sasaran": "JSS02-003",
        "id_jss_penilai": "JSS02-004",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0012",
        "status_penugasan": "COMPLETED",
        "nda_agreed": true,
        "nda_agreed_at": "2026-02-03 14:10:00+07",
        "assigned_at": "2026-02-01 08:00:00+07",
        "completed_at": "2026-02-03 14:55:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0153",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_jss_sasaran": "JSS02-003",
        "id_jss_penilai": "JSS02-005",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0013",
        "status_penugasan": "COMPLETED",
        "nda_agreed": true,
        "nda_agreed_at": "2026-02-04 09:20:00+07",
        "assigned_at": "2026-02-01 08:00:00+07",
        "completed_at": "2026-02-04 10:05:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0154",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_jss_sasaran": "JSS02-002",
        "id_jss_penilai": "JSS01-001",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0011",
        "status_penugasan": "IN_PROGRESS",
        "nda_agreed": true,
        "nda_agreed_at": "2026-02-05 11:00:00+07",
        "assigned_at": "2026-02-01 08:00:00+07",
        "completed_at": null
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0155",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_jss_sasaran": "JSS02-004",
        "id_jss_penilai": "JSS02-007",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0013",
        "status_penugasan": "PENDING",
        "nda_agreed": false,
        "nda_agreed_at": null,
        "assigned_at": "2026-02-01 08:00:00+07",
        "completed_at": null
      }
    ]
  },
  {
    "tableName": "trx_respon_survei",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_respon_survei (Transaksi Survei 360)",
    "description": "Contoh model data respons survei.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik rekaman respons kuesioner."
      },
      {
        "name": "id_periode",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke `trx_periode_survei.id`."
      },
      {
        "name": "id_jss_sasaran",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan akun sasaran yang dinilai."
      },
      {
        "name": "id_kategori_hubungan",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan kategori relasi penilai."
      },
      {
        "name": "id_penugasan",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Token penugasan untuk validasi integritas pengiriman 1-kali."
      },
      {
        "name": "submitted_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu penyerahan respons kuesioner ke sistem."
      }
    ],
    "ddl": "CREATE TABLE trx_respon_survei (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,\r\n    id_jss_sasaran VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE RESTRICT,\r\n    id_kategori_hubungan UUID NOT NULL REFERENCES ref_kategori_hubungan(id) ON DELETE RESTRICT,\r\n    id_penugasan UUID NOT NULL REFERENCES trx_penugasan_survei(id) ON DELETE RESTRICT,\r\n    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),\r\n    CONSTRAINT uq_trx_respon_penugasan UNIQUE (id_penugasan)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0161",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_jss_sasaran": "JSS02-003",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0011",
        "id_penugasan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0151",
        "submitted_at": "2026-02-02 10:45:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0162",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_jss_sasaran": "JSS02-003",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0012",
        "id_penugasan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0152",
        "submitted_at": "2026-02-03 14:55:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0163",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_jss_sasaran": "JSS02-003",
        "id_kategori_hubungan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0013",
        "id_penugasan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0153",
        "submitted_at": "2026-02-04 10:05:00+07"
      }
    ]
  },
  {
    "tableName": "trx_detail_respon_survei",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_detail_respon_survei (Transaksi Survei 360)",
    "description": "Tabel rincian jawaban butir indikator kuesioner adaptif, referensi opsi jawaban BARS terpilih, skor bobot poin, dan saran kualitatif.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik detail respons."
      },
      {
        "name": "id_respon",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": false,
        "defaultValue": null,
        "description": "Rujukan ke trx_respon_survei.id (ON DELETE CASCADE)."
      },
      {
        "name": "id_pertanyaan",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": false,
        "defaultValue": null,
        "description": "Rujukan butir ke trx_pertanyaan.id (ON DELETE RESTRICT)."
      },
      {
        "name": "id_opsi_jawaban",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan opsi skala terpilih ke trx_opsi_jawaban_pertanyaan.id (ON DELETE RESTRICT)."
      },
      {
        "name": "skor_nilai",
        "type": "NUMERIC(4,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": null,
        "description": "Skor level jawaban yang dipilih (misal: 1.00, 2.00, 3.00, 4.00; CHECK skor_nilai >= 1)."
      },
      {
        "name": "bobot_poin",
        "type": "NUMERIC(5,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "0.00",
        "description": "Nilai bobot poin konversi dari opsi yang dipilih (0.00 s.d 100.00 pt)."
      },
      {
        "name": "catatan_saran",
        "type": "TEXT",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Rekomendasi/catatan perilaku kualitatif."
      }
    ],
    "ddl": "CREATE TABLE trx_detail_respon_survei (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_respon UUID NOT NULL REFERENCES trx_respon_survei(id) ON DELETE CASCADE,\r\n    id_pertanyaan UUID NOT NULL REFERENCES trx_pertanyaan(id) ON DELETE RESTRICT,\r\n    id_opsi_jawaban UUID REFERENCES trx_opsi_jawaban_pertanyaan(id) ON DELETE RESTRICT,\r\n    skor_nilai NUMERIC(4,2) NOT NULL CHECK (skor_nilai >= 1),\r\n    bobot_poin NUMERIC(5,2) NOT NULL DEFAULT 0.00 CHECK (bobot_poin >= 0 AND bobot_poin <= 100),\r\n    catatan_saran TEXT,\r\n    CONSTRAINT uq_trx_detail_respon_pertanyaan UNIQUE (id_respon, id_pertanyaan)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0171",
        "id_respon": "0192e4a8-6f14-7291-8b20-1a2f4c6e0161",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0081",
        "id_opsi_jawaban": "0192e4a8-6f14-7291-8b20-1a2f4c6e0204",
        "skor_nilai": 4.0,
        "bobot_poin": 100.0,
        "catatan_saran": "Sangat responsif dan memiliki inisiatif koordinasi tinggi dengan pimpinan."
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0172",
        "id_respon": "0192e4a8-6f14-7291-8b20-1a2f4c6e0161",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0082",
        "id_opsi_jawaban": "0192e4a8-6f14-7291-8b20-1a2f4c6e0208",
        "skor_nilai": 4.0,
        "bobot_poin": 100.0,
        "catatan_saran": "Akuntabilitas anggaran dan ketepatan pelaporan kinerja sangat prima."
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0173",
        "id_respon": "0192e4a8-6f14-7291-8b20-1a2f4c6e0162",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0081",
        "id_opsi_jawaban": "0192e4a8-6f14-7291-8b20-1a2f4c6e0203",
        "skor_nilai": 3.0,
        "bobot_poin": 75.0,
        "catatan_saran": "Kerja sama antar bidang berjalan lancar dan suportif."
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0174",
        "id_respon": "0192e4a8-6f14-7291-8b20-1a2f4c6e0162",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0082",
        "id_opsi_jawaban": "0192e4a8-6f14-7291-8b20-1a2f4c6e0207",
        "skor_nilai": 3.0,
        "bobot_poin": 75.0,
        "catatan_saran": "Selalu membagikan informasi regulasi anggaran tepat waktu."
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0175",
        "id_respon": "0192e4a8-6f14-7291-8b20-1a2f4c6e0163",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0081",
        "id_opsi_jawaban": "0192e4a8-6f14-7291-8b20-1a2f4c6e0204",
        "skor_nilai": 4.0,
        "bobot_poin": 100.0,
        "catatan_saran": "Selalu membimbing bawahan dan memberikan arahan kerja yang jelas."
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0176",
        "id_respon": "0192e4a8-6f14-7291-8b20-1a2f4c6e0163",
        "id_pertanyaan": "0192e4a8-6f14-7291-8b20-1a2f4c6e0082",
        "id_opsi_jawaban": "0192e4a8-6f14-7291-8b20-1a2f4c6e0208",
        "skor_nilai": 4.0,
        "bobot_poin": 100.0,
        "catatan_saran": "Transparan dan adil dalam pembagian tugas staf."
      }
    ]
  },
  {
    "tableName": "trx_nilai_resmi_survei",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_nilai_resmi_survei (Transaksi Survei 360)",
    "description": "Tabel agregasi kalkulasi skor akhir resmi 3 rater, pemetaan koordinat Matriks 2D (Sumbu X vs Sumbu Y ABS), dan klasifikasi 4 Kuadran APIP.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik skor resmi."
      },
      {
        "name": "id_periode",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke `trx_periode_survei.id`."
      },
      {
        "name": "id_jss_sasaran",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan akun sasaran penerima nilai."
      },
      {
        "name": "skor_atasan",
        "type": "NUMERIC(5,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Rata-rata skor tertimbang tier Atasan."
      },
      {
        "name": "skor_sejawat",
        "type": "NUMERIC(5,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Rata-rata skor tertimbang tier Sejawat."
      },
      {
        "name": "skor_bawahan",
        "type": "NUMERIC(5,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Rata-rata skor tertimbang tier Bawahan."
      },
      {
        "name": "skor_akhir",
        "type": "NUMERIC(5,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Skor komposit akhir 360° (skala 0–100)."
      },
      {
        "name": "skor_sumbu_x",
        "type": "NUMERIC(5,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nilai absis horizontal Sumbu X (Indeks Capaian 360°, skala 1.00 s.d 4.00, ambang batas Standar Nilai $X \\ge 3.20$)."
      },
      {
        "name": "skor_sumbu_y",
        "type": "NUMERIC(5,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nilai ordinat vertikal Sumbu Y (Kesenjangan Persepsi Atasan vs Bawahan: $Y = |\\bar{S}_{\\text{Atasan}} - \\bar{S}_{\\text{Bawahan}}|$, skala 0.00 s.d 3.00, ambang batas kesenjangan APIP $Y > 0.50$)."
      },
      {
        "name": "kuadran_apip",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Klasifikasi 4 Kuadran APIP (`Q1_RED_FLAG`, `Q2_BLIND_SPOT`, `Q3_SADAR_KAPABILITAS`, `Q4_TELADAN_SEJATI`)."
      },
      {
        "name": "predikat_nilai",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Kategori predikat (`Sangat Baik`, `Baik`, `Butuh Perbaikan`, `Kurang`)."
      },
      {
        "name": "ratified_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu pengesahan skor oleh Inspektur."
      }
    ],
    "ddl": "CREATE TABLE trx_nilai_resmi_survei (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,\r\n    id_jss_sasaran VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE RESTRICT,\r\n    skor_atasan NUMERIC(5,2) NOT NULL CHECK (skor_atasan >= 0 AND skor_atasan <= 100),\r\n    skor_sejawat NUMERIC(5,2) NOT NULL CHECK (skor_sejawat >= 0 AND skor_sejawat <= 100),\r\n    skor_bawahan NUMERIC(5,2) NOT NULL CHECK (skor_bawahan >= 0 AND skor_bawahan <= 100),\r\n    skor_akhir NUMERIC(5,2) NOT NULL CHECK (skor_akhir >= 0 AND skor_akhir <= 100),\r\n    skor_sumbu_x NUMERIC(5,2) CHECK (skor_sumbu_x >= 1.00 AND skor_sumbu_x <= 4.00),\r\n    skor_sumbu_y NUMERIC(5,2) CHECK (skor_sumbu_y >= 0.00 AND skor_sumbu_y <= 3.00),\r\n    kuadran_apip VARCHAR(30) CHECK (\r\n        kuadran_apip IN ('Q1_RED_FLAG', 'Q2_BLIND_SPOT', 'Q3_SADAR_KAPABILITAS', 'Q4_TELADAN_SEJATI')\r\n    ),\r\n    predikat_nilai VARCHAR(50) NOT NULL,\r\n    ratified_at TIMESTAMPTZ,\r\n    CONSTRAINT uq_trx_nilai_resmi UNIQUE (id_periode, id_jss_sasaran)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0181",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "id_jss_sasaran": "JSS02-003",
        "skor_atasan": 3.85,
        "skor_sejawat": 3.65,
        "skor_bawahan": 3.9,
        "skor_akhir": 3.78,
        "skor_sumbu_x": 3.8,
        "skor_sumbu_y": 3.75,
        "kuadran_apip": "KUADRAN_1",
        "predikat_nilai": "SANGAT_BAIK",
        "ratified_at": null
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0182",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0200",
        "id_jss_sasaran": "JSS02-002",
        "skor_atasan": 3.92,
        "skor_sejawat": 3.8,
        "skor_bawahan": 3.88,
        "skor_akhir": 3.86,
        "skor_sumbu_x": 3.88,
        "skor_sumbu_y": 3.84,
        "kuadran_apip": "KUADRAN_1",
        "predikat_nilai": "SANGAT_BAIK",
        "ratified_at": "2025-12-05 14:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0183",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0200",
        "id_jss_sasaran": "JSS02-004",
        "skor_atasan": 3.4,
        "skor_sejawat": 3.25,
        "skor_bawahan": 3.5,
        "skor_akhir": 3.36,
        "skor_sumbu_x": 3.35,
        "skor_sumbu_y": 3.38,
        "kuadran_apip": "KUADRAN_2",
        "predikat_nilai": "BAIK",
        "ratified_at": "2025-12-05 14:00:00+07"
      }
    ]
  },
  {
    "tableName": "trx_skor_dimensi_survei",
    "category": "trx_",
    "categoryLabel": "Transactions",
    "displayName": "trx_skor_dimensi_survei (Transaksi Survei 360)",
    "description": "Tabel agregasi rincian nilai per-dimensi untuk menyajikan Spider Web Radar Chart komparatif 3 seri data (Atasan, Sejawat, Bawahan).",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik skor dimensi."
      },
      {
        "name": "id_nilai_resmi",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke skor resmi `trx_nilai_resmi_survei.id`."
      },
      {
        "name": "id_dimensi",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke master dimensi `cfg_dimensi.id`."
      },
      {
        "name": "skor_atasan",
        "type": "NUMERIC(5,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Rata-rata nilai dimensi dari kelompok Atasan."
      },
      {
        "name": "skor_sejawat",
        "type": "NUMERIC(5,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Rata-rata nilai dimensi dari kelompok Sejawat."
      },
      {
        "name": "skor_bawahan",
        "type": "NUMERIC(5,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Rata-rata nilai dimensi dari kelompok Bawahan."
      },
      {
        "name": "skor_komposit",
        "type": "NUMERIC(5,2)",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Nilai komposit tertimbang dimensi tersebut."
      }
    ],
    "ddl": "CREATE TABLE trx_skor_dimensi_survei (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_nilai_resmi UUID NOT NULL REFERENCES trx_nilai_resmi_survei(id) ON DELETE CASCADE,\r\n    id_dimensi UUID NOT NULL REFERENCES cfg_dimensi(id) ON DELETE RESTRICT,\r\n    skor_atasan NUMERIC(5,2) NOT NULL DEFAULT 0.00,\r\n    skor_sejawat NUMERIC(5,2) NOT NULL DEFAULT 0.00,\r\n    skor_bawahan NUMERIC(5,2) NOT NULL DEFAULT 0.00,\r\n    skor_komposit NUMERIC(5,2) NOT NULL DEFAULT 0.00,\r\n    CONSTRAINT uq_trx_skor_dimensi UNIQUE (id_nilai_resmi, id_dimensi)\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0191",
        "id_nilai_resmi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0181",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0031",
        "skor_atasan": 4,
        "skor_sejawat": 3.6,
        "skor_bawahan": 4,
        "skor_komposit": 3.84
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0192",
        "id_nilai_resmi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0181",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0032",
        "skor_atasan": 4,
        "skor_sejawat": 3.7,
        "skor_bawahan": 3.9,
        "skor_komposit": 3.86
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0193",
        "id_nilai_resmi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0181",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0033",
        "skor_atasan": 3.8,
        "skor_sejawat": 3.65,
        "skor_bawahan": 3.85,
        "skor_komposit": 3.76
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e0194",
        "id_nilai_resmi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0181",
        "id_dimensi": "0192e4a8-6f14-7291-8b20-1a2f4c6e0034",
        "skor_atasan": 3.7,
        "skor_sejawat": 3.75,
        "skor_bawahan": 3.95,
        "skor_komposit": 3.81
      }
    ]
  },
  {
    "tableName": "log_sinkronisasi_simpeg",
    "category": "log_",
    "categoryLabel": "Audit Logs",
    "displayName": "log_sinkronisasi_simpeg (Audit & Forensik)",
    "description": "Tabel rekam jejak audit riwayat penarikan data pegawai dari SIMPEG di Langkah 1.",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik log sinkronisasi."
      },
      {
        "name": "id_periode",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan ke `trx_periode_survei.id`."
      },
      {
        "name": "sync_start_time",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu inisiasi sinkronisasi dimulai."
      },
      {
        "name": "sync_end_time",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Waktu proses sinkronisasi berakhir."
      },
      {
        "name": "status_sinkronisasi",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Status proses (`BERHASIL`, `GAGAL`, `PARSIAL`)."
      },
      {
        "name": "jumlah_total_asn",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Total ASN ditarik dari SIMPEG."
      },
      {
        "name": "jumlah_data_diperbarui",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Jumlah data ASN yang dimutakhirkan."
      },
      {
        "name": "jumlah_data_anomali",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Jumlah data anomali kepegawaian atau status Plt yang terdeteksi."
      },
      {
        "name": "error_message",
        "type": "TEXT",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Pesan kegagalan API Gateway (jika terjadi kendala)."
      },
      {
        "name": "id_jss_operator",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan akun operator eksekutor sinkronisasi."
      }
    ],
    "ddl": "CREATE TABLE log_sinkronisasi_simpeg (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_periode UUID NOT NULL REFERENCES trx_periode_survei(id) ON DELETE CASCADE,\r\n    sync_start_time TIMESTAMPTZ NOT NULL,\r\n    sync_end_time TIMESTAMPTZ NOT NULL,\r\n    status_sinkronisasi VARCHAR(50) NOT NULL,\r\n    jumlah_total_asn INTEGER NOT NULL DEFAULT 0,\r\n    jumlah_data_diperbarui INTEGER NOT NULL DEFAULT 0,\r\n    jumlah_data_anomali INTEGER NOT NULL DEFAULT 0,\r\n    error_message TEXT,\r\n    id_jss_operator VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE RESTRICT\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e01a1",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "sync_start_time": "2026-01-16 02:00:00+07",
        "sync_end_time": "2026-01-16 02:14:32+07",
        "status_sinkronisasi": "SUCCESS",
        "jumlah_total_asn": 6480,
        "jumlah_data_diperbarui": 6480,
        "jumlah_data_anomali": 0,
        "error_message": null,
        "id_jss_operator": "JSS01-004"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e01a2",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0100",
        "sync_start_time": "2026-01-20 02:00:00+07",
        "sync_end_time": "2026-01-20 02:12:10+07",
        "status_sinkronisasi": "SUCCESS",
        "jumlah_total_asn": 6482,
        "jumlah_data_diperbarui": 4,
        "jumlah_data_anomali": 0,
        "error_message": null,
        "id_jss_operator": "JSS01-004"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e01a3",
        "id_periode": "0192e4a8-6f14-7291-8b20-1a2f4c6e0200",
        "sync_start_time": "2025-10-16 02:00:00+07",
        "sync_end_time": "2025-10-16 02:18:45+07",
        "status_sinkronisasi": "SUCCESS",
        "jumlah_total_asn": 6410,
        "jumlah_data_diperbarui": 6410,
        "jumlah_data_anomali": 0,
        "error_message": null,
        "id_jss_operator": "JSS01-004"
      }
    ]
  },
  {
    "tableName": "log_aktivitas_audit",
    "category": "log_",
    "categoryLabel": "Audit Logs",
    "displayName": "log_aktivitas_audit (Audit & Forensik)",
    "description": "Tabel rekam jejak forensik seluruh operasi mutasi data dan audit RBAC yang bersifat *append-only* (immutable dilindungi trigger basis data).",
    "columns": [
      {
        "name": "id",
        "type": "UUID",
        "typeCategory": "uuid",
        "isPk": true,
        "isFk": false,
        "nullable": false,
        "defaultValue": "gen_random_uuid()",
        "description": "Pengidentifikasi unik log audit."
      },
      {
        "name": "id_jss_pelaku",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": true,
        "nullable": true,
        "defaultValue": null,
        "description": "Rujukan akun pelaku aksi (`ms_pengguna.id_jss`)."
      },
      {
        "name": "nama_role",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Role aktif saat melakukan aksi."
      },
      {
        "name": "action_type",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Jenis aksi (`LOGIN`, `SIMPEG_SYNC`, `SET_RULE`, `SUBMIT_SURVEY`, `RATIFY`)."
      },
      {
        "name": "endpoint_url",
        "type": "VARCHAR(255)",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "URI rute API yang dipanggil."
      },
      {
        "name": "ip_address",
        "type": "INET",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Alamat IP klien jaringan."
      },
      {
        "name": "user_agent",
        "type": "TEXT",
        "typeCategory": "text",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Agen peramban & sistem operasi perangkat klien."
      },
      {
        "name": "status_code",
        "type": "INTEGER",
        "typeCategory": "number",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Kode respon HTTP backend."
      },
      {
        "name": "activity_details",
        "type": "JSONB",
        "typeCategory": "json",
        "isPk": false,
        "isFk": false,
        "nullable": true,
        "defaultValue": null,
        "description": "Payload data rincian aksi."
      },
      {
        "name": "created_at",
        "type": "TIMESTAMPTZ",
        "typeCategory": "date",
        "isPk": false,
        "isFk": false,
        "nullable": false,
        "defaultValue": "NOW()",
        "description": "Waktu pencatatan rekam jejak audit."
      }
    ],
    "ddl": "CREATE TABLE log_aktivitas_audit (\r\n    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),\r\n    id_jss_pelaku VARCHAR(50) NOT NULL REFERENCES ms_pengguna(id_jss) ON DELETE RESTRICT,\r\n    nama_role VARCHAR(50) NOT NULL,\r\n    action_type VARCHAR(50) NOT NULL,\r\n    endpoint_url VARCHAR(255) NOT NULL,\r\n    ip_address INET NOT NULL,\r\n    user_agent TEXT,\r\n    status_code INTEGER NOT NULL,\r\n    activity_details JSONB NOT NULL DEFAULT '{}'::jsonb,\r\n    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()\r\n);",
    "rows": [
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e01b1",
        "id_jss_pelaku": "JSS01-001",
        "nama_role": "SUPERADMIN",
        "action_type": "CREATE_PERIOD",
        "endpoint_url": "/api/v1/periode",
        "ip_address": "10.10.20.15",
        "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0",
        "status_code": 201,
        "activity_details": "Membuat periode survei baru SURVEI-2026-SM1 Semester I Tahun 2026",
        "created_at": "2026-01-02 08:00:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e01b2",
        "id_jss_pelaku": "JSS01-004",
        "nama_role": "OPERATOR",
        "action_type": "SYNC_SIMPEG",
        "endpoint_url": "/api/v1/sync/simpeg",
        "ip_address": "10.10.22.40",
        "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0",
        "status_code": 200,
        "activity_details": "Sinkronisasi snapshot pegawai SIMPEG Kota Yogyakarta sebanyak 6.480 pegawai",
        "created_at": "2026-01-16 02:15:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e01b3",
        "id_jss_pelaku": "JSS01-002",
        "nama_role": "PENGAWAS",
        "action_type": "VERIFY_ROSTER",
        "endpoint_url": "/api/v1/periode/0192e4a8-6f14-7291-8b20-1a2f4c6e0100/verify",
        "ip_address": "10.10.18.5",
        "user_agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        "status_code": 200,
        "activity_details": "APIP menyetujui verifikasi roster penilai 360 periode SURVEI-2026-SM1",
        "created_at": "2026-02-01 09:15:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e01b4",
        "id_jss_pelaku": "JSS02-002",
        "nama_role": "PENILAI_ASN",
        "action_type": "SUBMIT_SURVEY",
        "endpoint_url": "/api/v1/respon",
        "ip_address": "10.10.35.12",
        "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edg/130.0",
        "status_code": 201,
        "activity_details": "Responden mengirimkan kuesioner evaluasi atasan terhadap Sekretaris Dinas PUPKP",
        "created_at": "2026-02-02 10:45:00+07"
      },
      {
        "id": "0192e4a8-6f14-7291-8b20-1a2f4c6e01b5",
        "id_jss_pelaku": "JSS01-002",
        "nama_role": "PENGAWAS",
        "action_type": "AUDIT_QUERY",
        "endpoint_url": "/api/v1/audit/logs",
        "ip_address": "10.10.18.5",
        "user_agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        "status_code": 200,
        "activity_details": "Pengawas melakukan inspeksi berkala audit trail log aktivitas pengguna",
        "created_at": "2026-02-05 14:30:00+07"
      }
    ]
  }
];
