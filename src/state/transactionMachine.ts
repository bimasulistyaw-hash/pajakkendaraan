import type {
  BillingCreateResponse,
  BillingDetailResponse,
  IntegrationStepNumber,
  PaymentSuccessWebhookPayload,
  TransactionStatus,
  UnpaidYearItem,
} from '@/types/pkb'

/**
 * Pure Finite State Machine Transaksi PKB (AD-3 & BLUEPRINT_PROTOTYPE_WEB_PKB.md §8.1).
 *
 * Seluruh transisi status WAJIB melalui `transitionTransaction(state, event)`.
 * Transisi di luar graf resmi ditolak tanpa mengubah `state.status` dan dicatat pada
 * `lastRejectedTransition` agar mudah diaudit maupun diuji secara unit.
 */

export interface RejectedTransitionInfo {
  from: TransactionStatus
  eventType: TransactionEvent['type']
  reason: string
}

export interface TransactionMachineState {
  status: TransactionStatus
  selectedNopol: string | null
  selectedPeriod: string | null
  unpaidYears: UnpaidYearItem[]
  billingDetail: BillingDetailResponse | null
  activeBilling: BillingCreateResponse | null
  settlement: PaymentSuccessWebhookPayload | null
  activeFlowStep: IntegrationStepNumber
  lastRejectedTransition: RejectedTransitionInfo | null
}

export type TransactionEvent =
  | { type: 'SELECT_VEHICLE'; nopol: string; unpaidYears: UnpaidYearItem[] }
  | { type: 'SELECT_ACCUMULATION'; detail: BillingDetailResponse }
  | { type: 'CLICK_PAY_QRIS' }
  | { type: 'SAMSAT_LOCK_OK'; billing?: BillingCreateResponse }
  | { type: 'BILLING_CREATE_FAILED' }
  | { type: 'BPD_QRIS_OK'; billing: BillingCreateResponse }
  | { type: 'SIMULATE_BANK_PAYMENT' }
  | { type: 'SAMSAT_SETTLE_OK'; payload: PaymentSuccessWebhookPayload }
  | { type: 'TIMER_TIMEOUT' }
  | { type: 'ACK_EXPIRED' }
  | { type: 'CONFIRM_CANCEL' }
  | { type: 'ACK_CANCEL' }
  | { type: 'BACK_TO_YEARS' }
  | { type: 'RETURN_HOME' }
  | { type: 'RESET_SESSION' }

/**
 * Tabel graf transisi resmi (Single Source of Truth) sesuai Blueprint §8.1 & Blueprint Optimal §4.
 */
export const ALLOWED_TRANSITIONS: Readonly<
  Record<TransactionStatus, Readonly<Partial<Record<TransactionEvent['type'], TransactionStatus>>>>
> = {
  IDLE: {
    SELECT_VEHICLE: 'TAHUN_LOADED',
    RESET_SESSION: 'IDLE',
  },
  TAHUN_LOADED: {
    SELECT_VEHICLE: 'TAHUN_LOADED',
    SELECT_ACCUMULATION: 'DETAIL_CONFIRMED',
    RETURN_HOME: 'IDLE',
    RESET_SESSION: 'IDLE',
  },
  DETAIL_CONFIRMED: {
    SELECT_ACCUMULATION: 'DETAIL_CONFIRMED',
    CLICK_PAY_QRIS: 'INITIATED',
    BACK_TO_YEARS: 'TAHUN_LOADED',
    RETURN_HOME: 'IDLE',
    RESET_SESSION: 'IDLE',
  },
  INITIATED: {
    SAMSAT_LOCK_OK: 'BILLING_LOCKED',
    BILLING_CREATE_FAILED: 'DETAIL_CONFIRMED',
    RESET_SESSION: 'IDLE',
  },
  BILLING_LOCKED: {
    BPD_QRIS_OK: 'QRIS_GENERATED',
    TIMER_TIMEOUT: 'EXPIRED',
    CONFIRM_CANCEL: 'CANCELLED',
    RESET_SESSION: 'IDLE',
  },
  QRIS_GENERATED: {
    SIMULATE_BANK_PAYMENT: 'PAID',
    TIMER_TIMEOUT: 'EXPIRED',
    CONFIRM_CANCEL: 'CANCELLED',
    RESET_SESSION: 'IDLE',
  },
  PAID: {
    SAMSAT_SETTLE_OK: 'SETTLED',
    RESET_SESSION: 'IDLE',
  },
  SETTLED: {
    RETURN_HOME: 'IDLE',
    SELECT_VEHICLE: 'TAHUN_LOADED',
    RESET_SESSION: 'IDLE',
  },
  EXPIRED: {
    ACK_EXPIRED: 'DETAIL_CONFIRMED',
    RETURN_HOME: 'IDLE',
    RESET_SESSION: 'IDLE',
  },
  CANCELLED: {
    ACK_CANCEL: 'DETAIL_CONFIRMED',
    RETURN_HOME: 'IDLE',
    RESET_SESSION: 'IDLE',
  },
} as const

export const INITIAL_TRANSACTION_STATE: TransactionMachineState = {
  status: 'IDLE',
  selectedNopol: null,
  selectedPeriod: null,
  unpaidYears: [],
  billingDetail: null,
  activeBilling: null,
  settlement: null,
  activeFlowStep: 1,
  lastRejectedTransition: null,
}

/** Mengurutkan tahun belum lunas secara FIFO (tertua -> terbaru) dan menormalisasi `card_num`. */
export function enforceFifoUnpaidYears(years: readonly UnpaidYearItem[]): UnpaidYearItem[] {
  return [...years]
    .sort((a, b) => a.tahun - b.tahun)
    .map((item, index) => ({
      ...item,
      card_num: index + 1,
    }))
}

/** Membentuk label periode FIFO kanonis (`"2025 - 2026"` atau `"2027"`). */
export function formatFifoPeriodLabel(unpaidYears: readonly UnpaidYearItem[]): string {
  const ordered = enforceFifoUnpaidYears(unpaidYears)
  if (ordered.length === 0) return ''
  if (ordered.length === 1) return String(ordered[0].tahun)
  return `${ordered[0].tahun} - ${ordered[ordered.length - 1].tahun}`
}

/**
 * Memvalidasi aturan FIFO tanpa lompat tahun:
 * Tahun yang dibayar wajib berurutan mulai dari tahun tertunggak tertua dan mencakup
 * seluruh tahun pada akumulasi tanpa melewatkan tahun yang lebih lama.
 */
export function isFifoSelectionValid(
  unpaidYears: readonly UnpaidYearItem[],
  selectedYears: readonly number[],
): boolean {
  const ordered = enforceFifoUnpaidYears(unpaidYears)
  if (ordered.length === 0 || selectedYears.length === 0) return false
  if (selectedYears.length !== ordered.length) return false

  const sortedSelected = [...selectedYears].sort((a, b) => a - b)
  return ordered.every((item, idx) => item.tahun === sortedSelected[idx])
}

/** Memetakan status FSM ke nomor langkah narasi 1..6 (`prototype_mobile_pkb.html`). */
export function getFlowStepForStatus(status: TransactionStatus): IntegrationStepNumber {
  switch (status) {
    case 'IDLE':
      return 1
    case 'TAHUN_LOADED':
      return 2
    case 'DETAIL_CONFIRMED':
    case 'INITIATED':
    case 'BILLING_LOCKED':
    case 'EXPIRED':
    case 'CANCELLED':
      return 3
    case 'QRIS_GENERATED':
      return 4
    case 'PAID':
      return 5
    case 'SETTLED':
      return 6
  }
}

/** Memeriksa apakah sebuah event diperbolehkan dari state saat ini. */
export function canTransition(
  from: TransactionStatus,
  eventType: TransactionEvent['type'],
): boolean {
  if (eventType === 'RESET_SESSION') return true
  return ALLOWED_TRANSITIONS[from][eventType] !== undefined
}

function rejectTransition(
  state: TransactionMachineState,
  eventType: TransactionEvent['type'],
  reason: string,
): TransactionMachineState {
  return {
    ...state,
    lastRejectedTransition: {
      from: state.status,
      eventType,
      reason,
    },
  }
}

/**
 * Fungsi transisi murni (pure reducer) untuk State Machine transaksi PKB.
 */
export function transitionTransaction(
  state: TransactionMachineState,
  event: TransactionEvent,
): TransactionMachineState {
  if (event.type === 'RESET_SESSION') {
    return { ...INITIAL_TRANSACTION_STATE }
  }

  const nextStatus = ALLOWED_TRANSITIONS[state.status][event.type]
  if (!nextStatus) {
    return rejectTransition(
      state,
      event.type,
      `Transisi ilegal: event "${event.type}" ditolak dari status "${state.status}".`,
    )
  }

  switch (event.type) {
    case 'SELECT_VEHICLE': {
      const fifoYears = enforceFifoUnpaidYears(event.unpaidYears)
      return {
        ...state,
        status: nextStatus,
        selectedNopol: event.nopol,
        selectedPeriod: formatFifoPeriodLabel(fifoYears) || null,
        unpaidYears: fifoYears,
        billingDetail: null,
        activeBilling: null,
        settlement: null,
        activeFlowStep: getFlowStepForStatus(nextStatus),
        lastRejectedTransition: null,
      }
    }

    case 'SELECT_ACCUMULATION': {
      if (state.unpaidYears.length === 0) {
        return rejectTransition(
          state,
          event.type,
          'Tidak ada tagihan aktif (unpaid_years kosong) untuk masuk ke rincian billing.',
        )
      }
      const expectedPeriod = formatFifoPeriodLabel(state.unpaidYears)
      if (event.detail.periode !== expectedPeriod) {
        return rejectTransition(
          state,
          event.type,
          `Pelanggaran aturan FIFO: periode "${event.detail.periode}" tidak cocok dengan akumulasi wajib "${expectedPeriod}".`,
        )
      }
      return {
        ...state,
        status: nextStatus,
        selectedPeriod: event.detail.periode,
        billingDetail: event.detail,
        activeBilling: null,
        settlement: null,
        activeFlowStep: getFlowStepForStatus(nextStatus),
        lastRejectedTransition: null,
      }
    }

    case 'CLICK_PAY_QRIS': {
      if (!state.billingDetail) {
        return rejectTransition(
          state,
          event.type,
          'Rincian billing belum dikonfirmasi sebelum memulai pembayaran QRIS.',
        )
      }
      return {
        ...state,
        status: nextStatus,
        activeFlowStep: getFlowStepForStatus(nextStatus),
        lastRejectedTransition: null,
      }
    }

    case 'SAMSAT_LOCK_OK': {
      return {
        ...state,
        status: nextStatus,
        activeBilling: event.billing ?? state.activeBilling,
        activeFlowStep: getFlowStepForStatus(nextStatus),
        lastRejectedTransition: null,
      }
    }

    case 'BILLING_CREATE_FAILED': {
      return {
        ...state,
        status: nextStatus,
        activeBilling: null,
        activeFlowStep: getFlowStepForStatus(nextStatus),
        lastRejectedTransition: null,
      }
    }

    case 'BPD_QRIS_OK': {
      return {
        ...state,
        status: nextStatus,
        activeBilling: event.billing,
        activeFlowStep: getFlowStepForStatus(nextStatus),
        lastRejectedTransition: null,
      }
    }

    case 'SIMULATE_BANK_PAYMENT': {
      if (!state.activeBilling) {
        return rejectTransition(
          state,
          event.type,
          'Tidak ada billing QRIS aktif untuk disimulasikan pembayarannya.',
        )
      }
      return {
        ...state,
        status: nextStatus,
        activeFlowStep: getFlowStepForStatus(nextStatus),
        lastRejectedTransition: null,
      }
    }

    case 'SAMSAT_SETTLE_OK': {
      return {
        ...state,
        status: nextStatus,
        unpaidYears: [],
        settlement: event.payload,
        activeFlowStep: getFlowStepForStatus(nextStatus),
        lastRejectedTransition: null,
      }
    }

    case 'TIMER_TIMEOUT': {
      return {
        ...state,
        status: nextStatus,
        activeFlowStep: getFlowStepForStatus(nextStatus),
        lastRejectedTransition: null,
      }
    }

    case 'ACK_EXPIRED': {
      return {
        ...state,
        status: nextStatus,
        activeBilling: null,
        activeFlowStep: getFlowStepForStatus(nextStatus),
        lastRejectedTransition: null,
      }
    }

    case 'CONFIRM_CANCEL': {
      return {
        ...state,
        status: nextStatus,
        activeFlowStep: getFlowStepForStatus(nextStatus),
        lastRejectedTransition: null,
      }
    }

    case 'ACK_CANCEL': {
      return {
        ...state,
        status: nextStatus,
        activeBilling: null,
        activeFlowStep: getFlowStepForStatus(nextStatus),
        lastRejectedTransition: null,
      }
    }

    case 'BACK_TO_YEARS': {
      return {
        ...state,
        status: nextStatus,
        billingDetail: null,
        activeBilling: null,
        activeFlowStep: getFlowStepForStatus(nextStatus),
        lastRejectedTransition: null,
      }
    }

    case 'RETURN_HOME': {
      return {
        ...INITIAL_TRANSACTION_STATE,
        status: nextStatus,
        activeFlowStep: getFlowStepForStatus(nextStatus),
      }
    }
  }
}
