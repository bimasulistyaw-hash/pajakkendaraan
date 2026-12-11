import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  INTEGRATION_STEP_NARRATIVES,
  MOCK_CITIZEN_PROFILE,
  MOCK_MERCHANT_BPD,
} from '@/data/mockVehicles'
import { normalizeNopol } from '@/lib/utils'
import { createMockTaxServiceAdapter } from '@/services/mockTaxService'
import { isObservableTaxService, type ITaxIntegrationService } from '@/services/taxService'
import {
  INITIAL_TRANSACTION_STATE,
  transitionTransaction,
  type TransactionMachineState,
} from '@/state/transactionMachine'
import { usePkbNotifications, type PkbNotification } from '@/state/usePkbNotifications'
import type {
  AppRoute,
  BillingCancelResponse,
  BillingCreateResponse,
  BillingDetailResponse,
  BillingStatusCheckResponse,
  CitizenProfile,
  CitizenRoute,
  ErdViewerTab,
  EskkpDocumentData,
  IntegrationStepNarratives,
  IntegrationStepNumber,
  PaidHistoryItem,
  PaidTransactionRecord,
  PaymentSuccessWebhookPayload,
  TaxYearsResponse,
  TraceLogEntry,
  TransactionStatus,
  VehicleSummary,
} from '@/types/pkb'

const DEV_ROUTES: ReadonlySet<AppRoute> = new Set(['design-system', 'erd', 'erd-data'])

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

export interface ParsedAppHash {
  route: AppRoute
  nopolParam: string | null
  erdTable: string | null
  erdTab: ErdViewerTab
  erdFromCanvas: boolean
}

export interface NavigateRouteOptions {
  nopol?: string | null
  erdTable?: string | null
  erdTab?: ErdViewerTab
  erdFromCanvas?: boolean
  replace?: boolean
}

function parseErdTab(raw: string | null): ErdViewerTab {
  if (raw === 'columns' || raw === 'ddl') return raw
  return 'data'
}

export function isDevRoute(route: AppRoute): boolean {
  return DEV_ROUTES.has(route)
}

/** Mem-parsing URL hash SPA (`#/vehicles`, `#/years/AB2481XZ`, `#/erd`, `#/erd/data`, `#/design-system`). */
export function parseAppHash(hash: string): ParsedAppHash {
  const normalized = hash.replace(/^#/, '') || '/'
  const [rawPath, queryPart] = normalized.split('?')
  const pathPart = rawPath.replace(/\/+$/, '') || '/'
  const params = new URLSearchParams(queryPart ?? '')

  if (pathPart === '/erd/data') {
    return {
      route: 'erd-data',
      nopolParam: null,
      erdTable: params.get('table'),
      erdTab: parseErdTab(params.get('tab')),
      erdFromCanvas: params.get('from') === 'canvas',
    }
  }

  if (pathPart === '/erd') {
    const legacyTable = params.get('table')
    if (legacyTable) {
      return {
        route: 'erd-data',
        nopolParam: null,
        erdTable: legacyTable,
        erdTab: parseErdTab(params.get('tab')),
        erdFromCanvas: false,
      }
    }
    return {
      route: 'erd',
      nopolParam: null,
      erdTable: null,
      erdTab: 'data',
      erdFromCanvas: false,
    }
  }

  if (pathPart === '/design-system') {
    return {
      route: 'design-system',
      nopolParam: null,
      erdTable: null,
      erdTab: 'data',
      erdFromCanvas: false,
    }
  }

  if (pathPart === '/history') {
    return {
      route: 'history',
      nopolParam: null,
      erdTable: null,
      erdTab: 'data',
      erdFromCanvas: false,
    }
  }

  if (pathPart === '/notifikasi') {
    return {
      route: 'notifications',
      nopolParam: null,
      erdTable: null,
      erdTab: 'data',
      erdFromCanvas: false,
    }
  }

  if (pathPart === '/daftar-kendaraan') {
    return {
      route: 'fleet',
      nopolParam: null,
      erdTable: null,
      erdTab: 'data',
      erdFromCanvas: false,
    }
  }

  if (pathPart.startsWith('/years/')) {
    const rawNopol = decodeURIComponent(pathPart.slice('/years/'.length))
    return {
      route: 'years',
      nopolParam: rawNopol || null,
      erdTable: null,
      erdTab: 'data',
      erdFromCanvas: false,
    }
  }

  if (pathPart === '/qris') {
    return {
      route: 'qris',
      nopolParam: null,
      erdTable: null,
      erdTab: 'data',
      erdFromCanvas: false,
    }
  }

  if (pathPart === '/success') {
    return {
      route: 'success',
      nopolParam: null,
      erdTable: null,
      erdTab: 'data',
      erdFromCanvas: false,
    }
  }

  if (pathPart === '/document') {
    return {
      route: 'document',
      nopolParam: null,
      erdTable: null,
      erdTab: 'data',
      erdFromCanvas: false,
    }
  }

  return {
    route: 'vehicles',
    nopolParam: null,
    erdTable: null,
    erdTab: 'data',
    erdFromCanvas: false,
  }
}

/** Membangun string URL hash SPA tanpa pernah menyertakan NIK (AD-4 & AD-6). */
export function buildAppHash(route: AppRoute, options: NavigateRouteOptions = {}): string {
  switch (route) {
    case 'vehicles':
      return '#/vehicles'
    case 'notifications':
      return '#/notifikasi'
    case 'history':
      return '#/history'
    case 'fleet':
      return '#/daftar-kendaraan'
    case 'years': {
      const key = options.nopol ? normalizeNopol(options.nopol) : ''
      return key ? `#/years/${encodeURIComponent(key)}` : '#/vehicles'
    }
    case 'qris':
      return '#/qris'
    case 'success':
      return '#/success'
    case 'document':
      return '#/document'
    case 'design-system':
      return '#/design-system'
    case 'erd':
      return '#/erd'
    case 'erd-data': {
      const params = new URLSearchParams()
      if (options.erdTable) params.set('table', options.erdTable)
      params.set('tab', options.erdTab ?? 'data')
      if (options.erdFromCanvas) params.set('from', 'canvas')
      return `#/erd/data?${params.toString()}`
    }
  }
}

function writeWindowHash(nextHash: string, replace = false): void {
  if (typeof window === 'undefined') return
  if (window.location.hash === nextHash) return
  if (replace) {
    window.history.replaceState(null, '', nextHash)
  } else {
    window.location.hash = nextHash
  }
}

function buildLocalTraceEntry(params: {
  type: TraceLogEntry['type']
  actor: string
  endpoint?: string
  message: string
  payload?: Record<string, unknown> | null
}): TraceLogEntry {
  const now = new Date()
  return {
    id: `ui-trace-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: now.toISOString(),
    displayTime: INDONESIAN_TIME_FORMATTER.format(now),
    type: params.type,
    actor: params.actor,
    endpoint: params.endpoint,
    message: params.message,
    payload: params.payload ?? null,
  }
}

export interface PkbSessionContextValue {
  // Identitas & Dataset Sesi
  citizenProfile: CitizenProfile
  vehicles: readonly VehicleSummary[]
  paidTransactions: readonly PaidTransactionRecord[]
  selectedVehicle: VehicleSummary | null
  taxYears: TaxYearsResponse | null
  billingDetail: BillingDetailResponse | null
  activeBilling: BillingCreateResponse | null
  settlement: PaymentSuccessWebhookPayload | null
  activeDocument: EskkpDocumentData | null
  notifications: readonly PkbNotification[]
  unreadNotificationCount: number
  isLoadingNotifications: boolean
  hasNotificationLoadError: boolean
  reloadNotifications: () => Promise<void>
  markNotificationsRead: (items: readonly PkbNotification[]) => void
  openNotificationDocument: (item: PkbNotification) => Promise<void>

  // State Machine & Status Loading
  machineState: TransactionMachineState
  transactionStatus: TransactionStatus
  isLoadingVehicles: boolean
  isLoadingPaidHistory: boolean
  isLoadingTaxYears: boolean
  isLoadingDetail: boolean
  isCreatingBilling: boolean
  isCheckingStatus: boolean
  isCancellingBilling: boolean
  isSimulatingPayment: boolean
  lastError: string | null

  // Timer QRIS (Timestamp-based untuk mencegah re-render root tiap detik)
  qrisExpiresAtMs: number | null

  // Hash Routing & Dev Preservation
  activeRoute: AppRoute
  hashState: ParsedAppHash
  lastCitizenRoute: CitizenRoute
  yearsReturnRoute: CitizenRoute
  documentReturnRoute: CitizenRoute
  navigateToRoute: (route: AppRoute, options?: NavigateRouteOptions) => void
  returnToCitizenFlow: () => void
  syncErdDataRoute: (tableName: string, tab: ErdViewerTab) => void

  // Aksi Transaksi Warga
  refreshVehicles: () => Promise<void>
  loadAllPaidHistory: () => Promise<PaidTransactionRecord[]>
  openTransactionHistory: () => Promise<void>
  openAllVehicles: () => void
  selectVehicle: (nopol: string, options?: { fromRoute?: CitizenRoute }) => Promise<TaxYearsResponse | null>
  proceedToBillingDetail: (nopol?: string) => Promise<BillingDetailResponse | null>
  createBillingAndQris: () => Promise<BillingCreateResponse | null>
  checkPaymentStatus: () => Promise<BillingStatusCheckResponse | null>
  cancelActiveBilling: () => Promise<BillingCancelResponse | null>
  triggerBillingExpired: () => void
  acknowledgeExpired: () => void
  simulatePaymentSuccess: () => Promise<PaymentSuccessWebhookPayload | null>
  openEskkpDocument: (archiveSelection?: {
    nopol: string
    history: PaidHistoryItem
    fromRoute?: CitizenRoute
  }) => void
  goBackToYears: () => void
  returnHome: () => void

  // Dev Inspector, Trace Log & Simulasi
  isInspectorOpen: boolean
  setInspectorOpen: (open: boolean) => void
  toggleInspector: () => void
  isHomepageEmptySimulated: boolean
  setHomepageEmptySimulated: (empty: boolean) => void
  traceLogs: readonly TraceLogEntry[]
  appendTraceLog: (params: {
    type: TraceLogEntry['type']
    actor: string
    endpoint?: string
    message: string
    payload?: Record<string, unknown> | null
  }) => void
  clearTraceLogs: () => void
  activeFlowStep: IntegrationStepNumber
  inspectedFlowStep: IntegrationStepNumber | null
  setInspectedFlowStep: (step: IntegrationStepNumber | null) => void
  stepNarratives: Readonly<IntegrationStepNarratives>
  accelerateExpiryTo: (seconds?: number) => void
  resetSession: () => Promise<void>
}

const PkbSessionContext = createContext<PkbSessionContextValue | null>(null)

export interface PkbSessionProviderProps {
  children: ReactNode
  /** Injeksi adapter opsional (default: `MockTaxServiceAdapter`; produksi: `BffRestTaxAdapter`). */
  service?: ITaxIntegrationService
}

export function PkbSessionProvider({ children, service: injectedService }: PkbSessionProviderProps) {
  const [service] = useState<ITaxIntegrationService>(
    () => injectedService ?? createMockTaxServiceAdapter(),
  )

  const [machineState, dispatch] = useReducer(transitionTransaction, INITIAL_TRANSACTION_STATE)
  const [vehicles, setVehicles] = useState<VehicleSummary[]>([])
  const [paidTransactions, setPaidTransactions] = useState<PaidTransactionRecord[]>([])
  const [taxYearsByNopol, setTaxYearsByNopol] = useState<Record<string, TaxYearsResponse>>({})
  const [activeDocument, setActiveDocument] = useState<EskkpDocumentData | null>(null)
  const [qrisExpiresAtMs, setQrisExpiresAtMs] = useState<number | null>(null)
  const [yearsReturnRoute, setYearsReturnRoute] = useState<CitizenRoute>('vehicles')
  const [documentReturnRoute, setDocumentReturnRoute] = useState<CitizenRoute>('years')

  const [isLoadingVehicles, setIsLoadingVehicles] = useState(true)
  const [isLoadingPaidHistory, setIsLoadingPaidHistory] = useState(false)
  const [isLoadingTaxYears, setIsLoadingTaxYears] = useState(false)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)
  const [isCreatingBilling, setIsCreatingBilling] = useState(false)
  const [isCheckingStatus, setIsCheckingStatus] = useState(false)
  const [isCancellingBilling, setIsCancellingBilling] = useState(false)
  const [isSimulatingPayment, setIsSimulatingPayment] = useState(false)
  const [lastError, setLastError] = useState<string | null>(null)
  const [hasVehicleLoadError, setHasVehicleLoadError] = useState(false)

  // AD-5: DevInspectorSheet WAJIB tertutup secara default saat aplikasi dimuat
  const [isInspectorOpen, setInspectorOpen] = useState(false)
  const [isHomepageEmptySimulated, setIsHomepageEmptySimulatedState] = useState(false)
  const [inspectedFlowStep, setInspectedFlowStep] = useState<IntegrationStepNumber | null>(null)
  const [traceLogs, setTraceLogs] = useState<TraceLogEntry[]>(() =>
    isObservableTaxService(service) ? [...service.getTraceBuffer()] : [],
  )

  // Hash Routing State (Sinkronisasi URL hash SPA tanpa menghapus progres warga saat ke #/erd / #/design-system)
  const [hashState, setHashState] = useState<ParsedAppHash>(() =>
    typeof window !== 'undefined' ? parseAppHash(window.location.hash) : parseAppHash('#/vehicles'),
  )
  const {
    notifications, unreadNotificationCount, isLoadingNotificationDemo, hasNotificationDemoError,
    loadDemo, recordBillingNotification, markNotificationsRead, resetNotifications,
  } = usePkbNotifications(service, vehicles, hashState.route === 'notifications', isHomepageEmptySimulated)
  const [lastCitizenRoute, setLastCitizenRoute] = useState<CitizenRoute>(() => {
    const initial =
      typeof window !== 'undefined' ? parseAppHash(window.location.hash) : parseAppHash('#/vehicles')
    return isDevRoute(initial.route) ? 'vehicles' : (initial.route as CitizenRoute)
  })
  const lastCitizenHashRef = useRef<string>(
    typeof window !== 'undefined' && !isDevRoute(parseAppHash(window.location.hash).route)
      ? window.location.hash || '#/vehicles'
      : '#/vehicles',
  )

  // In-flight lock refs untuk anti double-submit (rerender-use-ref-transient-values)
  const isSelectingVehicleRef = useRef(false)
  const isLoadingPaidHistoryRef = useRef(false)
  const isLoadingDetailRef = useRef(false)
  const isCreatingBillingRef = useRef(false)
  const isCheckingStatusRef = useRef(false)
  const isCancellingBillingRef = useRef(false)
  const isSimulatingPaymentRef = useRef(false)
  const hasInitializedRef = useRef(false)
  const sessionVersion = useRef(0)

  // Simpan snapshot state terkini untuk akses aman di callback tanpa menumpuk dependency
  const machineStateRef = useRef(machineState)
  machineStateRef.current = machineState
  const vehiclesRef = useRef(vehicles)
  vehiclesRef.current = vehicles
  const isHomepageEmptySimulatedRef = useRef(isHomepageEmptySimulated)
  isHomepageEmptySimulatedRef.current = isHomepageEmptySimulated

  const appendTraceLog = useCallback(
    (params: {
      type: TraceLogEntry['type']
      actor: string
      endpoint?: string
      message: string
      payload?: Record<string, unknown> | null
    }) => {
      const entry = buildLocalTraceEntry(params)
      setTraceLogs((prev) => [...prev, entry].slice(-150))
    },
    [],
  )

  const clearTraceLogs = useCallback(() => {
    if (isObservableTaxService(service)) {
      service.clearTraceBuffer()
    }
    setTraceLogs([])
  }, [service])

  // Berlangganan trace emitter dari service adapter
  useEffect(() => {
    if (!isObservableTaxService(service)) return
    const unsubscribe = service.onTrace((entry) => {
      setTraceLogs((prev) => [...prev, entry].slice(-150))
    })
    return unsubscribe
  }, [service])

  // Sinkronisasi event browser hashchange (Back/Forward/Direct URL)
  // Saat masuk ke rute dev (#/erd, #/erd/data, #/design-system), state transaksi warga
  // sengaja TIDAK diubah agar progres transaksi di latar belakang tetap utuh.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const handleHashChange = () => {
      const parsed = parseAppHash(window.location.hash)
      setHashState(parsed)
      if (!isDevRoute(parsed.route)) {
        setLastCitizenRoute(parsed.route as CitizenRoute)
        lastCitizenHashRef.current = window.location.hash || '#/vehicles'

        const currentStatus = machineStateRef.current.status
        if (parsed.route === 'years' && currentStatus === 'DETAIL_CONFIRMED') {
          dispatch({ type: 'BACK_TO_YEARS' })
        } else if (
          parsed.route === 'vehicles' &&
          (currentStatus === 'TAHUN_LOADED' ||
            currentStatus === 'DETAIL_CONFIRMED' ||
            currentStatus === 'SETTLED')
        ) {
          dispatch({ type: 'RETURN_HOME' })
        }
      }
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const navigateToRoute = useCallback((route: AppRoute, options: NavigateRouteOptions = {}) => {
    const nextHash = buildAppHash(route, options)
    const parsed = parseAppHash(nextHash)
    setHashState(parsed)
    if (!isDevRoute(route)) {
      setLastCitizenRoute(route as CitizenRoute)
      lastCitizenHashRef.current = nextHash
    }
    writeWindowHash(nextHash, options.replace ?? false)
  }, [])

  const returnToCitizenFlow = useCallback(() => {
    const targetHash = lastCitizenHashRef.current || '#/vehicles'
    const parsed = parseAppHash(targetHash)
    setHashState(parsed)
    writeWindowHash(targetHash, false)
  }, [])

  const syncErdDataRoute = useCallback((tableName: string, tab: ErdViewerTab) => {
    const nextHash = buildAppHash('erd-data', { erdTable: tableName, erdTab: tab })
    setHashState({
      route: 'erd-data',
      nopolParam: null,
      erdTable: tableName,
      erdTab: tab,
      erdFromCanvas: false,
    })
    writeWindowHash(nextHash, true)
  }, [])

  const refreshVehicles = useCallback(async () => {
    const version = sessionVersion.current
    setIsLoadingVehicles(true)
    setHasVehicleLoadError(false)
    setLastError(null)
    try {
      const res = await service.getVehicles()
      if (sessionVersion.current === version) setVehicles(res.data_kendaraan)
    } catch (error) {
      if (sessionVersion.current !== version) return
      setHasVehicleLoadError(true)
      setLastError(error instanceof Error ? error.message : 'Gagal memuat daftar kendaraan.')
    } finally {
      if (sessionVersion.current === version) setIsLoadingVehicles(false)
    }
  }, [service])

  const reloadNotifications = useCallback(async () => {
    await Promise.all([refreshVehicles(), loadDemo()])
  }, [loadDemo, refreshVehicles])

  const loadAllPaidHistory = useCallback(async (): Promise<PaidTransactionRecord[]> => {
    if (isLoadingPaidHistoryRef.current) return []
    isLoadingPaidHistoryRef.current = true
    setIsLoadingPaidHistory(true)
    setLastError(null)
    try {
      const res = await service.getAllPaidHistory()
      setPaidTransactions(res.records)
      return res.records
    } catch (error) {
      setLastError(
        error instanceof Error ? error.message : 'Gagal memuat riwayat transaksi lunas.',
      )
      return []
    } finally {
      isLoadingPaidHistoryRef.current = false
      setIsLoadingPaidHistory(false)
    }
  }, [service])

  const openTransactionHistory = useCallback(async () => {
    setInspectedFlowStep(null)
    navigateToRoute('history')
    await loadAllPaidHistory()
  }, [loadAllPaidHistory, navigateToRoute])

  const openAllVehicles = useCallback(() => {
    setInspectedFlowStep(null)
    navigateToRoute('fleet')
  }, [navigateToRoute])

  // Cold-load inquiry kendaraan awal sekali per sesi
  useEffect(() => {
    if (hasInitializedRef.current) return
    hasInitializedRef.current = true
    void refreshVehicles()
    if (hashState.route === 'history') {
      void loadAllPaidHistory()
    }
  }, [hashState.route, loadAllPaidHistory, refreshVehicles])

  // Hidrasi riwayat bila user menavigasi langsung ke #/history lewat hash URL
  useEffect(() => {
    if (hashState.route === 'history' && paidTransactions.length === 0 && !isLoadingPaidHistory) {
      void loadAllPaidHistory()
    }
  }, [hashState.route, isLoadingPaidHistory, loadAllPaidHistory, paidTransactions.length])

  // Hidrasi aman bila pengguna membuka deep-link hash (#/years/:nopol) saat cold load
  const hasHydratedDeepLinkRef = useRef(false)
  useEffect(() => {
    if (hasHydratedDeepLinkRef.current || isLoadingVehicles || vehicles.length === 0) return
    hasHydratedDeepLinkRef.current = true

    if (
      hashState.route === 'years' &&
      hashState.nopolParam &&
      machineStateRef.current.status === 'IDLE'
    ) {
      const targetKey = normalizeNopol(hashState.nopolParam)
      const matched = vehicles.find((v) => normalizeNopol(v.nopol) === targetKey)
      if (!matched) return

      void (async () => {
        setIsLoadingTaxYears(true)
        try {
          const yearsRes = await service.getTaxYears(matched.nopol)
          setTaxYearsByNopol((prev) => ({ ...prev, [normalizeNopol(yearsRes.nopol)]: yearsRes }))
          dispatch({
            type: 'SELECT_VEHICLE',
            nopol: yearsRes.nopol,
            unpaidYears: yearsRes.unpaid_years,
          })
        } finally {
          setIsLoadingTaxYears(false)
        }
      })()
    }
  }, [hashState.nopolParam, hashState.route, isLoadingVehicles, service, vehicles])

  const selectVehicle = useCallback(
    async (
      nopol: string,
      options?: { fromRoute?: CitizenRoute },
    ): Promise<TaxYearsResponse | null> => {
      if (isSelectingVehicleRef.current) return null
      const fromNotifications = options?.fromRoute === 'notifications'
      const version = sessionVersion.current
      isSelectingVehicleRef.current = true
      setIsLoadingTaxYears(true)
      setLastError(null)
      setInspectedFlowStep(null)
      setYearsReturnRoute(options?.fromRoute ?? 'vehicles')
      try {
        const res = await service.getTaxYears(nopol)
        if (sessionVersion.current !== version) return null
        if (fromNotifications && window.location.hash !== '#/notifikasi') return null
        const status = machineStateRef.current.status
        if (fromNotifications &&
          (status === 'INITIATED' || status === 'BILLING_LOCKED' ||
            status === 'QRIS_GENERATED' || status === 'PAID')
        ) return null
        if (fromNotifications && (status === 'EXPIRED' || status === 'DETAIL_CONFIRMED')) {
          dispatch({ type: 'RETURN_HOME' })
        }
        const key = normalizeNopol(res.nopol)
        setTaxYearsByNopol((prev) => ({ ...prev, [key]: res }))
        dispatch({
          type: 'SELECT_VEHICLE',
          nopol: res.nopol,
          unpaidYears: res.unpaid_years,
        })
        navigateToRoute('years', { nopol: res.nopol })
        return res
      } catch (error) {
        if (sessionVersion.current !== version) return null
        setLastError(error instanceof Error ? error.message : 'Gagal memuat riwayat tahun pajak.')
        return null
      } finally {
        if (sessionVersion.current === version) {
          isSelectingVehicleRef.current = false
          setIsLoadingTaxYears(false)
        }
      }
    },
    [navigateToRoute, service],
  )

  const proceedToBillingDetail = useCallback(
    async (nopol?: string): Promise<BillingDetailResponse | null> => {
      if (isLoadingDetailRef.current) return null
      const targetNopol = nopol ?? machineStateRef.current.selectedNopol
      if (!targetNopol) return null

      isLoadingDetailRef.current = true
      setIsLoadingDetail(true)
      setLastError(null)
      setInspectedFlowStep(null)
      try {
        const detail = await service.getBillingDetail(targetNopol)
        dispatch({ type: 'SELECT_ACCUMULATION', detail })
        if (
          hashState.route !== 'years' ||
          normalizeNopol(hashState.nopolParam ?? '') !== normalizeNopol(detail.nopol)
        ) {
          navigateToRoute('years', { nopol: detail.nopol })
        }
        return detail
      } catch (error) {
        setLastError(error instanceof Error ? error.message : 'Gagal memuat rincian tagihan resmi.')
        return null
      } finally {
        isLoadingDetailRef.current = false
        setIsLoadingDetail(false)
      }
    },
    [hashState.nopolParam, hashState.route, navigateToRoute, service],
  )

  const createBillingAndQris = useCallback(async (): Promise<BillingCreateResponse | null> => {
    const current = machineStateRef.current
    if (isCreatingBillingRef.current) return null
    if (current.status !== 'DETAIL_CONFIRMED' || !current.billingDetail) return null

    isCreatingBillingRef.current = true
    setIsCreatingBilling(true)
    setLastError(null)
    setInspectedFlowStep(null)

    const detail = current.billingDetail
    const trxKominfoId = `trx-jss-${Date.now()}`
    const version = sessionVersion.current

    dispatch({ type: 'CLICK_PAY_QRIS' })

    try {
      const billing = await service.createBillingAndQris({
        trx_kominfo_id: trxKominfoId,
        nopol: detail.nopol,
        periode: detail.periode,
        total_nominal: detail.total_akumulasi,
      })
      if (sessionVersion.current !== version) return null

      dispatch({ type: 'SAMSAT_LOCK_OK', billing })
      dispatch({ type: 'BPD_QRIS_OK', billing })
      recordBillingNotification(billing, 'PENDING')

      const parsedExpiry = Date.parse(billing.expired_at)
      const expiresAtMs = Number.isFinite(parsedExpiry)
        ? parsedExpiry
        : Date.now() + MOCK_MERCHANT_BPD.qris_ttl_seconds * 1000
      setQrisExpiresAtMs(expiresAtMs)

      if (lastCitizenHashRef.current.startsWith('#/years/')) navigateToRoute('qris')
      return billing
    } catch (error) {
      if (sessionVersion.current !== version) return null
      dispatch({ type: 'BILLING_CREATE_FAILED' })
      setLastError(error instanceof Error ? error.message : 'Gagal menerbitkan Dynamic QRIS.')
      return null
    } finally {
      if (sessionVersion.current === version) {
        isCreatingBillingRef.current = false
        setIsCreatingBilling(false)
      }
    }
  }, [navigateToRoute, recordBillingNotification, service])

  const triggerBillingExpired = useCallback((checkedAt?: string) => {
    const current = machineStateRef.current
    if (current.status !== 'QRIS_GENERATED' && current.status !== 'BILLING_LOCKED') return

    setQrisExpiresAtMs(null)
    if (current.activeBilling) {
      const billing = current.activeBilling
      if (isObservableTaxService(service)) {
        service.markBillingExpired(billing.billing_samsat_id, billing.nopol)
      }
      recordBillingNotification(billing, 'EXPIRED', { occurredAt: checkedAt })
    }
    dispatch({ type: 'TIMER_TIMEOUT' })
  }, [recordBillingNotification, service])

  const checkPaymentStatus = useCallback(async (): Promise<BillingStatusCheckResponse | null> => {
    if (isCheckingStatusRef.current) return null
    const activeBilling = machineStateRef.current.activeBilling
    if (!activeBilling) return null
    const version = sessionVersion.current

    isCheckingStatusRef.current = true
    setIsCheckingStatus(true)
    setLastError(null)
    try {
      const response = await service.checkBillingStatus(activeBilling.billing_samsat_id)
      if (sessionVersion.current !== version) return null
      const details = { occurredAt: response.checked_at, ntpn: response.ntpn }
      if (response.status === 'EXPIRED') {
        if (machineStateRef.current.activeBilling?.billing_samsat_id === activeBilling.billing_samsat_id &&
          !isCancellingBillingRef.current
        ) triggerBillingExpired(response.checked_at)
      } else {
        recordBillingNotification(activeBilling, response.status, details)
      }
      return response
    } catch (error) {
      if (sessionVersion.current !== version) return null
      setLastError(error instanceof Error ? error.message : 'Gagal memeriksa status pembayaran.')
      return null
    } finally {
      if (sessionVersion.current === version) {
        isCheckingStatusRef.current = false
        setIsCheckingStatus(false)
      }
    }
  }, [recordBillingNotification, service, triggerBillingExpired])

  const cancelActiveBilling = useCallback(async (): Promise<BillingCancelResponse | null> => {
    if (isCancellingBillingRef.current || isSimulatingPaymentRef.current) return null
    const current = machineStateRef.current
    const activeBilling = current.activeBilling
    if (!activeBilling) return null
    if (current.status !== 'QRIS_GENERATED' && current.status !== 'BILLING_LOCKED') return null
    const version = sessionVersion.current

    isCancellingBillingRef.current = true
    setIsCancellingBilling(true)
    setLastError(null)
    setInspectedFlowStep(null)
    try {
      const response = await service.cancelBilling(activeBilling.billing_samsat_id)
      if (sessionVersion.current !== version) return null
      setQrisExpiresAtMs(null)
      if (machineStateRef.current.status === 'EXPIRED') {
        dispatch({ type: 'ACK_EXPIRED' })
      } else {
        recordBillingNotification(activeBilling, response.status)
        dispatch({ type: 'CONFIRM_CANCEL' })
        dispatch({ type: 'ACK_CANCEL' })
      }
      dispatch({ type: 'BACK_TO_YEARS' })
      if (lastCitizenHashRef.current === '#/qris') {
        navigateToRoute('years', { nopol: activeBilling.nopol })
      }
      return response
    } catch (error) {
      if (sessionVersion.current !== version) return null
      setLastError(error instanceof Error ? error.message : 'Gagal membatalkan kode billing.')
      return null
    } finally {
      if (sessionVersion.current === version) {
        isCancellingBillingRef.current = false
        setIsCancellingBilling(false)
      }
    }
  }, [navigateToRoute, recordBillingNotification, service])

  const acknowledgeExpired = useCallback(() => {
    const current = machineStateRef.current
    if (current.status !== 'EXPIRED') return
    const targetNopol = current.billingDetail?.nopol ?? current.selectedNopol
    dispatch({ type: 'ACK_EXPIRED' })
    dispatch({ type: 'BACK_TO_YEARS' })
    navigateToRoute('years', { nopol: targetNopol })
  }, [navigateToRoute])

  // Penjadwal tunggal otomatis ketika TTL QRIS habis (00:00) — tanpa interval 1 detik di provider
  useEffect(() => {
    if (
      qrisExpiresAtMs === null ||
      (machineState.status !== 'QRIS_GENERATED' && machineState.status !== 'BILLING_LOCKED')
    ) {
      return
    }
    const remainingMs = Math.max(0, qrisExpiresAtMs - Date.now())
    const timeoutId = globalThis.setTimeout(() => {
      triggerBillingExpired()
    }, remainingMs)
    return () => globalThis.clearTimeout(timeoutId)
  }, [machineState.status, qrisExpiresAtMs, triggerBillingExpired])

  const simulatePaymentSuccess =
    useCallback(async (): Promise<PaymentSuccessWebhookPayload | null> => {
      const current = machineStateRef.current
      if (isSimulatingPaymentRef.current || isCancellingBillingRef.current) return null
      if (current.status !== 'QRIS_GENERATED' || !current.activeBilling) return null

      isSimulatingPaymentRef.current = true
      setIsSimulatingPayment(true)
      setLastError(null)
      setInspectedFlowStep(null)

      const billing = current.activeBilling
      const detail = current.billingDetail
      const version = sessionVersion.current
      let paymentReceived = false

      const acceptPayment = (paidAt: string) => {
        if (sessionVersion.current !== version || paymentReceived) return
        paymentReceived = true
        setQrisExpiresAtMs(null)
        dispatch({ type: 'SIMULATE_BANK_PAYMENT' })
        recordBillingNotification(billing, 'PAID', { occurredAt: paidAt })
      }

      try {
        const payload = await service.simulatePaymentSettlement(billing, acceptPayment)
        if (sessionVersion.current !== version) return null
        acceptPayment(new Date().toISOString())
        recordBillingNotification(billing, payload.status, { ntpn: payload.ntpn })

        // Sinkronisasi dinamis status kendaraan LUNAS & arsip riwayat baru dalam sesi
        const [vehiclesResult, taxYearsResult, historyResult] = await Promise.allSettled([
          service.getVehicles(),
          service.getTaxYears(billing.nopol),
          service.getAllPaidHistory(),
        ])
        if (sessionVersion.current !== version) return null
        const nopolKey = normalizeNopol(billing.nopol)
        if (vehiclesResult.status === 'fulfilled') {
          setVehicles(vehiclesResult.value.data_kendaraan)
          setHasVehicleLoadError(false)
        } else {
          setHasVehicleLoadError(true)
        }
        if (taxYearsResult.status === 'fulfilled') {
          setTaxYearsByNopol((prev) => ({ ...prev, [nopolKey]: taxYearsResult.value }))
        }
        if (historyResult.status === 'fulfilled') setPaidTransactions(historyResult.value.records)
        const matchedVehicle = vehiclesRef.current.find((v) => normalizeNopol(v.nopol) === nopolKey)

        const docData: EskkpDocumentData = {
          source: 'settled',
          nopol: payload.nopol,
          merk: matchedVehicle?.merk ?? '',
          tipe: matchedVehicle?.tipe ?? '',
          nama_pemilik: MOCK_CITIZEN_PROFILE.nama_pemilik,
          nik_masked: MOCK_CITIZEN_PROFILE.nik_masked,
          periode: payload.periode,
          is_accumulated: detail?.is_accumulated ?? payload.periode.includes('-'),
          masa_pajak_baru: payload.masa_pajak_baru,
          tgl_bayar: INDONESIAN_DATE_FORMATTER.format(new Date()),
          ntpn: payload.ntpn,
          billing_samsat_id: payload.billing_samsat_id,
          pkb_pokok: detail?.pkb_pokok ?? 0,
          pkb_denda: detail?.denda_pkb ?? 0,
          swdkllj_pokok: detail?.swdkllj_pokok ?? 0,
          swdkllj_denda: detail?.denda_swdkllj ?? 0,
          pnbp_pokok: detail?.pnbp ?? 0,
          pnbp_denda: 0,
          total_bayar: payload.total_bayar,
          skkp_download_url: payload.skkp_download_url,
        }
        dispatch({ type: 'SAMSAT_SETTLE_OK', payload })
        if (lastCitizenHashRef.current === '#/qris') {
          setActiveDocument(docData)
          navigateToRoute('success')
        }
        return payload
      } catch (error) {
        if (sessionVersion.current !== version) return null
        if (paymentReceived) recordBillingNotification(billing, 'PAID_PENDING_SETTLE')
        setLastError(
          error instanceof Error ? error.message : 'Gagal menyelesaikan simulasi settlement.',
        )
        return null
      } finally {
        if (sessionVersion.current === version) {
          isSimulatingPaymentRef.current = false
          setIsSimulatingPayment(false)
        }
      }
    }, [navigateToRoute, recordBillingNotification, service])

  const openEskkpDocument = useCallback(
    (archiveSelection?: {
      nopol: string
      history: PaidHistoryItem
      fromRoute?: CitizenRoute
    }) => {
      setInspectedFlowStep(6)

      if (archiveSelection) {
        const { nopol, history, fromRoute } = archiveSelection
        const nopolKey = normalizeNopol(nopol)
        const vehicle = vehiclesRef.current.find((v) => normalizeNopol(v.nopol) === nopolKey)
        const periodeLabel = history.periode ?? String(history.tahun)
        setDocumentReturnRoute(fromRoute ?? 'years')

        setActiveDocument({
          source: 'archive',
          nopol,
          merk: vehicle?.merk ?? '',
          tipe: vehicle?.tipe ?? '',
          nama_pemilik: MOCK_CITIZEN_PROFILE.nama_pemilik,
          nik_masked: MOCK_CITIZEN_PROFILE.nik_masked,
          periode: periodeLabel,
          is_accumulated: periodeLabel.includes('-'),
          masa_pajak_baru: history.masa_pajak_baru,
          tgl_bayar: history.tgl_bayar,
          ntpn: history.ntpn,
          pkb_pokok: history.pokok_pkb,
          pkb_denda: history.denda_pkb,
          swdkllj_pokok: history.pokok_swdkllj,
          swdkllj_denda: history.denda_swdkllj,
          pnbp_pokok: history.pnbp ?? 0,
          pnbp_denda: 0,
          total_bayar: history.nominal,
          skkp_download_url: `https://samsat.jogjaprov.go.id/eskkp/download/${history.ntpn}`,
        })

        appendTraceLog({
          type: 'SUCCESS',
          actor: 'Kominfo (JSS)',
          message: `Warga membuka arsip sah e-SKKP periode ${periodeLabel} untuk nopol ${nopol}. Ref: ${history.ntpn}`,
        })

        navigateToRoute('document')
        return
      }

      setDocumentReturnRoute('success')
      const current = machineStateRef.current
      if (current.settlement) {
        appendTraceLog({
          type: 'SUCCESS',
          actor: 'Kominfo (JSS)',
          message: `Warga membuka dokumen digital sah e-SKKP di dalam JSS. Ref: ${current.settlement.ntpn}`,
        })
      }
      navigateToRoute('document')
    },
    [appendTraceLog, navigateToRoute],
  )

  const goBackToYears = useCallback(() => {
    const current = machineStateRef.current
    const nopol = current.selectedNopol
    if (!nopol) {
      navigateToRoute('vehicles')
      return
    }
    if (current.status === 'DETAIL_CONFIRMED') {
      dispatch({ type: 'BACK_TO_YEARS' })
    }
    setLastError(null)
    setInspectedFlowStep(null)
    if (
      hashState.route !== 'years' ||
      normalizeNopol(hashState.nopolParam ?? '') !== normalizeNopol(nopol)
    ) {
      navigateToRoute('years', { nopol })
    }
  }, [hashState.nopolParam, hashState.route, navigateToRoute])

  const openNotificationDocument = useCallback(async (item: PkbNotification) => {
    const version = sessionVersion.current
    const years = await service.getTaxYears(item.nopol)
    if (sessionVersion.current !== version || window.location.hash !== '#/notifikasi') return
    const history = years.paid_history.find((entry) => entry.ntpn === item.ntpn)
    if (!history) throw new Error('Dokumen e-SKKP untuk pembayaran ini belum tersedia.')
    markNotificationsRead([item])
    openEskkpDocument({ nopol: years.nopol, history, fromRoute: 'notifications' })
  }, [markNotificationsRead, openEskkpDocument, service])

  const returnHome = useCallback(() => {
    setQrisExpiresAtMs(null)
    setInspectedFlowStep(null)
    dispatch({ type: 'RETURN_HOME' })
    navigateToRoute('vehicles')
  }, [navigateToRoute])

  const accelerateExpiryTo = useCallback(
    (seconds = 3) => {
      const current = machineStateRef.current
      if (current.status !== 'QRIS_GENERATED' && current.status !== 'BILLING_LOCKED') return
      const safeSeconds = Math.max(1, Math.floor(seconds))
      setQrisExpiresAtMs(Date.now() + safeSeconds * 1000)
      appendTraceLog({
        type: 'WARN',
        actor: 'Dev Inspector Simulator',
        message: `Timer QRIS dipercepat menjadi ${safeSeconds} detik menuju transisi EXPIRED.`,
      })
    },
    [appendTraceLog],
  )

  const setHomepageEmptySimulated = useCallback(
    (empty: boolean) => {
      if (isHomepageEmptySimulatedRef.current === empty) return
      isHomepageEmptySimulatedRef.current = empty
      setIsHomepageEmptySimulatedState(empty)
      appendTraceLog({
        type: 'INQUIRY',
        actor: 'Dev Inspector (Mode Prototype)',
        message: empty
          ? 'Preview beranda (#/vehicles) diubah ke Empty State (0 Tagihan) tanpa menghapus dataset.'
          : 'Preview beranda (#/vehicles) dikembalikan ke mode Ada Data.',
        payload: {
          route: '#/vehicles',
          isHomepageEmptySimulated: empty,
        },
      })
    },
    [appendTraceLog],
  )

  const resetSession = useCallback(async () => {
    sessionVersion.current += 1
    resetNotifications()
    setQrisExpiresAtMs(null)
    setActiveDocument(null)
    setTaxYearsByNopol({})
    setPaidTransactions([])
    setYearsReturnRoute('vehicles')
    setDocumentReturnRoute('years')
    setInspectedFlowStep(null)
    isHomepageEmptySimulatedRef.current = false
    setIsHomepageEmptySimulatedState(false)
    setLastError(null)
    isSelectingVehicleRef.current = false
    isCheckingStatusRef.current = false
    isCancellingBillingRef.current = false
    isCreatingBillingRef.current = false
    isSimulatingPaymentRef.current = false
    setIsLoadingTaxYears(false)
    setIsCheckingStatus(false)
    setIsCancellingBilling(false)
    setIsCreatingBilling(false)
    setIsSimulatingPayment(false)

    dispatch({ type: 'RESET_SESSION' })

    if (isObservableTaxService(service)) {
      service.resetMockState()
      setTraceLogs([...service.getTraceBuffer()])
    } else {
      setTraceLogs([])
    }

    await refreshVehicles()
    navigateToRoute('vehicles')
  }, [navigateToRoute, refreshVehicles, resetNotifications, service])

  const toggleInspector = useCallback(() => {
    setInspectorOpen((prev) => !prev)
  }, [])

  // Derived data berdasarkan nopol terpilih
  const selectedVehicle = useMemo(() => {
    if (!machineState.selectedNopol) return null
    const targetKey = normalizeNopol(machineState.selectedNopol)
    return vehicles.find((v) => normalizeNopol(v.nopol) === targetKey) ?? null
  }, [machineState.selectedNopol, vehicles])

  const taxYears = useMemo(() => {
    if (!machineState.selectedNopol) return null
    return taxYearsByNopol[normalizeNopol(machineState.selectedNopol)] ?? null
  }, [machineState.selectedNopol, taxYearsByNopol])

  const contextValue = useMemo<PkbSessionContextValue>(
    () => ({
      citizenProfile: MOCK_CITIZEN_PROFILE,
      vehicles,
      paidTransactions,
      selectedVehicle,
      taxYears,
      billingDetail: machineState.billingDetail,
      activeBilling: machineState.activeBilling,
      settlement: machineState.settlement,
      activeDocument,
      notifications,
      unreadNotificationCount,
      isLoadingNotifications: isLoadingVehicles || isLoadingNotificationDemo,
      hasNotificationLoadError: hasVehicleLoadError || hasNotificationDemoError,
      reloadNotifications,
      markNotificationsRead,
      openNotificationDocument,
      machineState,
      transactionStatus: machineState.status,
      isLoadingVehicles,
      isLoadingPaidHistory,
      isLoadingTaxYears,
      isLoadingDetail,
      isCreatingBilling,
      isCheckingStatus,
      isCancellingBilling,
      isSimulatingPayment,
      lastError,
      qrisExpiresAtMs,
      activeRoute: hashState.route,
      hashState,
      lastCitizenRoute,
      yearsReturnRoute,
      documentReturnRoute,
      navigateToRoute,
      returnToCitizenFlow,
      syncErdDataRoute,
      refreshVehicles,
      loadAllPaidHistory,
      openTransactionHistory,
      openAllVehicles,
      selectVehicle,
      proceedToBillingDetail,
      createBillingAndQris,
      checkPaymentStatus,
      cancelActiveBilling,
      triggerBillingExpired,
      acknowledgeExpired,
      simulatePaymentSuccess,
      openEskkpDocument,
      goBackToYears,
      returnHome,
      isInspectorOpen,
      setInspectorOpen,
      toggleInspector,
      isHomepageEmptySimulated,
      setHomepageEmptySimulated,
      traceLogs,
      appendTraceLog,
      clearTraceLogs,
      activeFlowStep: machineState.activeFlowStep,
      inspectedFlowStep,
      setInspectedFlowStep,
      stepNarratives: INTEGRATION_STEP_NARRATIVES,
      accelerateExpiryTo,
      resetSession,
    }),
    [
      vehicles,
      paidTransactions,
      selectedVehicle,
      taxYears,
      machineState,
      activeDocument,
      notifications,
      unreadNotificationCount,
      isLoadingNotificationDemo,
      hasNotificationDemoError,
      hasVehicleLoadError,
      reloadNotifications,
      markNotificationsRead,
      openNotificationDocument,
      isLoadingVehicles,
      isLoadingPaidHistory,
      isLoadingTaxYears,
      isLoadingDetail,
      isCreatingBilling,
      isCheckingStatus,
      isCancellingBilling,
      isSimulatingPayment,
      lastError,
      qrisExpiresAtMs,
      hashState,
      lastCitizenRoute,
      yearsReturnRoute,
      documentReturnRoute,
      navigateToRoute,
      returnToCitizenFlow,
      syncErdDataRoute,
      refreshVehicles,
      loadAllPaidHistory,
      openTransactionHistory,
      openAllVehicles,
      selectVehicle,
      proceedToBillingDetail,
      createBillingAndQris,
      checkPaymentStatus,
      cancelActiveBilling,
      triggerBillingExpired,
      acknowledgeExpired,
      simulatePaymentSuccess,
      openEskkpDocument,
      goBackToYears,
      returnHome,
      isInspectorOpen,
      toggleInspector,
      isHomepageEmptySimulated,
      setHomepageEmptySimulated,
      traceLogs,
      appendTraceLog,
      clearTraceLogs,
      inspectedFlowStep,
      accelerateExpiryTo,
      resetSession,
    ],
  )

  return <PkbSessionContext.Provider value={contextValue}>{children}</PkbSessionContext.Provider>
}

export function usePkbSession(): PkbSessionContextValue {
  const ctx = useContext(PkbSessionContext)
  if (!ctx) {
    throw new Error('usePkbSession() wajib dipanggil di dalam <PkbSessionProvider>.')
  }
  return ctx
}

/**
 * Hook leaf terisolasi untuk countdown QRIS agar tick 1 detik HANYA me-render
 * komponen timer kecil dan tidak memicu re-render seluruh pohon `PkbSessionProvider`.
 */
export function useQrisCountdown(expiresAtMs: number | null): number {
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    expiresAtMs === null ? 0 : Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000)),
  )

  useEffect(() => {
    if (expiresAtMs === null) {
      setSecondsLeft(0)
      return
    }

    const update = () => {
      const remaining = Math.max(0, Math.ceil((expiresAtMs - Date.now()) / 1000))
      setSecondsLeft(remaining)
    }

    update()
    const intervalId = globalThis.setInterval(update, 1000)
    return () => globalThis.clearInterval(intervalId)
  }, [expiresAtMs])

  return secondsLeft
}
