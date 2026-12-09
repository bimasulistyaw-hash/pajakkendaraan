import type {
  CitizenProfile,
  IntegrationStepNarratives,
  PaidHistoryItem,
  UnpaidYearItem,
  VehicleSummary,
} from '@/types/pkb'

/**
 * Dataset Mock Terisolasi — Prototype Layanan PKB JSS × Samsat DIY × Bank BPD DIY
 *
 * ATURAN ARSITEKTUR (AD-2 & AD-4):
 * - File ini HANYA boleh diimpor oleh lapisan adapter/store (`MockTaxServiceAdapter` / `usePkbSession`),
 *   TIDAK BOLEH diimpor langsung oleh komponen UI di `src/features/pkb/`.
 * - NIK wajib selalu berbentuk tersamar `347101******0002` (UU PDP No. 27/2022).
 */

export const MASKED_NIK = '347101******0002' as const

export const MOCK_CITIZEN_PROFILE: Readonly<CitizenProfile> = {
  id_jss: 'jss-usr-3471010002',
  nik_masked: MASKED_NIK,
  nama_lengkap: 'Raden Mas Danang P.',
  nama_pemilik: 'RADEN MAS DANANG P.',
  inisial_avatar: 'DP',
  unit_portal: 'Balaikota Virtual Kota Yogyakarta',
  is_nik_verified: true,
}

export const MOCK_MERCHANT_BPD = {
  merchant_id: 'BPD-DIY-SAMSAT-01',
  nmid: 'ID1020039281920',
  merchant: 'SAMSAT PROVINSI D.I. YOGYAKARTA',
  merchant_display: 'SAMSAT PROVINSI DIY',
  pjp: 'BANK BPD DIY',
  qris_ttl_minutes: 15,
  qris_ttl_seconds: 15 * 60,
  qr_prefix: '00020101021226600016ID.GO.DIY.BPD01',
} as const

export interface MockVehicleRecord {
  summary: VehicleSummary
  unpaid_years: UnpaidYearItem[]
  paid_history: PaidHistoryItem[]
  masa_pajak_baru: string
  masa_pajak_baru_short: string
  pnbp: number
}

export const INITIAL_MOCK_VEHICLES: readonly MockVehicleRecord[] = [
  {
    summary: {
      nopol: 'AB 2481 XZ',
      merk: 'Honda',
      tipe: 'Vario 160 ABS (2022)',
      jenis: 'MOTOR',
      no_rangka: 'MH1KF8123NK098124',
      no_mesin: 'KF81E1928371',
      masa_pajak: '28 Nov 2026',
      status_tagihan: 'MENUNGGAK_2_TAHUN',
      tagihan: {
        periode_akumulasi: [2025, 2026],
        total_nominal: 750000,
        ada_denda: true,
      },
    },
    masa_pajak_baru: '28 November 2027',
    masa_pajak_baru_short: '28 Nov 2027',
    pnbp: 0,
    unpaid_years: [
      {
        card_num: 1,
        tahun: 2025,
        status: 'TERTUNGGAK',
        label: '[Card 1] Tahun Pajak 2025 (Tertunggak 12 Bulan)',
        jatuh_tempo: '28 November 2025',
        pokok_pkb: 315000,
        pokok_swdkllj: 35000,
        pokok_pkb_swdkllj: 350000,
        denda_pkb: 40000,
        denda_swdkllj: 10000,
        denda: 50000,
        subtotal: 400000,
      },
      {
        card_num: 2,
        tahun: 2026,
        status: 'BERJALAN',
        label: '[Card 2] Tahun Pajak 2026 (Periode Berjalan)',
        jatuh_tempo: '28 November 2026',
        pokok_pkb: 315000,
        pokok_swdkllj: 35000,
        pokok_pkb_swdkllj: 350000,
        denda_pkb: 0,
        denda_swdkllj: 0,
        denda: 0,
        subtotal: 350000,
      },
    ],
    paid_history: [
      {
        tahun: 2024,
        periode: '2024',
        nominal: 335000,
        pokok_pkb: 300000,
        pokok_swdkllj: 35000,
        pnbp: 0,
        denda_pkb: 0,
        denda_swdkllj: 0,
        ntpn: 'NTPN-20241120-BPD6190',
        status: 'LUNAS',
        tgl_bayar: '20 November 2024',
        masa_pajak_baru: '28 November 2025',
      },
      {
        tahun: 2023,
        periode: '2023',
        nominal: 330000,
        pokok_pkb: 295000,
        pokok_swdkllj: 35000,
        pnbp: 0,
        denda_pkb: 0,
        denda_swdkllj: 0,
        ntpn: 'NTPN-20231118-BPD5102',
        status: 'LUNAS',
        tgl_bayar: '18 November 2023',
        masa_pajak_baru: '28 November 2024',
      },
    ],
  },
  {
    summary: {
      nopol: 'AB 1892 YQ',
      merk: 'Toyota',
      tipe: 'Avanza 1.5 G MT (2021)',
      jenis: 'MOBIL',
      no_rangka: 'MHFM2BA31NK019821',
      no_mesin: '2NRE8192831',
      masa_pajak: '15 Apr 2027',
      status_tagihan: 'PERIODE_BERJALAN',
      tagihan: {
        periode_akumulasi: [2027],
        total_nominal: 2450000,
        ada_denda: false,
      },
    },
    masa_pajak_baru: '15 April 2028',
    masa_pajak_baru_short: '15 Apr 2028',
    pnbp: 0,
    unpaid_years: [
      {
        card_num: 1,
        tahun: 2027,
        status: 'BERJALAN',
        label: '[Card 1] Tahun Pajak 2027 (Periode Berjalan)',
        jatuh_tempo: '15 April 2027',
        pokok_pkb: 2307000,
        pokok_swdkllj: 143000,
        pokok_pkb_swdkllj: 2450000,
        denda_pkb: 0,
        denda_swdkllj: 0,
        denda: 0,
        subtotal: 2450000,
      },
    ],
    paid_history: [
      {
        tahun: 2026,
        periode: '2026',
        nominal: 2450000,
        pokok_pkb: 2307000,
        pokok_swdkllj: 143000,
        pnbp: 0,
        denda_pkb: 0,
        denda_swdkllj: 0,
        ntpn: 'NTPN-20260410-BPD8821',
        status: 'LUNAS',
        tgl_bayar: '10 April 2026',
        masa_pajak_baru: '15 April 2027',
      },
      {
        tahun: 2025,
        periode: '2025',
        nominal: 2400000,
        pokok_pkb: 2257000,
        pokok_swdkllj: 143000,
        pnbp: 0,
        denda_pkb: 0,
        denda_swdkllj: 0,
        ntpn: 'NTPN-20250412-BPD5419',
        status: 'LUNAS',
        tgl_bayar: '12 April 2025',
        masa_pajak_baru: '15 April 2026',
      },
    ],
  },
] as const

/** Narasi resmi 6 langkah integrasi untuk `DevInspectorSheet` (selaras `prototype_mobile_pkb.html`). */
export const INTEGRATION_STEP_NARRATIVES: Readonly<IntegrationStepNarratives> = {
  1: {
    step: 1,
    shortLabel: 'Inquiry NIK & Kendaraan',
    subLabel: 'mTLS Handshake',
    nodeBadge: 'SAMSAT',
    stepBadge: 'LANGKAH 1 DARI 6: INQUIRY NIK SSO',
    title: '1. Autentikasi SSO NIK JSS & Sinkronisasi Live Data Samsat DIY',
    actor: 'Wajib Pajak (JSS App) ➔ Kominfo (JSS Backend) ➔ Samsat DIY',
    badgeActor: 'SSO JSS ⇄ SAMSAT',
    technicalDetail:
      'Saat warga membuka menu Pajak Kendaraan di JSS, sistem backend Kominfo memvalidasi token session SSO dan mengekstrak NIK terverifikasi (347101******0002). Backend Kominfo lalu melakukan query mTLS terenkripsi ke endpoint Samsat DIY: GET /api/v2/kendaraan?nik={NIK_MASKED}.',
    businessRule:
      'NIK warga tidak pernah dikirimkan mentah ke public client (UU PDP No. 27/2022). Samsat DIY mengembalikan daftar kendaraan yang sah terdaftar (Honda Vario 160 AB 2481 XZ dan Toyota Avanza AB 1892 YQ) beserta status kepatuhan pajaknya.',
    slaSecurity: 'Security: mTLS Mutual TLS + HMAC API-Key | Latency SLA: < 250ms',
  },
  2: {
    step: 2,
    shortLabel: 'Pilih Tahun & Tunggakan',
    subLabel: 'FIFO Sekuensial',
    nodeBadge: 'CORE TAX',
    stepBadge: 'LANGKAH 2 DARI 6: CEK TUNGGAKAN & AKUMULASI',
    title: '2. Verifikasi Riwayat Pajak & Penegakan Aturan FIFO Biller Samsat',
    actor: 'Kominfo (JSS Portal) ➔ Samsat Core Tax Database',
    badgeActor: 'CORE TAX SAMSAT',
    technicalDetail:
      'Ketika nopol AB 2481 XZ dipilih, sistem memanggil GET /api/v2/pajak/tahun?nopol=AB2481XZ. Database Samsat mengembalikan riwayat tagihan terstruktur: 2 tahun belum bayar (2025 tertunggak 12 bulan denda Rp 50.000 + 2026 berjalan nihil denda) dan 2 tahun lunas (2024, 2023).',
    businessRule:
      'Aturan Biller Samsat FIFO (First In First Out): Warga TIDAK BISA hanya membayar tahun 2026 dan melompati tahun 2025. Sistem otomatis mengunci skema pembayaran sekuensial akumulasi 2 tahun (Total: Rp 750.000) dalam 1 transaksi QRIS tunggal.',
    slaSecurity: 'Security: Query read-only berindeks Nopol | Kepatuhan Perda Pajak DIY',
  },
  3: {
    step: 3,
    shortLabel: 'Rincian & Lock Billing',
    subLabel: 'Anti Double-Bill',
    nodeBadge: 'LOCK DB',
    stepBadge: 'LANGKAH 3 DARI 6: RINCIAN RESMI & SAMSAT LOCK',
    title: '3. Rincian Billing Resmi & Penguncian Eksklusif Status Tagihan',
    actor: 'Kominfo (JSS Backend) ➔ Samsat Core Tax Engine',
    badgeActor: 'SAMSAT LOCK ENGINE',
    technicalDetail:
      'Warga meninjau breakdown resmi (PKB Pokok Rp 630.000, SWDKLLJ Jasa Raharja Rp 70.000, PNBP Rp 0, Denda Rp 50.000). Saat tombol bayar ditekan, Kominfo menembak POST /api/v2/billing/create dengan UUID trx_kominfo_id.',
    businessRule:
      'Perlindungan Anti Double-Payment: Samsat menerbitkan Kode Billing BILL-DIY-XXXX dan mengunci status tagihan menjadi BILLING_LOCKED di database Samsat selama 15 menit. Jika ada pihak lain mencoba membayar nopol ini via loket fisik atau ATM lain, sistem akan menolak dengan error 409 Conflict.',
    slaSecurity: 'Proteksi: Distributed Lock + Idempotency Guard (Mencegah tagihan ganda)',
  },
  4: {
    step: 4,
    shortLabel: 'Generate Dynamic QRIS',
    subLabel: 'TTL 15m (Merchant)',
    nodeBadge: 'BPD DIY',
    stepBadge: 'LANGKAH 4 DARI 6: GENERATE DYNAMIC QRIS',
    title: '4. Penerbitan Dynamic QRIS ASPI via Bank Persepsi BPD DIY',
    actor: 'Samsat DIY (Merchant Resmi) ⇄ Bank BPD DIY ➔ Kominfo ➔ Smartphone',
    badgeActor: 'BPD DIY ⇄ SAMSAT ➔ JSS',
    technicalDetail:
      'Samsat (selaku merchant berizin) menembak API BPD DIY POST /api/v1/qris/generate. BPD menerbitkan QR String standar ASPI/BI dengan TTL 15 menit. BPD membalas 200 OK ke Samsat, lalu Samsat meneruskan 200 OK ke Kominfo, dan Kominfo me-render QRIS di layar JSS smartphone warga.',
    businessRule:
      'Sesuai Regulasi Bank Indonesia: Kominfo tidak bertindak sebagai pengumpul dana melainkan murni portal antarmuka warga. Rekening penerima dana QRIS adalah Rekening Kas Umum Daerah (RKUD) Pemda DIY di Bank BPD DIY.',
    slaSecurity: 'Security: Idempotency Key BPD + Countdown Timer 15 Menit dengan auto-release',
  },
  5: {
    step: 5,
    shortLabel: 'Bayar & Notif Berantai',
    subLabel: 'HMAC SHA-256',
    nodeBadge: 'WEBHOOK',
    stepBadge: 'LANGKAH 5 DARI 6: PAYMENT & WEBHOOK BERANTAI',
    title: '5. Pembayaran QRIS & Notifikasi Berantai (Chain Webhook)',
    actor: 'Warga (e-Wallet/M-Banking) ➔ Bank BPD DIY ➔ Samsat DIY ➔ Kominfo (JSS)',
    badgeActor: 'CHAIN WEBHOOK ASYNC',
    technicalDetail:
      'Warga scan & bayar pakai mobile banking (BPD, BCA, Mandiri, dll) atau e-wallet (GoPay, OVO, Dana). BPD DIY menerima dana, lalu menembak Webhook ke Samsat DIY dengan signature HMAC SHA-256. Samsat memvalidasi, membukukan lunas, lalu menembak Webhook berantai ke Kominfo.',
    businessRule:
      'Kominfo tidak perlu melakukan polling berkala yang membebani server. Sistem menggunakan arsitektur event-driven push notification secara instan menuju aplikasi mobile warga saat settlement bank berhasil.',
    slaSecurity: 'Security: HMAC SHA-256 Signature + Anti-Replay (< 5 menit) + TLS 1.3',
  },
  6: {
    step: 6,
    shortLabel: 'e-SKKP Sah Digital',
    subLabel: 'NTPN & Barcode Sah',
    nodeBadge: 'SETTLED',
    stepBadge: 'LANGKAH 6 DARI 6: SETTLED & e-SKKP DIGITAL SAH',
    title: '6. Terbitnya NTPN Resmi & Surat Ketetapan Digital e-SKKP Sah',
    actor: 'Samsat DIY ➔ Kominfo (JSS) ➔ Smartphone Warga (Arsip Permanen)',
    badgeActor: 'DOKUMEN SAH ELEKTRONIK',
    technicalDetail:
      'Samsat menerbitkan Nomor Transaksi Pembayaran Pajak (NTPN) dan mengesahkan STNK secara elektronik melalui dokumen digital e-SKKP (Surat Ketetapan Kewajiban Pembayaran Elektronik) lengkap dengan stempel digital dan QR barcode validasi kepolisian.',
    businessRule:
      'Legalitas Penuh: Warga tidak perlu datang ke kantor Samsat untuk cap stempel fisik. Dokumen e-SKKP digital tersimpan di menu JSS dan sah di mata hukum kepolisian lalu lintas saat pemeriksaan di jalan.',
    slaSecurity: 'Integritas: Tanda Tangan Elektronik (TTE) Tersertifikasi + Verifikasi QR Publik',
  },
}

/**
 * Mengembalikan salinan baru dataset kendaraan awal agar mutasi sesi dan `resetSession()`
 * tidak pernah mengubah konstanta seed asli.
 */
export function cloneInitialMockVehicles(): MockVehicleRecord[] {
  return INITIAL_MOCK_VEHICLES.map((record) => ({
    ...record,
    summary: {
      ...record.summary,
      tagihan: {
        ...record.summary.tagihan,
        periode_akumulasi: [...record.summary.tagihan.periode_akumulasi],
      },
    },
    unpaid_years: record.unpaid_years.map((item) => ({ ...item })),
    paid_history: record.paid_history.map((item) => ({ ...item })),
  }))
}
