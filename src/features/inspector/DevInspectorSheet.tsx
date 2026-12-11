import { useCallback, useMemo, useState } from 'react'
import {
  Activity,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  Home,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Terminal,
  Timer,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  BadgeVar1,
  BadgeVar2,
  BadgeVar3,
  BadgeVar4,
  BtnVar1,
  BtnVar2,
  BtnVar3,
} from '@/components/ds'
import { Badge } from '@/components/reui/badge'
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
  StepperTrigger,
} from '@/components/reui/stepper'
import {
  Timeline,
  TimelineContent,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from '@/components/reui/timeline'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { qrisToastOptions } from '@/features/pkb/qrisFeedback'
import { cn, formatCountdown, formatRupiah, isMaskedNik } from '@/lib/utils'
import { usePkbSession, useQrisCountdown } from '@/state/usePkbSession'
import type {
  IntegrationStepNarrative,
  IntegrationStepNumber,
  TraceLogEntry,
  TraceLogLevel,
  TransactionStatus,
} from '@/types/pkb'

const INTEGRATION_STEP_NUMBERS: readonly IntegrationStepNumber[] = [
  1, 2, 3, 4, 5, 6,
]

const FSM_STATUS_SEQUENCE: readonly TransactionStatus[] = [
  'IDLE',
  'TAHUN_LOADED',
  'DETAIL_CONFIRMED',
  'INITIATED',
  'BILLING_LOCKED',
  'QRIS_GENERATED',
  'PAID',
  'SETTLED',
  'EXPIRED',
  'CANCELLED',
]

const TRACE_LEVEL_STYLES: Readonly<Record<TraceLogLevel, string>> = {
  INQUIRY: 'border-sky-400/30 bg-sky-400/10 text-sky-300',
  LOCK: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  BANK: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300',
  SUCCESS: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  WARN: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  ERROR: 'border-rose-400/30 bg-rose-400/10 text-rose-300',
}

/**
 * Defense-in-depth UU PDP No. 27/2022: memastikan properti NIK apa pun dalam payload trace
 * selalu tampil dalam format tersamar (`347101******0002`) sebelum dirender atau disalin.
 */
function sanitizeTraceValue(value: unknown, keyName?: string): unknown {
  if (typeof value === 'string') {
    if (
      keyName &&
      keyName.toLowerCase().includes('nik') &&
      /^\d{16}$/.test(value) &&
      !isMaskedNik(value)
    ) {
      return `${value.slice(0, 6)}******${value.slice(-4)}`
    }
    return value
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeTraceValue(item))
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = sanitizeTraceValue(v, k)
    }
    return out
  }
  return value
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fallback di bawah
    }
  }
  if (typeof document === 'undefined') return false
  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(textarea)
    return copied
  } catch {
    return false
  }
}

function FsmStatusBadge({ status }: { status: TransactionStatus }) {
  if (status === 'SETTLED') {
    return (
      <BadgeVar4 size="sm" mono>
        {status}
      </BadgeVar4>
    )
  }
  if (status === 'EXPIRED' || status === 'CANCELLED') {
    return (
      <BadgeVar2 size="sm" mono>
        {status}
      </BadgeVar2>
    )
  }
  if (
    status === 'BILLING_LOCKED' ||
    status === 'QRIS_GENERATED' ||
    status === 'PAID'
  ) {
    return (
      <BadgeVar3 size="sm" mono>
        {status}
      </BadgeVar3>
    )
  }
  return (
    <BadgeVar1 tone="brand" size="sm" dot mono>
      {status}
    </BadgeVar1>
  )
}

/**
 * Leaf component terisolasi untuk countdown QRIS di dalam Tab Kontrol Simulasi
 * agar tick 1 detik tidak memicu re-render seluruh `DevInspectorSheet`.
 */
function InspectorCountdownPill({ expiresAtMs }: { expiresAtMs: number | null }) {
  const secondsLeft = useQrisCountdown(expiresAtMs)
  if (expiresAtMs === null) return null

  const isUrgent = secondsLeft <= 10
  return (
    <span
      aria-live="polite"
      aria-atomic="true"
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-tabular text-[11px] font-semibold',
        isUrgent
          ? 'border-[var(--status-danger-border)] bg-[var(--status-danger-tint)] text-[#9F1239]'
          : 'border-[var(--status-warning-border)] bg-[var(--status-warning-tint)] text-[#92400E]',
      )}
    >
      <Clock className="size-3 shrink-0" aria-hidden="true" />
      <span>{formatCountdown(secondsLeft)}</span>
    </span>
  )
}

function StepNarrativePanel({
  narrative,
  isLiveStep,
  activeFlowStep,
  onFollowLiveStep,
}: {
  narrative: IntegrationStepNarrative
  isLiveStep: boolean
  activeFlowStep: IntegrationStepNumber
  onFollowLiveStep: () => void
}) {
  return (
    <div className="space-y-3 rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] p-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="text-[13px] font-bold leading-snug text-[var(--ink-primary)]">
            {narrative.title}
          </h3>
          <p className="text-[11px] font-medium text-[var(--ink-secondary)]">
            {narrative.actor}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Badge
            variant="info-light"
            size="sm"
            radius="full"
            className="font-tabular text-[10px]"
          >
            {narrative.nodeBadge}
          </Badge>
          {!isLiveStep ? (
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={onFollowLiveStep}
              className="text-[11px]"
            >
              Ke Langkah {activeFlowStep}
            </Button>
          ) : null}
        </div>
      </div>

      <dl className="min-w-0 space-y-2.5 border-t border-[var(--border-default)] pt-2.5 text-xs leading-relaxed">
        <div className="min-w-0 space-y-0.5">
          <dt className="text-[11px] font-semibold text-[var(--ink-primary)]">
            Alur Teknis API
          </dt>
          <dd className="break-words text-[var(--ink-secondary)]">
            {narrative.technicalDetail}
          </dd>
        </div>
        <div className="min-w-0 space-y-0.5">
          <dt className="text-[11px] font-semibold text-[var(--ink-primary)]">
            Aturan Bisnis & Regulasi
          </dt>
          <dd className="break-words text-[var(--ink-secondary)]">
            {narrative.businessRule}
          </dd>
        </div>
        <div className="flex min-w-0 items-start gap-1.5 rounded-[var(--jss-radius-sm)] border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-2 text-[11px] text-[var(--ink-secondary)]">
          <ShieldCheck
            className="mt-0.5 size-3.5 shrink-0 text-[var(--brand-primary)]"
            aria-hidden="true"
          />
          <span className="min-w-0 break-words font-tabular leading-snug">
            {narrative.slaSecurity}
          </span>
        </div>
      </dl>
    </div>
  )
}

function TraceEntryItem({
  entry,
  onCopyEntry,
}: {
  entry: TraceLogEntry
  onCopyEntry: (entry: TraceLogEntry) => void
}) {
  const sanitizedPayload = useMemo(
    () => (entry.payload ? sanitizeTraceValue(entry.payload) : null),
    [entry.payload],
  )
  const formattedJson = useMemo(
    () => (sanitizedPayload ? JSON.stringify(sanitizedPayload, null, 2) : null),
    [sanitizedPayload],
  )

  return (
    <li className="min-w-0 border-b border-slate-800/90 px-3 py-2.5 last:border-b-0">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span
            className={cn(
              'inline-flex items-center rounded border px-1.5 py-0.5 font-tabular text-[10px] font-semibold',
              TRACE_LEVEL_STYLES[entry.type],
            )}
          >
            {entry.type}
          </span>
          <span className="break-words font-tabular text-[11px] font-medium text-slate-200">
            {entry.actor}
          </span>
          {entry.httpStatus !== undefined ? (
            <span className="font-tabular text-[10px] text-slate-400">
              HTTP {entry.httpStatus}
              {entry.latencyMs !== undefined ? ` · ${entry.latencyMs}ms` : ''}
            </span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <time className="font-tabular text-[10px] text-slate-400">
            {entry.displayTime}
          </time>
          <button
            type="button"
            onClick={() => onCopyEntry(entry)}
            title="Salin JSON entri ini"
            aria-label={`Salin JSON log ${entry.type} ${entry.displayTime}`}
            className="inline-flex min-h-11 min-w-11 sm:min-h-6 sm:min-w-6 sm:size-6 items-center justify-center rounded text-slate-400 transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:bg-slate-800 hover:text-slate-100"
          >
            <Copy className="size-3" aria-hidden="true" />
          </button>
        </div>
      </div>

      {entry.endpoint ? (
        <div className="mt-1 break-all font-mono tabular-nums text-[11px] font-semibold text-amber-300">
          {entry.endpoint}
        </div>
      ) : null}

      <p className="mt-1 break-words text-[11px] leading-relaxed text-slate-300">
        {entry.message}
      </p>

      {formattedJson ? (
        <pre className="mt-2 overflow-x-auto rounded-md border border-slate-800 bg-slate-950/90 p-2 font-mono tabular-nums text-[10.5px] leading-relaxed text-slate-200">
          {formattedJson}
        </pre>
      ) : null}
    </li>
  )
}

export function DevInspectorSheet() {
  const {
    isInspectorOpen,
    setInspectorOpen,
    activeRoute,
    navigateToRoute,
    citizenProfile,
    selectedVehicle,
    machineState,
    transactionStatus,
    activeBilling,
    settlement,
    qrisExpiresAtMs,
    activeFlowStep,
    inspectedFlowStep,
    setInspectedFlowStep,
    stepNarratives,
    traceLogs,
    clearTraceLogs,
    isHomepageEmptySimulated,
    setHomepageEmptySimulated,
    isSimulatingPayment,
    simulatePaymentSuccess,
    accelerateExpiryTo,
    resetSession,
  } = usePkbSession()

  const [copiedAllTrace, setCopiedAllTrace] = useState(false)
  const [isResetting, setIsResetting] = useState(false)

  const selectedStep: IntegrationStepNumber = inspectedFlowStep ?? activeFlowStep
  const activeNopol = selectedVehicle?.nopol ?? machineState.selectedNopol
  const selectedNarrative = stepNarratives[selectedStep]
  const isSettled = transactionStatus === 'SETTLED'

  const canSimulatePayment =
    Boolean(activeBilling) &&
    transactionStatus === 'QRIS_GENERATED' &&
    !isSimulatingPayment

  const canAccelerateExpiry =
    Boolean(activeBilling) &&
    (transactionStatus === 'QRIS_GENERATED' ||
      transactionStatus === 'BILLING_LOCKED') &&
    !isSimulatingPayment

  const orderedTraces = useMemo(
    () => [...traceLogs].reverse(),
    [traceLogs],
  )

  const handleOpenErd = useCallback(() => {
    setInspectorOpen(false)
    navigateToRoute('erd')
  }, [navigateToRoute, setInspectorOpen])

  const handleOpenDesignSystem = useCallback(() => {
    setInspectorOpen(false)
    navigateToRoute('design-system')
  }, [navigateToRoute, setInspectorOpen])

  const handleOpenVehicles = useCallback(() => {
    setInspectorOpen(false)
    navigateToRoute('vehicles')
  }, [navigateToRoute, setInspectorOpen])

  const handleStepperChange = useCallback(
    (nextStep: number) => {
      if (nextStep >= 1 && nextStep <= 6) {
        setInspectedFlowStep(nextStep as IntegrationStepNumber)
      }
    },
    [setInspectedFlowStep],
  )

  const handleCopyAllTraces = useCallback(async () => {
    if (traceLogs.length === 0) return
    const sanitized = traceLogs.map((entry) => ({
      id: entry.id,
      timestamp: entry.timestamp,
      type: entry.type,
      actor: entry.actor,
      endpoint: entry.endpoint ?? null,
      httpStatus: entry.httpStatus ?? null,
      latencyMs: entry.latencyMs ?? null,
      message: entry.message,
      payload: entry.payload ? sanitizeTraceValue(entry.payload) : null,
    }))
    const ok = await copyTextToClipboard(JSON.stringify(sanitized, null, 2))
    if (ok) {
      setCopiedAllTrace(true)
      globalThis.setTimeout(() => setCopiedAllTrace(false), 1800)
      toast.success('JSON API Trace disalin ke clipboard', {
        description: `${traceLogs.length} entri tersalin (NIK tersamar ${citizenProfile.nik_masked}).`,
        duration: 3000,
      })
    } else {
      toast.error('Gagal menyalin JSON ke clipboard', {
        description: 'Periksa izin clipboard pada browser Anda.',
        duration: 3000,
      })
    }
  }, [citizenProfile.nik_masked, traceLogs])

  const handleCopySingleTrace = useCallback(async (entry: TraceLogEntry) => {
    const serialized = JSON.stringify(
      {
        timestamp: entry.timestamp,
        type: entry.type,
        actor: entry.actor,
        endpoint: entry.endpoint ?? null,
        httpStatus: entry.httpStatus ?? null,
        latencyMs: entry.latencyMs ?? null,
        message: entry.message,
        payload: entry.payload ? sanitizeTraceValue(entry.payload) : null,
      },
      null,
      2,
    )
    const ok = await copyTextToClipboard(serialized)
    if (ok) {
      toast.success('Entri log JSON disalin', {
        description: entry.endpoint ?? `${entry.type} · ${entry.actor}`,
        duration: 2500,
      })
    } else {
      toast.error('Gagal menyalin entri log JSON', { duration: 2500 })
    }
  }, [])

  const handleClearTraces = useCallback(() => {
    clearTraceLogs()
    toast.info('Jejak API dibersihkan', {
      description: 'Buffer log inspector dikosongkan untuk sesi ini.',
      duration: 2500,
    })
  }, [clearTraceLogs])

  const handleSimulatePayment = useCallback(async () => {
    const payload = await simulatePaymentSuccess()
    if (payload) {
      setInspectorOpen(false)
      toast.success('Simulasi pembayaran QRIS berhasil', {
        description: `Transaksi ${payload.nopol} sah (${payload.ntpn}). Status kini SETTLED.`,
        ...qrisToastOptions,
      })
    } else {
      toast.error('Simulasi pembayaran tidak dapat dijalankan', {
        description: 'Pastikan kode Dynamic QRIS sedang aktif pada Layar 4.',
        ...qrisToastOptions,
      })
    }
  }, [setInspectorOpen, simulatePaymentSuccess])

  const handleAccelerateExpiry = useCallback(() => {
    accelerateExpiryTo(3)
    setInspectorOpen(false)
    toast.warning('Timer QRIS dipercepat ke 3 detik', {
      description:
        'Hitung mundur akan segera masuk status EXPIRED dan melepas Samsat Lock otomatis.',
      ...qrisToastOptions,
    })
  }, [accelerateExpiryTo, setInspectorOpen])

  const handleResetSession = useCallback(async () => {
    if (isResetting) return
    setIsResetting(true)
    try {
      await resetSession()
      toast.info('Seluruh data sesi direset', {
        description:
          'Dataset kendaraan (AB 2481 XZ & AB 1892 YQ), state FSM, dan log trace kembali ke awal.',
        duration: 3500,
      })
    } finally {
      setIsResetting(false)
    }
  }, [isResetting, resetSession])

  return (
    <Sheet open={isInspectorOpen} onOpenChange={setInspectorOpen}>
      <SheetContent
        side="right"
        className="flex h-dvh flex-col gap-0 overflow-hidden bg-[var(--surface-card)] p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
      >
        {/* Header Inspector: FSM State, Active Vehicle Pill, & 2 Exclusive Dev Route Buttons */}
        <SheetHeader className="shrink-0 space-y-3 border-b border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-3.5">
          <div className="space-y-1 pr-8">
            <div className="flex flex-wrap items-center gap-2">
              <SheetTitle className="text-base font-bold tracking-[-0.015em] text-[var(--ink-primary)]">
                Dev / API Inspector
              </SheetTitle>
              <FsmStatusBadge status={transactionStatus} />
              {activeNopol ? (
                <Badge
                  variant="outline"
                  size="default"
                  radius="full"
                  className="border-[var(--border-strong)] bg-[var(--surface-base)] px-2 py-0.5 font-tabular text-[11px] font-semibold text-[var(--ink-primary)]"
                >
                  <Car
                    className="size-3 text-[var(--brand-primary)]"
                    aria-hidden="true"
                  />
                  <span>{activeNopol}</span>
                </Badge>
              ) : null}
            </div>
            <SheetDescription className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              Pantau state machine transaksi, jejak API simulasi, dan kontrol
              skenario tanpa mengganggu layar warga.
            </SheetDescription>
          </div>

          {/* Dua Tombol UI Eksklusif Menuju #/erd & #/design-system (AD-5) */}
          <div className="grid grid-cols-1 gap-2">
            <BtnVar2
              tone="brand"
              fullWidth
              leftIcon={<Database className="size-4" />}
              rightIcon={
                <kbd className="rounded border border-[color-mix(in_srgb,var(--brand-primary)_25%,transparent)] bg-[var(--surface-card)] px-1.5 py-0.5 font-tabular text-[10px] font-medium text-[var(--brand-deep)]">
                  Ctrl/Cmd+Shift+E
                </kbd>
              }
              onClick={handleOpenErd}
              className="min-h-10 justify-between px-3 py-2 text-xs font-semibold"
            >
              Buka ERD Canvas (#/erd)
            </BtnVar2>
            <BtnVar2
              tone="neutral"
              fullWidth
              leftIcon={<Palette className="size-4 text-[var(--brand-primary)]" />}
              rightIcon={
                <kbd className="rounded border border-[var(--border-default)] bg-[var(--surface-base)] px-1.5 py-0.5 font-tabular text-[10px] font-medium text-[var(--ink-secondary)]">
                  Ctrl/Cmd+Shift+D
                </kbd>
              }
              onClick={handleOpenDesignSystem}
              className="min-h-10 justify-between px-3 py-2 text-xs font-semibold"
            >
              Buka Design System (#/design-system)
            </BtnVar2>
          </div>
        </SheetHeader>

        {/* 3-Tab Workspace */}
        <Tabs
          defaultValue="flow"
          className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden"
        >
          <div className="shrink-0 border-b border-[var(--border-default)] bg-[var(--surface-base)] px-4 py-2">
            <TabsList className="grid h-10 w-full grid-cols-3 bg-[var(--surface-subtle)] p-0.5">
              <TabsTrigger
                value="flow"
                className="gap-1 px-1.5 text-[11px] font-semibold sm:gap-1.5 sm:px-2 sm:text-xs"
              >
                <Activity className="hidden size-3.5 sm:block" aria-hidden="true" />
                <span>Alur & State</span>
              </TabsTrigger>
              <TabsTrigger
                value="trace"
                className="gap-1 px-1.5 text-[11px] font-semibold sm:gap-1.5 sm:px-2 sm:text-xs"
              >
                <Terminal className="hidden size-3.5 sm:block" aria-hidden="true" />
                <span>Live API Trace</span>
                <span className="rounded-full bg-[var(--surface-card)] px-1.5 py-0.25 font-tabular text-[10px] font-semibold text-[var(--ink-secondary)]">
                  {traceLogs.length}
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="sim"
                className="gap-1 px-1.5 text-[11px] font-semibold sm:gap-1.5 sm:px-2 sm:text-xs"
              >
                <Sliders className="hidden size-3.5 sm:block" aria-hidden="true" />
                <span>Kontrol Simulasi</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* TAB 1: Alur & State (@reui/stepper + @reui/timeline) */}
          <TabsContent
            value="flow"
            className="min-h-0 flex-1 overflow-hidden"
          >
            <ScrollArea className="h-full">
              <div className="space-y-4 px-4 py-4">
                {/* Ringkasan FSM Aktif */}
                <section
                  aria-label="Status Finite State Machine"
                  className="space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xs font-bold text-[var(--ink-primary)]">
                      Status FSM Transaksi
                    </h2>
                    <span className="font-tabular text-[11px] font-medium text-[var(--ink-secondary)]">
                      Langkah {activeFlowStep} / 6
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {FSM_STATUS_SEQUENCE.map((stateName) => {
                      const isCurrent = stateName === transactionStatus
                      return (
                        <span
                          key={stateName}
                          className={cn(
                            'rounded-md border px-2 py-0.5 font-tabular text-[10px] font-semibold transition-colors',
                            isCurrent
                              ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                              : 'border-[var(--border-default)] bg-[var(--surface-base)] text-[var(--ink-secondary)]',
                          )}
                        >
                          {stateName}
                        </span>
                      )
                    })}
                  </div>

                  {machineState.lastRejectedTransition ? (
                    <p className="rounded-[var(--jss-radius-sm)] border border-[var(--status-danger-border)] bg-[var(--status-danger-tint)] px-2.5 py-1.5 text-[11px] text-[#9F1239]">
                      Transisi ditolak FSM:{' '}
                      <span className="font-tabular font-semibold">
                        {machineState.lastRejectedTransition.eventType}
                      </span>{' '}
                      dari{' '}
                      <span className="font-tabular font-semibold">
                        {machineState.lastRejectedTransition.from}
                      </span>
                    </p>
                  ) : null}
                </section>

                {/* @reui/stepper Interaktif 6 Langkah */}
                <section
                  aria-label="Progres 6 Langkah Integrasi"
                  className="space-y-3 border-t border-[var(--border-default)] pt-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-bold text-[var(--ink-primary)]">
                      Inspeksi 6 Tahap Integrasi (JSS × Samsat × BPD DIY)
                    </h2>
                    <span className="text-[11px] text-[var(--ink-secondary)]">
                      Klik angka untuk tinjau
                    </span>
                  </div>

                  <Stepper
                    value={selectedStep}
                    onValueChange={handleStepperChange}
                    indicators={{
                      completed: (
                        <Check className="size-3.5" aria-hidden="true" />
                      ),
                    }}
                  >
                    <StepperNav className="items-center">
                      {INTEGRATION_STEP_NUMBERS.map((stepNum, idx) => {
                        const isCompleted =
                          stepNum !== selectedStep &&
                          (isSettled || stepNum < activeFlowStep)
                        return (
                          <StepperItem
                            key={stepNum}
                            step={stepNum}
                            completed={isCompleted}
                          >
                            <StepperTrigger
                              aria-label={`Tahap ${stepNum}: ${stepNarratives[stepNum].shortLabel}`}
                              className="p-0.5"
                            >
                              <StepperIndicator
                                className={cn(
                                  'size-7 font-tabular text-[11px] font-bold transition-colors',
                                  stepNum === activeFlowStep &&
                                    stepNum !== selectedStep &&
                                    'ring-2 ring-[var(--brand-primary)]/35',
                                )}
                              >
                                {stepNum}
                              </StepperIndicator>
                            </StepperTrigger>
                            {idx < INTEGRATION_STEP_NUMBERS.length - 1 ? (
                              <StepperSeparator
                                className={cn(
                                  (isSettled || stepNum < activeFlowStep) &&
                                    'bg-[var(--brand-primary)]',
                                )}
                              />
                            ) : null}
                          </StepperItem>
                        )
                      })}
                    </StepperNav>
                  </Stepper>

                  <StepNarrativePanel
                    narrative={selectedNarrative}
                    isLiveStep={selectedStep === activeFlowStep}
                    activeFlowStep={activeFlowStep}
                    onFollowLiveStep={() => setInspectedFlowStep(null)}
                  />
                </section>

                {/* @reui/timeline Kronologi 6 Langkah Teknis */}
                <section
                  aria-label="Timeline Teknis 3 Instansi"
                  className="space-y-3 border-t border-[var(--border-default)] pt-4"
                >
                  <h2 className="text-xs font-bold text-[var(--ink-primary)]">
                    Timeline Arsitektur 3 Instansi
                  </h2>

                  <Timeline value={activeFlowStep} orientation="vertical">
                    {INTEGRATION_STEP_NUMBERS.map((stepNum) => {
                      const item = stepNarratives[stepNum]
                      const isLive = stepNum === activeFlowStep
                      const isSelected = stepNum === selectedStep
                      const isDone = isSettled || stepNum < activeFlowStep

                      return (
                        <TimelineItem
                          key={stepNum}
                          step={stepNum}
                          className="not-last:pb-3.5"
                        >
                          <TimelineHeader>
                            <TimelineSeparator />
                            <TimelineIndicator
                              className={cn(
                                'top-1 flex size-4 items-center justify-center bg-[var(--surface-card)]',
                                isDone &&
                                  'border-[var(--status-success)] bg-[var(--status-success)] text-white',
                                isLive &&
                                  !isSettled &&
                                  'border-[var(--brand-primary)] bg-[var(--brand-primary)]',
                              )}
                            >
                              {isDone ? (
                                <Check
                                  className="size-2.5"
                                  strokeWidth={3}
                                  aria-hidden="true"
                                />
                              ) : null}
                            </TimelineIndicator>

                            <button
                              type="button"
                              onClick={() => setInspectedFlowStep(stepNum)}
                              className={cn(
                                'w-full rounded-[var(--jss-radius-sm)] border px-2.5 py-2 text-left transition-colors',
                                isSelected
                                  ? 'border-[var(--brand-primary)]/45 bg-[var(--brand-tint)]/70'
                                  : 'border-transparent hover:border-[var(--border-default)] hover:bg-[var(--surface-base)]',
                              )}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <TimelineTitle className="text-xs font-semibold text-[var(--ink-primary)]">
                                  {stepNum}. {item.shortLabel}
                                </TimelineTitle>
                                <div className="flex items-center gap-1">
                                  {isLive ? (
                                    <Badge
                                      variant="primary-light"
                                      size="xs"
                                      radius="full"
                                      className="font-tabular"
                                    >
                                      AKTIF
                                    </Badge>
                                  ) : null}
                                  <Badge
                                    variant="secondary"
                                    size="xs"
                                    radius="default"
                                    className="font-tabular text-[10px]"
                                  >
                                    {item.nodeBadge}
                                  </Badge>
                                </div>
                              </div>
                              <TimelineContent className="mt-0.5 text-[11px] leading-snug text-[var(--ink-secondary)]">
                                <span className="font-medium text-[var(--ink-primary)]">
                                  {item.subLabel}
                                </span>{' '}
                                · {item.badgeActor}
                              </TimelineContent>
                            </button>
                          </TimelineHeader>
                        </TimelineItem>
                      )
                    })}
                  </Timeline>
                </section>
              </div>
            </ScrollArea>
          </TabsContent>

          {/* TAB 2: Live API Trace (Dark Monospace Terminal inside ScrollArea) */}
          <TabsContent
            value="trace"
            className="min-h-0 flex-1 overflow-hidden"
          >
            <div className="flex h-full flex-col gap-2.5 px-4 py-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--ink-secondary)]">
                  <span className="font-semibold text-[var(--ink-primary)]">
                    {traceLogs.length} Entri Log
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-tabular">
                    NIK: {citizenProfile.nik_masked}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={traceLogs.length === 0}
                    onClick={() => void handleCopyAllTraces()}
                    className="h-8 gap-1.5 px-2.5 text-xs"
                  >
                    {copiedAllTrace ? (
                      <Check
                        className="size-3.5 text-[var(--status-success)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="size-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedAllTrace ? 'Tersalin' : 'Salin JSON'}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={traceLogs.length === 0}
                    onClick={handleClearTraces}
                    className="h-8 gap-1 px-2 text-xs text-[var(--ink-secondary)] hover:text-[#9F1239]"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    <span>Bersihkan</span>
                  </Button>
                </div>
              </div>

              <ScrollArea
                data-inspector-terminal
                className="min-h-0 flex-1 rounded-[var(--jss-radius-md)] border border-slate-800 bg-[var(--inspector-bg)] text-[var(--inspector-ink)]"
              >
                {orderedTraces.length === 0 ? (
                  <div className="flex h-full min-h-56 flex-col items-center justify-center gap-2 px-6 py-10 text-center">
                    <Terminal
                      className="size-6 text-slate-400"
                      aria-hidden="true"
                    />
                    <p className="font-tabular text-xs font-semibold text-slate-200">
                      Belum ada aktivitas API pada sesi ini
                    </p>
                    <p className="max-w-xs text-[11px] leading-relaxed text-slate-400">
                      Pilih kendaraan di Layar 1, konfirmasi rincian, atau
                      terbitkan QRIS untuk merekam payload JSON request/response
                      secara langsung.
                    </p>
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-800/80">
                    {orderedTraces.map((entry) => (
                      <TraceEntryItem
                        key={entry.id}
                        entry={entry}
                        onCopyEntry={(item) => void handleCopySingleTrace(item)}
                      />
                    ))}
                  </ul>
                )}
              </ScrollArea>
            </div>
          </TabsContent>

          {/* TAB 3: Kontrol Simulasi */}
          <TabsContent
            value="sim"
            className="min-h-0 flex-1 overflow-hidden"
          >
            <ScrollArea className="h-full">
              <div className="space-y-4 px-4 py-4">
                {/* Ringkasan Konteks Sesi Aktif */}
                <section
                  aria-label="Ringkasan Sesi Aktif"
                  className="rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xs font-bold text-[var(--ink-primary)]">
                      Konteks Transaksi Sesi
                    </h2>
                    <InspectorCountdownPill expiresAtMs={qrisExpiresAtMs} />
                  </div>

                  <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                    <div>
                      <dt className="text-[11px] text-[var(--ink-secondary)]">
                        State FSM
                      </dt>
                      <dd className="mt-0.5 font-tabular font-semibold text-[var(--ink-primary)]">
                        {transactionStatus}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-[var(--ink-secondary)]">
                        Kendaraan Aktif
                      </dt>
                      <dd className="mt-0.5 font-tabular font-semibold text-[var(--ink-primary)]">
                        {activeNopol ?? 'Belum dipilih'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-[var(--ink-secondary)]">
                        Kode Billing Samsat
                      </dt>
                      <dd className="mt-0.5 truncate font-tabular font-semibold text-[var(--ink-primary)]">
                        {activeBilling?.billing_samsat_id ?? '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-[var(--ink-secondary)]">
                        Nominal / NTPN
                      </dt>
                      <dd className="mt-0.5 truncate font-tabular font-semibold text-[var(--ink-primary)]">
                        {settlement
                          ? settlement.ntpn
                          : activeBilling
                            ? formatRupiah(activeBilling.total_nominal)
                            : '—'}
                      </dd>
                    </div>
                  </dl>
                </section>

                {/* Simulasi State Beranda (#/vehicles) */}
                <section
                  aria-label="Simulasi State Beranda"
                  className="space-y-2.5 border-t border-[var(--border-default)] pt-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xs font-bold text-[var(--ink-primary)]">
                      Simulasi State Beranda (#/vehicles)
                    </h2>
                    {isHomepageEmptySimulated ? (
                      <BadgeVar3 size="sm" dot>
                        Empty State · 0 Tagihan
                      </BadgeVar3>
                    ) : (
                      <BadgeVar1 tone="brand" size="sm" dot>
                        Ada Data
                      </BadgeVar1>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                    Ubah tampilan daftar tagihan pada beranda secara
                    non-destruktif tanpa menghapus dataset kendaraan aktif.
                  </p>

                  <div className="space-y-3 rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] p-3">
                    <div className="flex items-center justify-between gap-3">
                      <Label
                        htmlFor="sim-homepage-empty-switch"
                        className="flex min-w-0 flex-1 cursor-pointer flex-col items-start gap-0.5 text-left"
                      >
                        <span className="text-xs font-semibold text-[var(--ink-primary)]">
                          Simulasikan Empty State (0 Tagihan)
                        </span>
                        <span className="text-[11px] font-normal leading-snug text-[var(--ink-secondary)]">
                          {isHomepageEmptySimulated
                            ? 'Menampilkan EmptyVar1 pada bagian Tagihan akan datang.'
                            : 'Menampilkan daftar tagihan kendaraan aktif dari Samsat DIY.'}
                        </span>
                      </Label>
                      <Switch
                        id="sim-homepage-empty-switch"
                        checked={isHomepageEmptySimulated}
                        onCheckedChange={(checked) =>
                          setHomepageEmptySimulated(Boolean(checked))
                        }
                        aria-label="Simulasikan Empty State 0 Tagihan di Beranda"
                      />
                    </div>

                    <div
                      role="group"
                      aria-label="Pilih mode tampilan beranda"
                      className="grid grid-cols-2 gap-1 rounded-[var(--jss-radius-sm)] border border-[var(--border-default)] bg-[var(--surface-card)] p-1"
                    >
                      <button
                        type="button"
                        aria-pressed={!isHomepageEmptySimulated}
                        onClick={() => setHomepageEmptySimulated(false)}
                        className={cn(
                          'min-h-9 rounded-[calc(var(--jss-radius-sm)-2px)] border px-2.5 py-1.5 text-xs font-semibold transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
                          !isHomepageEmptySimulated
                            ? 'border-[color-mix(in_srgb,var(--brand-primary)_28%,transparent)] bg-[var(--brand-tint)] text-[var(--brand-primary)]'
                            : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                        )}
                      >
                        Ada Data
                      </button>
                      <button
                        type="button"
                        aria-pressed={isHomepageEmptySimulated}
                        onClick={() => setHomepageEmptySimulated(true)}
                        className={cn(
                          'min-h-9 rounded-[calc(var(--jss-radius-sm)-2px)] border px-2.5 py-1.5 text-xs font-semibold transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
                          isHomepageEmptySimulated
                            ? 'border-[color-mix(in_srgb,var(--brand-primary)_28%,transparent)] bg-[var(--brand-tint)] text-[var(--brand-primary)]'
                            : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]',
                        )}
                      >
                        Empty State (0 Tagihan)
                      </button>
                    </div>

                    {activeRoute !== 'vehicles' ? (
                      <BtnVar2
                        tone="brand"
                        fullWidth
                        leftIcon={<Home className="size-4" />}
                        onClick={handleOpenVehicles}
                        className="min-h-9 py-1.5 text-xs"
                      >
                        Buka Beranda
                      </BtnVar2>
                    ) : null}
                  </div>
                </section>

                {/* Aksi 1: Simulasi Pembayaran QRIS Sukses */}
                <section className="space-y-2 border-t border-[var(--border-default)] pt-4">
                  <div className="space-y-0.5">
                    <h2 className="text-xs font-bold text-[var(--ink-primary)]">
                      Settlement Bank BPD DIY (Webhook Berantai)
                    </h2>
                    <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                      Menjalankan transisi{' '}
                      <span className="font-tabular font-semibold text-[var(--ink-primary)]">
                        PAID → SETTLED
                      </span>
                      , menerbitkan NTPN resmi, dan memperbarui status kendaraan
                      menjadi lunas dalam sesi.
                    </p>
                  </div>
                  <BtnVar1
                    fullWidth
                    leftIcon={<CheckCircle2 className="size-4" />}
                    disabled={!canSimulatePayment}
                    loading={isSimulatingPayment}
                    loadingText="Memproses Settlement BPD DIY..."
                    onClick={() => void handleSimulatePayment()}
                  >
                    Simulasi Pembayaran QRIS Sukses
                  </BtnVar1>
                  {!canSimulatePayment ? (
                    <p className="text-[11px] text-[var(--ink-secondary)]">
                      Tombol aktif otomatis setelah Dynamic QRIS diterbitkan pada
                      Layar 4 ({' '}
                      <span className="font-tabular font-semibold">
                        QRIS_GENERATED
                      </span>{' '}
                      ).
                    </p>
                  ) : null}
                </section>

                {/* Aksi 2: Percepat Timer -> Expired (3 dtk) */}
                <section className="space-y-2 border-t border-[var(--border-default)] pt-4">
                  <div className="space-y-0.5">
                    <h2 className="text-xs font-bold text-[var(--ink-primary)]">
                      Uji Batas Waktu 15 Menit (Auto-Release Lock)
                    </h2>
                    <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                      Mempercepat sisa TTL QRIS menjadi 3 detik agar transisi{' '}
                      <span className="font-tabular font-semibold text-[var(--ink-primary)]">
                        EXPIRED
                      </span>{' '}
                      dan pelepasan kunci Samsat dapat diuji tanpa menunggu 15
                      menit.
                    </p>
                  </div>
                  <BtnVar2
                    tone="neutral"
                    fullWidth
                    leftIcon={<Timer className="size-4 text-[var(--status-warning)]" />}
                    disabled={!canAccelerateExpiry}
                    onClick={handleAccelerateExpiry}
                  >
                    Percepat Timer → Expired (3 dtk)
                  </BtnVar2>
                  {!canAccelerateExpiry ? (
                    <p className="text-[11px] text-[var(--ink-secondary)]">
                      Tersedia saat status transaksi{' '}
                      <span className="font-tabular font-semibold">
                        BILLING_LOCKED
                      </span>{' '}
                      atau{' '}
                      <span className="font-tabular font-semibold">
                        QRIS_GENERATED
                      </span>
                      .
                    </p>
                  ) : null}
                </section>

                {/* Aksi 3: Reset Seluruh Data Sesi */}
                <section className="space-y-2 border-t border-[var(--border-default)] pt-4">
                  <div className="space-y-0.5">
                    <h2 className="text-xs font-bold text-[var(--ink-primary)]">
                      Reset Sesi Prototype
                    </h2>
                    <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                      Mengembalikan seluruh kendaraan uji (AB 2481 XZ menunggak
                      2 tahun & AB 1892 YQ periode berjalan), arsip e-SKKP,
                      state FSM, serta buffer log API ke kondisi awal.
                    </p>
                  </div>
                  <BtnVar3
                    emphasis="tint"
                    fullWidth
                    leftIcon={<RotateCcw className="size-4" />}
                    loading={isResetting}
                    loadingText="Mereset Data Sesi..."
                    onClick={() => void handleResetSession()}
                  >
                    Reset Seluruh Data Sesi
                  </BtnVar3>
                </section>
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>

        <SheetFooter className="shrink-0 flex-row items-center justify-between gap-2 border-t border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-3">
          <span className="font-tabular text-[11px] text-[var(--ink-secondary)]">
            Toggle: Ctrl/Cmd+Shift+I
          </span>
          <SheetClose
            render={
              <BtnVar2 tone="neutral" className="min-h-9 px-3.5 py-1.5 text-xs">
                Tutup Inspector
              </BtnVar2>
            }
          />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export default DevInspectorSheet
