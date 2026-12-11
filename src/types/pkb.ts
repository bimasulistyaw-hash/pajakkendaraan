/**
 * Kontrak TypeScript (DTO API v2/v1 & Domain Types) — Layanan PKB JSS × Samsat DIY × Bank BPD DIY
 *
 * Selaras 1:1 dengan:
 * - BLUEPRINT_PROTOTYPE_WEB_PKB.md §8.2
 * - docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md Bab 4, 5, 6.3
 * - docs/ERD.md (27 tabel PostgreSQL 16+, UU PDP No. 27/2022)
 *
 * INVARIANT KEAMANAN (UU PDP No. 27/2022 / AD-4):
 * Seluruh properti NIK (`nik`, `nik_masked`) pada lapisan klien HANYA boleh berisi
 * format tersamar `^[0-9]{6}\*{6}[0-9]{4}$` (contoh: `347101******0002`).
 */

/** 10 state resmi Finite State Machine transaksi front-office (Blueprint §8.1). */
export type TransactionStatus =
  | 'IDLE'
  | 'TAHUN_LOADED'
  | 'DETAIL_CONFIRMED'
  | 'INITIATED'
  | 'BILLING_LOCKED'
  | 'QRIS_GENERATED'
  | 'PAID'
  | 'SETTLED'
  | 'EXPIRED'
  | 'CANCELLED'

/** Slot perluasan state backend (Blueprint Optimal §4 & docs/ERD.md `ref_status_transaksi`). */
export type ExtendedBackendTransactionStatus =
  | TransactionStatus
  | 'PAID_PENDING_SETTLE'
  | 'MANUAL_REVIEW'

/** Rute hash SPA front-office (layar warga). */
export type CitizenRoute =
  | 'vehicles'
  | 'notifications'
  | 'history'
  | 'fleet'
  | 'years'
  | 'qris'
  | 'success'
  | 'document'

/** Rute hash SPA dev-only (tidak memiliki tautan di UI warga). */
export type DevRoute = 'design-system' | 'erd' | 'erd-data'

/** Seluruh rute hash resmi aplikasi SPA (Blueprint §4.2 AD-6 & T-2.1). */
export type AppRoute = CitizenRoute | DevRoute

/** Sub-tab halaman DBeaver Grid (`#/erd/data?table=...&tab=...`). */
export type ErdViewerTab = 'data' | 'columns' | 'ddl'

/** Kategori visual kendaraan pada beranda & daftar kendaraan. */
export type VehicleCategory = 'MOTOR' | 'MOBIL'

/** Status kepatuhan tagihan pada kartu kendaraan (`ms_kendaraan_samsat.status_tagihan`). */
export type VehicleBillStatus = 'MENUNGGAK_2_TAHUN' | 'PERIODE_BERJALAN' | 'LUNAS'

/** Profil warga terverifikasi SSO JSS (`ms_akun_warga_jss` & `ms_wajib_pajak_samsat`). */
export interface CitizenProfile {
  id_jss: string
  /** Wajib masked berpola `347101******0002` (UU PDP No. 27/2022). */
  nik_masked: string
  nama_lengkap: string
  nama_pemilik: string
  inisial_avatar: string
  unit_portal: string
  is_nik_verified: boolean
}

/** Ringkasan objek kendaraan terdaftar di Samsat DIY (`GET /api/v2/kendaraan`). */
export interface VehicleSummary {
  nopol: string
  merk: string
  tipe: string
  jenis?: VehicleCategory
  no_rangka: string
  no_mesin: string
  masa_pajak: string
  status_tagihan: VehicleBillStatus
  tagihan: {
    periode_akumulasi: number[]
    total_nominal: number
    ada_denda: boolean
  }
}

/** Payload respons `GET /api/v2/kendaraan?nik=...` (Blueprint Optimal §6.3.A). */
export interface VehiclesResponse {
  status: 'SUCCESS'
  /** Wajib masked berpola `347101******0002` (UU PDP No. 27/2022). */
  nik: string
  nama_pemilik: string
  total_kendaraan: number
  data_kendaraan: VehicleSummary[]
}

/** Item tagihan tahunan belum lunas berurutan FIFO (`trx_tagihan_pajak_tahunan`). */
export interface UnpaidYearItem {
  card_num: number
  tahun: number
  status: 'TERTUNGGAK' | 'BERJALAN'
  label: string
  jatuh_tempo: string
  pokok_pkb: number
  pokok_swdkllj: number
  pokok_pkb_swdkllj: number
  denda_pkb: number
  denda_swdkllj: number
  denda: number
  subtotal: number
}

/** Item riwayat tahun pajak lunas & arsip e-SKKP (`trx_eskkp_dokumen`). */
export interface PaidHistoryItem {
  tahun: number
  /** Label rentang periode untuk arsip akumulasi multi-tahun (mis. `"2025 - 2026"`). */
  periode?: string
  nominal: number
  pokok_pkb: number
  pokok_swdkllj: number
  pnbp?: number
  denda_pkb: number
  denda_swdkllj: number
  ntpn: string
  status: 'LUNAS'
  tgl_bayar: string
  masa_pajak_baru: string
}

/** Payload respons `GET /api/v2/pajak/tahun?nopol=...` (Blueprint Optimal §6.3.B). */
export interface TaxYearsResponse {
  nopol: string
  unpaid_years: UnpaidYearItem[]
  total_akumulasi: number
  paid_history: PaidHistoryItem[]
}

/** Entri riwayat transaksi lunas lintas kendaraan untuk menu Riwayat Transaksi. */
export interface PaidTransactionRecord {
  nopol: string
  merk: string
  tipe: string
  jenis?: VehicleCategory
  history: PaidHistoryItem
}

/** Payload respons gabungan riwayat transaksi lunas seluruh kendaraan wajib pajak. */
export interface AllPaidHistoryResponse {
  status: 'SUCCESS'
  /** Wajib masked berpola `347101******0002` (UU PDP No. 27/2022). */
  nik: string
  total_transaksi: number
  records: PaidTransactionRecord[]
}

/** Payload respons `GET /api/v2/pajak/detail?nopol=...&mode=accumulation`. */
export interface BillingDetailResponse {
  nopol: string
  periode: string
  is_accumulated: boolean
  pkb_pokok: number
  swdkllj_pokok: number
  pnbp: number
  denda_pkb: number
  denda_swdkllj: number
  denda_akumulasi: number
  total_akumulasi: number
  masa_pajak_baru: string
}

/** Payload request `POST /api/v2/billing/create` (Blueprint Optimal §6.3.C). */
export interface BillingCreateRequest {
  trx_kominfo_id: string
  nopol: string
  periode: string
  total_nominal: number
}

/**
 * Payload respons sinkron `200 OK` dari `POST /api/v2/billing/create`.
 * Sesuai `docs/ERD.md` Prinsip 5 & Blueprint §6.3.C: field wire `"status"` bernilai
 * `"BILLING_LOCKED"` saat respons kembali, sementara state transaksi lokal segera
 * bertransisi ke `QRIS_GENERATED` karena `qr_string` ASPI telah diterima dari BPD DIY.
 */
export interface BillingCreateResponse {
  status: 'BILLING_LOCKED'
  billing_samsat_id: string
  trx_kominfo_id: string
  bpd_trx_id: string
  nopol: string
  periode: string
  total_nominal: number
  qr_string: string
  expired_at: string
  merchant: string
  pjp: string
  /** NMID ASPI dari `ms_merchant_bpd.nmid` (`ID1020039281920`). */
  nmid?: string
  /** Nama ringkas merchant pada kartu QRIS (`SAMSAT PROVINSI DIY`). */
  merchant_display?: string
}

/** Payload webhook berantai `POST /webhook/v2/payment-success` (Blueprint Optimal §6.3.D). */
export interface PaymentSuccessWebhookPayload {
  billing_samsat_id: string
  nopol: string
  periode: string
  ntpn: string
  status: 'SETTLED'
  total_bayar: number
  masa_pajak_baru: string
  skkp_download_url: string
}

/** Respons fallback status check `GET /api/v2/billing/status?billing_samsat_id=...`. */
export interface BillingStatusCheckResponse {
  status: 'PENDING' | 'PAID' | 'PAID_PENDING_SETTLE' | 'SETTLED' | 'EXPIRED'
  billing_samsat_id?: string
  checked_at?: string
  message?: string
  ntpn?: string
}

/** Respons pembatalan manual `DELETE /api/v2/billing/{billing_samsat_id}`. */
export interface BillingCancelResponse {
  status: 'CANCELLED'
  billing_samsat_id?: string
  message?: string
}

/** Data dokumen digital e-SKKP untuk Layar 6 (baik transaksi baru maupun arsip lampau). */
export interface EskkpDocumentData {
  source: 'settled' | 'archive'
  nopol: string
  merk: string
  tipe: string
  nama_pemilik: string
  /** Wajib masked berpola `347101******0002`. */
  nik_masked: string
  periode: string
  is_accumulated: boolean
  masa_pajak_baru: string
  tgl_bayar: string
  ntpn: string
  billing_samsat_id?: string
  pkb_pokok: number
  pkb_denda: number
  swdkllj_pokok: number
  swdkllj_denda: number
  pnbp_pokok: number
  pnbp_denda: number
  total_bayar: number
  skkp_download_url: string
}

/** Kategori log untuk terminal Dev/API Inspector (`log_jejak_api`). */
export type TraceLogLevel = 'INQUIRY' | 'LOCK' | 'BANK' | 'SUCCESS' | 'WARN' | 'ERROR'

/** Entri terstruktur ring-buffer trace API pada `DevInspectorSheet`. */
export interface TraceLogEntry {
  id: string
  timestamp: string
  displayTime: string
  type: TraceLogLevel
  actor: string
  endpoint?: string
  message: string
  payload?: Record<string, unknown> | null
  latencyMs?: number
  httpStatus?: number
}

/** Nomor tahap resmi 1..6 alur integrasi Kominfo × Samsat × BPD DIY. */
export type IntegrationStepNumber = 1 | 2 | 3 | 4 | 5 | 6

/** Narasi teknis & regulasi untuk 1 tahap alur integrasi di `DevInspectorSheet`. */
export interface IntegrationStepNarrative {
  step: IntegrationStepNumber
  shortLabel: string
  subLabel: string
  nodeBadge: string
  stepBadge: string
  title: string
  actor: string
  badgeActor: string
  technicalDetail: string
  businessRule: string
  slaSecurity: string
}

/** Peta 6 narasi integrasi (1..6) selaras `prototype_mobile_pkb.html`. */
export type IntegrationStepNarratives = Record<IntegrationStepNumber, IntegrationStepNarrative>

/** Slot kode error HTTP produksi (Blueprint Optimal §5.3 — disiapkan untuk handover). */
export type TaxServiceErrorCode = 403 | 404 | 409 | 503

/** Kontrak error terstruktur untuk adapter REST produksi. */
export interface TaxServiceError {
  code: TaxServiceErrorCode
  message: string
  existing_billing_id?: string
  expired_at?: string
}
