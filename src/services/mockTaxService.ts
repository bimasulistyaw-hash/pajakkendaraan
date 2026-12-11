import {
  cloneInitialMockVehicles,
  MASKED_NIK,
  MOCK_CITIZEN_PROFILE,
  MOCK_MERCHANT_BPD,
  type MockVehicleRecord,
} from '@/data/mockVehicles'
import { isMaskedNik, normalizeNopol } from '@/lib/utils'
import type { IObservableTaxService, TraceEmitter } from '@/services/taxService'
import type {
  AllPaidHistoryResponse,
  BillingCancelResponse,
  BillingCreateRequest,
  BillingCreateResponse,
  BillingDetailResponse,
  BillingStatusCheckResponse,
  PaidHistoryItem,
  PaidTransactionRecord,
  PaymentSuccessWebhookPayload,
  TaxYearsResponse,
  TraceLogEntry,
  TraceLogLevel,
  VehiclesResponse,
} from '@/types/pkb'

export interface MockTaxServiceOptions {
  /** Skala latensi simulasi (default `1`, atur `0` untuk pengujian unit deterministik). */
  latencyScale?: number
  /** Kapasitas maksimum ring-buffer log trace (default `150`). */
  maxTraceEntries?: number
  /** Listener awal untuk menerima setiap event trace API. */
  onTrace?: TraceEmitter
}

interface ActiveBillingSlot {
  billing: BillingCreateResponse
  nopolKey: string
  status: 'PENDING' | 'PAID' | 'SETTLED' | 'EXPIRED' | 'CANCELLED'
  ntpn?: string
}

const INDONESIAN_DATE_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
})

const INDONESIAN_TIME_FORMATTER = new Intl.DateTimeFormat('id-ID', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
})

function buildAspsDynamicQrString(billingId: string, amount: number): string {
  const safeAmount = Math.max(0, Math.round(amount))
  const amountTag = String(safeAmount)
  // Memulai payload dengan prefiks ASPI kanonis Blueprint §6.3.C & docs/ERD.md
  return `${MOCK_MERCHANT_BPD.qr_prefix}0215${MOCK_MERCHANT_BPD.nmid}52049311530336054${String(amountTag.length).padStart(2, '0')}${amountTag}5802ID5919${MOCK_MERCHANT_BPD.merchant_display}6010YOGYAKARTA622501${billingId}6304BPD1`
}

function formatPaymentDateId(date: Date): string {
  return INDONESIAN_DATE_FORMATTER.format(date)
}

/**
 * Implementasi Mock Adapter untuk `ITaxIntegrationService` (Prototype Web Statis).
 *
 * Mensimulasikan komunikasi 3-instansi (Kominfo JSS ⇄ Samsat DIY ⇄ Bank BPD DIY)
 * dengan latensi realistis, ring-buffer trace API, aturan FIFO tanpa lompat tahun,
 * penguncian billing atomik, serta pembaruan status kendaraan lunas dinamis dalam sesi.
 */
export class MockTaxServiceAdapter implements IObservableTaxService {
  private readonly latencyScale: number
  private readonly maxTraceEntries: number
  private readonly listeners = new Set<TraceEmitter>()

  private vehiclesByNopol = new Map<string, MockVehicleRecord>()
  private vehicleOrder: string[] = []
  private billingsById = new Map<string, ActiveBillingSlot>()
  private activeLockByNopol = new Map<string, string>()
  private traceBuffer: TraceLogEntry[] = []

  private traceSeq = 0
  private billingSeq = 0
  private settlementSeq = 0

  constructor(options: MockTaxServiceOptions = {}) {
    this.latencyScale = options.latencyScale ?? 1
    this.maxTraceEntries = options.maxTraceEntries ?? 150
    if (options.onTrace) {
      this.listeners.add(options.onTrace)
    }
    this.seedInitialState()
  }

  private seedInitialState(): void {
    this.vehiclesByNopol.clear()
    this.vehicleOrder = []
    this.billingsById.clear()
    this.activeLockByNopol.clear()
    this.billingSeq = 0
    this.settlementSeq = 0

    for (const record of cloneInitialMockVehicles()) {
      const key = normalizeNopol(record.summary.nopol)
      this.vehiclesByNopol.set(key, record)
      this.vehicleOrder.push(key)
    }
  }

  private async delay(ms: number): Promise<void> {
    const duration = Math.max(0, Math.round(ms * this.latencyScale))
    if (duration === 0) return
    await new Promise<void>((resolve) => {
      globalThis.setTimeout(resolve, duration)
    })
  }

  private emitTrace(params: {
    type: TraceLogLevel
    actor: string
    endpoint?: string
    message: string
    payload?: Record<string, unknown> | null
    latencyMs?: number
    httpStatus?: number
  }): TraceLogEntry {
    const now = new Date()
    this.traceSeq += 1
    const entry: TraceLogEntry = {
      id: `trace-${now.getTime()}-${this.traceSeq}`,
      timestamp: now.toISOString(),
      displayTime: INDONESIAN_TIME_FORMATTER.format(now),
      type: params.type,
      actor: params.actor,
      endpoint: params.endpoint,
      message: params.message,
      payload: params.payload ?? null,
      latencyMs: params.latencyMs,
      httpStatus: params.httpStatus,
    }

    this.traceBuffer = [...this.traceBuffer, entry].slice(-this.maxTraceEntries)
    for (const listener of this.listeners) {
      listener(entry)
    }
    return entry
  }

  private getVehicleOrThrow(nopol: string): MockVehicleRecord {
    const key = normalizeNopol(nopol)
    const record = this.vehiclesByNopol.get(key)
    if (!record) {
      this.emitTrace({
        type: 'ERROR',
        actor: 'Samsat DIY',
        endpoint: `GET /api/v2/pajak/tahun?nopol=${key}`,
        message: `404 Not Found: Kendaraan dengan nopol ${nopol} tidak ditemukan pada NIK terverifikasi.`,
        httpStatus: 404,
      })
      throw new Error(`Kendaraan ${nopol} tidak ditemukan di database Samsat DIY.`)
    }
    return record
  }

  onTrace(listener: TraceEmitter): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getTraceBuffer(): readonly TraceLogEntry[] {
    return this.traceBuffer
  }

  clearTraceBuffer(): void {
    this.traceBuffer = []
  }

  resetMockState(): void {
    this.seedInitialState()
    this.traceBuffer = []
    this.emitTrace({
      type: 'SUCCESS',
      actor: 'Kominfo (JSS)',
      message:
        'Reset sesi prototype selesai. Dataset AB 2481 XZ (Menunggak 2 Thn) & AB 1892 YQ (Periode Berjalan) dikembalikan ke kondisi awal.',
    })
  }

  async getVehicles(): Promise<VehiclesResponse> {
    const latencyMs = 165
    await this.delay(latencyMs)

    const maskedNik = isMaskedNik(MOCK_CITIZEN_PROFILE.nik_masked)
      ? MOCK_CITIZEN_PROFILE.nik_masked
      : MASKED_NIK

    const dataKendaraan = this.vehicleOrder
      .map((key) => this.vehiclesByNopol.get(key))
      .filter((record): record is MockVehicleRecord => Boolean(record))
      .map((record) => ({
        ...record.summary,
        tagihan: {
          ...record.summary.tagihan,
          periode_akumulasi: [...record.summary.tagihan.periode_akumulasi],
        },
      }))

    const response: VehiclesResponse = {
      status: 'SUCCESS',
      nik: maskedNik,
      nama_pemilik: MOCK_CITIZEN_PROFILE.nama_pemilik,
      total_kendaraan: dataKendaraan.length,
      data_kendaraan: dataKendaraan,
    }

    this.emitTrace({
      type: 'INQUIRY',
      actor: 'Kominfo (JSS Backend) ➔ Samsat',
      endpoint: `GET /api/v2/kendaraan?nik=${maskedNik}`,
      message: `200 OK [mTLS OK]: ${dataKendaraan.length} kendaraan berhasil dimuat dari Database Samsat DIY`,
      payload: response as unknown as Record<string, unknown>,
      latencyMs,
      httpStatus: 200,
    })

    return response
  }

  async getAllPaidHistory(): Promise<AllPaidHistoryResponse> {
    const latencyMs = 135
    await this.delay(latencyMs)

    const maskedNik = isMaskedNik(MOCK_CITIZEN_PROFILE.nik_masked)
      ? MOCK_CITIZEN_PROFILE.nik_masked
      : MASKED_NIK

    const records: PaidTransactionRecord[] = []
    for (const key of this.vehicleOrder) {
      const record = this.vehiclesByNopol.get(key)
      if (!record) continue
      for (const item of record.paid_history) {
        records.push({
          nopol: record.summary.nopol,
          merk: record.summary.merk,
          tipe: record.summary.tipe,
          jenis: record.summary.jenis,
          history: { ...item },
        })
      }
    }

    records.sort((a, b) => {
      if (b.history.tahun !== a.history.tahun) {
        return b.history.tahun - a.history.tahun
      }
      return b.history.ntpn.localeCompare(a.history.ntpn)
    })

    const response: AllPaidHistoryResponse = {
      status: 'SUCCESS',
      nik: maskedNik,
      total_transaksi: records.length,
      records,
    }

    this.emitTrace({
      type: 'INQUIRY',
      actor: 'Kominfo (JSS) ➔ Samsat',
      endpoint: `GET /api/v2/pajak/riwayat?nik=${maskedNik}`,
      message: `200 OK: ${records.length} arsip transaksi lunas lintas kendaraan dimuat`,
      payload: {
        status: response.status,
        nik: response.nik,
        total_transaksi: response.total_transaksi,
        records: records.map((entry) => ({
          nopol: entry.nopol,
          tahun: entry.history.tahun,
          periode: entry.history.periode ?? String(entry.history.tahun),
          nominal: entry.history.nominal,
          ntpn: entry.history.ntpn,
        })),
      },
      latencyMs,
      httpStatus: 200,
    })

    return response
  }

  async getTaxYears(nopol: string): Promise<TaxYearsResponse> {
    const latencyMs = 140
    await this.delay(latencyMs)

    const record = this.getVehicleOrThrow(nopol)
    const nopolNormalized = normalizeNopol(record.summary.nopol)

    // Penegakan FIFO: unpaid_years selalu diurutkan ascending dari tahun tertua
    const unpaidYears = [...record.unpaid_years]
      .sort((a, b) => a.tahun - b.tahun)
      .map((item, idx) => ({
        ...item,
        card_num: idx + 1,
      }))

    const totalAkumulasi = unpaidYears.reduce((sum, item) => sum + item.subtotal, 0)

    const paidHistory = [...record.paid_history]
      .sort((a, b) => b.tahun - a.tahun)
      .map((item) => ({ ...item }))

    const response: TaxYearsResponse = {
      nopol: record.summary.nopol,
      unpaid_years: unpaidYears,
      total_akumulasi: totalAkumulasi,
      paid_history: paidHistory,
    }

    this.emitTrace({
      type: 'INQUIRY',
      actor: 'Kominfo (JSS) ➔ Samsat',
      endpoint: `GET /api/v2/pajak/tahun?nopol=${nopolNormalized}`,
      message: `200 OK: ${unpaidYears.length} periode belum lunas (FIFO), ${paidHistory.length} arsip lunas`,
      payload: {
        nopol: response.nopol,
        unpaid_years: response.unpaid_years.map((u) => ({
          card_num: u.card_num,
          tahun: u.tahun,
          status: u.status,
          subtotal: u.subtotal,
        })),
        total_akumulasi: response.total_akumulasi,
        paid_history: response.paid_history.map((p) => ({
          tahun: p.tahun,
          ntpn: p.ntpn,
          nominal: p.nominal,
          status: p.status,
        })),
      },
      latencyMs,
      httpStatus: 200,
    })

    return response
  }

  async getBillingDetail(nopol: string): Promise<BillingDetailResponse> {
    const latencyMs = 150
    await this.delay(latencyMs)

    const record = this.getVehicleOrThrow(nopol)
    const nopolNormalized = normalizeNopol(record.summary.nopol)
    const unpaidYears = [...record.unpaid_years].sort((a, b) => a.tahun - b.tahun)

    if (unpaidYears.length === 0) {
      this.emitTrace({
        type: 'WARN',
        actor: 'Samsat DIY',
        endpoint: `GET /api/v2/pajak/detail?nopol=${nopolNormalized}&mode=accumulation`,
        message: `404 Not Found: Tidak ada tagihan aktif untuk nopol ${record.summary.nopol} (seluruh periode sudah LUNAS).`,
        httpStatus: 404,
      })
      throw new Error(`Seluruh tagihan pajak untuk ${record.summary.nopol} sudah lunas.`)
    }

    let pkbPokok = 0
    let swdklljPokok = 0
    let dendaPkb = 0
    let dendaSwdkllj = 0
    let dendaAkumulasi = 0
    let totalAkumulasi = 0

    for (const item of unpaidYears) {
      pkbPokok += item.pokok_pkb
      swdklljPokok += item.pokok_swdkllj
      dendaPkb += item.denda_pkb
      dendaSwdkllj += item.denda_swdkllj
      dendaAkumulasi += item.denda
      totalAkumulasi += item.subtotal
    }

    const firstYear = unpaidYears[0].tahun
    const lastYear = unpaidYears[unpaidYears.length - 1].tahun
    const isAccumulated = unpaidYears.length > 1
    const periode = isAccumulated ? `${firstYear} - ${lastYear}` : `${firstYear}`

    const response: BillingDetailResponse = {
      nopol: record.summary.nopol,
      periode,
      is_accumulated: isAccumulated,
      pkb_pokok: pkbPokok,
      swdkllj_pokok: swdklljPokok,
      pnbp: record.pnbp,
      denda_pkb: dendaPkb,
      denda_swdkllj: dendaSwdkllj,
      denda_akumulasi: dendaAkumulasi,
      total_akumulasi: totalAkumulasi,
      masa_pajak_baru: record.masa_pajak_baru,
    }

    this.emitTrace({
      type: 'INQUIRY',
      actor: 'Kominfo (JSS) ➔ Samsat',
      endpoint: `GET /api/v2/pajak/detail?nopol=${nopolNormalized}&mode=accumulation`,
      message: `200 OK: Rincian resmi Samsat untuk periode ${periode}`,
      payload: response as unknown as Record<string, unknown>,
      latencyMs,
      httpStatus: 200,
    })

    return response
  }

  async createBillingAndQris(req: BillingCreateRequest): Promise<BillingCreateResponse> {
    const record = this.getVehicleOrThrow(req.nopol)
    const nopolKey = normalizeNopol(record.summary.nopol)

    // Jika masih ada lock aktif untuk nopol yang sama dan belum expired, lepaskan/pakai ulang aman
    const existingLockId = this.activeLockByNopol.get(nopolKey)
    if (existingLockId) {
      const existingSlot = this.billingsById.get(existingLockId)
      if (
        existingSlot &&
        existingSlot.status === 'PENDING' &&
        existingSlot.billing.trx_kominfo_id === req.trx_kominfo_id
      ) {
        return existingSlot.billing
      }
    }

    // Tahap 1: Kominfo -> Samsat POST /api/v2/billing/create
    this.emitTrace({
      type: 'LOCK',
      actor: 'Kominfo (JSS) ➔ Samsat',
      endpoint: 'POST /api/v2/billing/create',
      message: `Request kunci tagihan & penerbitan kode billing untuk ${record.summary.nopol}`,
      payload: {
        trx_kominfo_id: req.trx_kominfo_id,
        nopol: record.summary.nopol,
        periode: req.periode,
        total_nominal: req.total_nominal,
      },
    })

    await this.delay(240)

    this.billingSeq += 1
    const billingSuffix = this.billingSeq === 1 ? '9812' : String(9811 + this.billingSeq)
    const billingSamsatId = `BILL-DIY-20261106-${billingSuffix}`
    const bpdTrxId =
      this.billingSeq === 1 ? 'BPD-QR-98218192' : `BPD-QR-${98218191 + this.billingSeq}`

    this.emitTrace({
      type: 'LOCK',
      actor: 'Samsat Core Tax',
      message: `Lock akumulasi tagihan nopol ${record.summary.nopol} periode ${req.periode} (status: BILLING_LOCKED, TTL 15 menit, cegah double-payment).`,
      payload: {
        billing_samsat_id: billingSamsatId,
        trx_kominfo_id: req.trx_kominfo_id,
        status: 'BILLING_LOCKED',
      },
    })

    // Tahap 2: Samsat (Merchant Resmi) -> BPD DIY POST /api/v1/qris/generate
    this.emitTrace({
      type: 'BANK',
      actor: 'Samsat ➔ BPD DIY',
      endpoint: 'POST /api/v1/qris/generate',
      message: `Request Dynamic QRIS ASPI [Merchant: ${MOCK_MERCHANT_BPD.merchant_display}]`,
      payload: {
        merchant_id: MOCK_MERCHANT_BPD.merchant_id,
        billing_samsat_id: billingSamsatId,
        amount: req.total_nominal,
        expired_minutes: MOCK_MERCHANT_BPD.qris_ttl_minutes,
        idempotency_key: billingSamsatId,
      },
    })

    await this.delay(260)

    const expiredAt = new Date(
      Date.now() + MOCK_MERCHANT_BPD.qris_ttl_seconds * 1000,
    ).toISOString()
    const qrString = buildAspsDynamicQrString(billingSamsatId, req.total_nominal)

    this.emitTrace({
      type: 'BANK',
      actor: 'BPD DIY ➔ Samsat',
      endpoint: 'POST /api/v1/qris/generate',
      message: '200 OK: Dynamic QRIS ASPI berhasil diterbitkan oleh Bank BPD DIY',
      payload: {
        bpd_trx_id: bpdTrxId,
        nmid: MOCK_MERCHANT_BPD.nmid,
        qr_string: qrString,
        expired_at: expiredAt,
      },
      latencyMs: 260,
      httpStatus: 200,
    })

    await this.delay(140)

    const response: BillingCreateResponse = {
      status: 'BILLING_LOCKED',
      billing_samsat_id: billingSamsatId,
      trx_kominfo_id: req.trx_kominfo_id,
      bpd_trx_id: bpdTrxId,
      nopol: record.summary.nopol,
      periode: req.periode,
      total_nominal: req.total_nominal,
      qr_string: qrString,
      expired_at: expiredAt,
      merchant: MOCK_MERCHANT_BPD.merchant,
      merchant_display: MOCK_MERCHANT_BPD.merchant_display,
      nmid: MOCK_MERCHANT_BPD.nmid,
      pjp: MOCK_MERCHANT_BPD.pjp,
    }

    this.billingsById.set(billingSamsatId, {
      billing: response,
      nopolKey,
      status: 'PENDING',
    })
    this.activeLockByNopol.set(nopolKey, billingSamsatId)

    this.emitTrace({
      type: 'SUCCESS',
      actor: 'Samsat ➔ Kominfo (JSS)',
      endpoint: 'POST /api/v2/billing/create',
      message: '200 OK: Billing terkunci & payload QRIS siap dirender di layar warga',
      payload: response as unknown as Record<string, unknown>,
      latencyMs: 640,
      httpStatus: 200,
    })

    return response
  }

  async checkBillingStatus(billingSamsatId: string): Promise<BillingStatusCheckResponse> {
    const slot = this.billingsById.get(billingSamsatId)

    this.emitTrace({
      type: 'INQUIRY',
      actor: 'Kominfo (JSS) ➔ Samsat',
      endpoint: `GET /api/v2/billing/status?billing_samsat_id=${billingSamsatId}`,
      message: 'Fallback status check ke Core Tax Samsat DIY',
    })

    await this.delay(180)

    if (!slot) {
      return {
        status: 'EXPIRED',
        billing_samsat_id: billingSamsatId,
        checked_at: new Date().toISOString(),
        message: 'Kode billing tidak aktif atau telah kedaluwarsa.',
      }
    }

    if (slot.status === 'SETTLED') {
      return {
        status: 'SETTLED',
        billing_samsat_id: billingSamsatId,
        ntpn: slot.ntpn,
        checked_at: new Date().toISOString(),
        message: 'Pembayaran telah tercatat LUNAS di Samsat DIY.',
      }
    }

    if (slot.status === 'PAID') {
      return {
        status: 'PAID',
        billing_samsat_id: billingSamsatId,
        checked_at: new Date().toISOString(),
        message: 'Dana telah diterima dan sedang dibukukan oleh Samsat DIY.',
      }
    }

    if (slot.status === 'EXPIRED' || slot.status === 'CANCELLED') {
      return {
        status: 'EXPIRED',
        billing_samsat_id: billingSamsatId,
        checked_at: new Date().toISOString(),
        message: 'Masa berlaku QRIS telah habis atau dibatalkan.',
      }
    }

    this.emitTrace({
      type: 'INQUIRY',
      actor: 'Samsat ➔ BPD DIY',
      endpoint: `GET /api/v1/qris/status?bpd_trx_id=${slot.billing.bpd_trx_id}`,
      message: '200 OK: Status BPD DIY masih UNPAID (menunggu pembayaran nasabah)',
      payload: {
        bpd_trx_id: slot.billing.bpd_trx_id,
        status: 'UNPAID',
        expired_at: slot.billing.expired_at,
      },
      latencyMs: 180,
      httpStatus: 200,
    })

    return {
      status: 'PENDING',
      billing_samsat_id: billingSamsatId,
      checked_at: new Date().toISOString(),
      message: 'Status BPD DIY: Menunggu pembayaran masuk.',
    }
  }

  async cancelBilling(billingSamsatId: string): Promise<BillingCancelResponse> {
    const slot = this.billingsById.get(billingSamsatId)
    const nopolLabel = slot?.billing.nopol ?? '-'

    this.emitTrace({
      type: 'WARN',
      actor: 'Kominfo (JSS) ➔ Samsat',
      endpoint: `DELETE /api/v2/billing/${billingSamsatId}`,
      message: `Permintaan pembatalan manual billing ${billingSamsatId} oleh warga`,
    })

    await this.delay(180)

    if (slot?.status === 'PAID' || slot?.status === 'SETTLED') {
      throw new Error('Pembayaran sudah diterima. Periksa status transaksi.')
    }

    if (slot) {
      slot.status = 'CANCELLED'
      if (this.activeLockByNopol.get(slot.nopolKey) === billingSamsatId) {
        this.activeLockByNopol.delete(slot.nopolKey)
      }
    }

    const response: BillingCancelResponse = {
      status: 'CANCELLED',
      billing_samsat_id: billingSamsatId,
      message: 'Tagihan dibatalkan dan lock tagihan di Samsat DIY dilepas.',
    }

    this.emitTrace({
      type: 'WARN',
      actor: 'Samsat Core Tax',
      endpoint: `DELETE /api/v2/billing/${billingSamsatId}`,
      message: `200 OK: Lock tagihan nopol ${nopolLabel} berhasil dilepas (CANCELLED).`,
      payload: response as unknown as Record<string, unknown>,
      latencyMs: 180,
      httpStatus: 200,
    })

    return response
  }

  markBillingExpired(billingSamsatId: string, nopol: string): void {
    const slot = this.billingsById.get(billingSamsatId)
    if (slot && slot.status !== 'PENDING') return
    if (slot) {
      slot.status = 'EXPIRED'
      if (this.activeLockByNopol.get(slot.nopolKey) === billingSamsatId) {
        this.activeLockByNopol.delete(slot.nopolKey)
      }
    }

    this.emitTrace({
      type: 'WARN',
      actor: 'Samsat Scheduler (CRON)',
      endpoint: 'POST /webhook/v2/billing-expired',
      message: `CRON Auto-Release: Masa berlaku QRIS habis (15:00). Lock tagihan nopol ${nopol} otomatis dilepas (EXPIRED).`,
      payload: {
        billing_samsat_id: billingSamsatId,
        nopol,
        status: 'EXPIRED',
      },
      httpStatus: 200,
    })
  }

  async simulatePaymentSettlement(
    billing: BillingCreateResponse,
    onPaymentReceived?: (paidAt: string) => void,
  ): Promise<PaymentSuccessWebhookPayload> {
    const record = this.getVehicleOrThrow(billing.nopol)
    const nopolKey = normalizeNopol(record.summary.nopol)
    const paidAt = new Date()
    const slot = this.billingsById.get(billing.billing_samsat_id)
    if (!slot || slot.status !== 'PENDING') {
      throw new Error('QRIS tidak aktif. Periksa status transaksi.')
    }
    slot.status = 'PAID'

    // STEP 1: BPD DIY kirim webhook HMAC-SHA256 ke Samsat DIY
    this.emitTrace({
      type: 'BANK',
      actor: 'BPD DIY ➔ Samsat',
      endpoint: 'POST /webhook/v2/payment-notification',
      message: 'Nasabah scan & bayar QRIS sukses — BPD DIY kirim webhook HMAC SHA-256 ke Samsat',
      payload: {
        headers: {
          'X-BPD-Signature': 'hmac-sha256-8a9d12f4c7e0...',
          'X-BPD-Timestamp': Math.floor(paidAt.getTime() / 1000),
          'X-Idempotency-Key': billing.bpd_trx_id,
        },
        body: {
          bpd_trx_id: billing.bpd_trx_id,
          billing_samsat_id: billing.billing_samsat_id,
          amount: billing.total_nominal,
          paid_at: paidAt.toISOString(),
          status: 'SUCCESS',
        },
      },
      httpStatus: 200,
    })

    onPaymentReceived?.(paidAt.toISOString())
    await this.delay(320)

    this.settlementSeq += 1
    const ntpnSuffix = this.settlementSeq === 1 ? '9812' : String(9811 + this.settlementSeq)
    const ntpn = `NTPN-20261106-BPD${ntpnSuffix}`
    const skkpDownloadUrl = `https://samsat.jogjaprov.go.id/eskkp/download/${ntpn}`

    // Hitung komponen pelunasan sebelum mengosongkan unpaid_years pada record sesi
    const unpaidSnapshot = [...record.unpaid_years].sort((a, b) => a.tahun - b.tahun)
    const totalPokokPkb = unpaidSnapshot.reduce((sum, item) => sum + item.pokok_pkb, 0)
    const totalPokokSwdkllj = unpaidSnapshot.reduce((sum, item) => sum + item.pokok_swdkllj, 0)
    const totalDendaPkb = unpaidSnapshot.reduce((sum, item) => sum + item.denda_pkb, 0)
    const totalDendaSwdkllj = unpaidSnapshot.reduce((sum, item) => sum + item.denda_swdkllj, 0)
    const latestPaidYear =
      unpaidSnapshot.length > 0
        ? unpaidSnapshot[unpaidSnapshot.length - 1].tahun
        : new Date().getFullYear()

    const newPaidEntry: PaidHistoryItem = {
      tahun: latestPaidYear,
      periode: billing.periode,
      nominal: billing.total_nominal,
      pokok_pkb: totalPokokPkb,
      pokok_swdkllj: totalPokokSwdkllj,
      pnbp: record.pnbp,
      denda_pkb: totalDendaPkb,
      denda_swdkllj: totalDendaSwdkllj,
      ntpn,
      status: 'LUNAS',
      tgl_bayar: formatPaymentDateId(paidAt),
      masa_pajak_baru: record.masa_pajak_baru,
    }

    // Mutasi status kendaraan di memori sesi menjadi LUNAS + tambah arsip e-SKKP teratas
    record.unpaid_years = []
    record.paid_history = [newPaidEntry, ...record.paid_history]
    record.summary = {
      ...record.summary,
      masa_pajak: record.masa_pajak_baru_short,
      status_tagihan: 'LUNAS',
      tagihan: {
        periode_akumulasi: [],
        total_nominal: 0,
        ada_denda: false,
      },
    }

    slot.status = 'SETTLED'
    slot.ntpn = ntpn
    if (this.activeLockByNopol.get(nopolKey) === billing.billing_samsat_id) {
      this.activeLockByNopol.delete(nopolKey)
    }

    // STEP 2: Samsat bukukan lunas, terbitkan NTPN & e-SKKP
    this.emitTrace({
      type: 'SUCCESS',
      actor: 'Samsat Core Tax',
      message: `Verifikasi HMAC BPD VALID ➔ Bukukan LUNAS (${billing.periode}) ➔ Terbitkan NTPN ${ntpn} & e-SKKP Sah`,
      payload: {
        billing_samsat_id: billing.billing_samsat_id,
        ntpn,
        status: 'SETTLED',
        masa_pajak_baru: record.masa_pajak_baru,
      },
    })

    const webhookPayload: PaymentSuccessWebhookPayload = {
      billing_samsat_id: billing.billing_samsat_id,
      nopol: record.summary.nopol,
      periode: billing.periode,
      ntpn,
      status: 'SETTLED',
      total_bayar: billing.total_nominal,
      masa_pajak_baru: record.masa_pajak_baru,
      skkp_download_url: skkpDownloadUrl,
    }

    // STEP 3: Samsat kirim webhook berantai ke Kominfo (JSS)
    this.emitTrace({
      type: 'SUCCESS',
      actor: 'Samsat ➔ Kominfo (JSS)',
      endpoint: 'POST /webhook/v2/payment-success',
      message: 'Chain Webhook SETTLED + NTPN + e-SKKP URL dikirim ke Kominfo (JSS)',
      payload: {
        headers: {
          'X-SAM-Signature': 'hmac-sha256-4f7b29e1a3c8...',
          'X-Idempotency-Key': billing.billing_samsat_id,
        },
        body: webhookPayload,
      },
      latencyMs: 320,
      httpStatus: 200,
    })

    await this.delay(220)

    // STEP 4: Kominfo push notifikasi sukses ke aplikasi warga
    this.emitTrace({
      type: 'SUCCESS',
      actor: 'Kominfo (JSS) ➔ App Warga',
      message: `WebSocket Push Notification terkirim: ${record.summary.nopol} LUNAS (NTPN: ${ntpn})`,
      payload: {
        status: 'SETTLED',
        nopol: record.summary.nopol,
        ntpn,
        total_bayar: billing.total_nominal,
      },
    })

    return webhookPayload
  }
}

export function createMockTaxServiceAdapter(
  options: MockTaxServiceOptions = {},
): MockTaxServiceAdapter {
  return new MockTaxServiceAdapter(options)
}
