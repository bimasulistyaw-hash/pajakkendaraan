import type {
  AllPaidHistoryResponse,
  BillingCancelResponse,
  BillingCreateRequest,
  BillingCreateResponse,
  BillingDetailResponse,
  BillingStatusCheckResponse,
  PaymentSuccessWebhookPayload,
  TaxYearsResponse,
  TraceLogEntry,
  VehiclesResponse,
} from '@/types/pkb'

/** Callback penerima event API trace secara real-time untuk `DevInspectorSheet`. */
export type TraceEmitter = (entry: TraceLogEntry) => void

/**
 * Port Layanan Integrasi Pajak Kendaraan (Hexagonal Architecture — AD-2).
 *
 * Seluruh operasi UI & Session Store WAJIB berkomunikasi melalui interface ini.
 * Pada fase produksi, cukup tukar `MockTaxServiceAdapter` dengan `BffRestTaxAdapter`
 * yang memanggil BFF Kominfo (`/pajak/*`) tanpa mengubah satu pun komponen layar UI.
 */
export interface ITaxIntegrationService {
  getVehicles(): Promise<VehiclesResponse>
  getAllPaidHistory(): Promise<AllPaidHistoryResponse>
  getTaxYears(nopol: string): Promise<TaxYearsResponse>
  getBillingDetail(nopol: string): Promise<BillingDetailResponse>
  createBillingAndQris(req: BillingCreateRequest): Promise<BillingCreateResponse>
  checkBillingStatus(billingSamsatId: string): Promise<BillingStatusCheckResponse>
  cancelBilling(billingSamsatId: string): Promise<BillingCancelResponse>
  simulatePaymentSettlement(
    billing: BillingCreateResponse,
    onPaymentReceived?: (paidAt: string) => void,
  ): Promise<PaymentSuccessWebhookPayload>
}

/**
 * Kontrak perluasan opsional untuk adapter yang mendukung trace observer & kontrol sesi prototype.
 * Adapter REST produksi tidak wajib mengimplementasikan interface ini.
 */
export interface IObservableTaxService extends ITaxIntegrationService {
  onTrace(listener: TraceEmitter): () => void
  getTraceBuffer(): readonly TraceLogEntry[]
  clearTraceBuffer(): void
  markBillingExpired(billingSamsatId: string, nopol: string): void
  resetMockState(): void
}

/** Type guard untuk memeriksa apakah service mendukung fitur observasi/reset mock prototype. */
export function isObservableTaxService(
  service: ITaxIntegrationService,
): service is IObservableTaxService {
  return (
    typeof (service as Partial<IObservableTaxService>).onTrace === 'function' &&
    typeof (service as Partial<IObservableTaxService>).resetMockState === 'function'
  )
}
