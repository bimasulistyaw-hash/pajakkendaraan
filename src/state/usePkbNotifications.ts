import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { normalizeNopol } from '@/lib/utils'
import { isObservableTaxService, type ITaxIntegrationService } from '@/services/taxService'
import type { BillingCreateResponse, PaidTransactionRecord, VehicleSummary } from '@/types/pkb'

type BillingNotificationStatus =
  | 'PENDING'
  | 'PAID'
  | 'PAID_PENDING_SETTLE'
  | 'SETTLED'
  | 'EXPIRED'
  | 'CANCELLED'
  | 'MANUAL_REVIEW'

export interface PkbNotification {
  id: string
  status: BillingNotificationStatus | 'TAGIHAN_AKTIF' | 'MENUNGGAK'
  nopol: string
  period?: string
  amount?: number
  occurredAt?: string
  dueDate?: string
  ntpn?: string
  demo?: boolean
  unread: boolean
}

type NotificationData = Omit<PkbNotification, 'unread'>

const MONTHS = [
  'januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus',
  'september', 'oktober', 'november', 'desember',
]

function dateOrder(value: string | undefined): number {
  if (!value) return 0
  const match = /^(\d{1,2})\s+(\p{L}+)\s+(\d{4})$/u.exec(value.trim().toLowerCase())
  if (match) {
    const month = MONTHS.findIndex((name) => name === match[2] || name.slice(0, 3) === match[2])
    if (month >= 0) return Date.UTC(Number(match[3]), month, Number(match[1]))
  }
  const timestamp = Date.parse(value)
  return Number.isFinite(timestamp) ? timestamp : 0
}

function readKey(notification: NotificationData): string {
  return `${notification.id}:${notification.status}`
}

function buildDemoNotifications(records: PaidTransactionRecord[]): NotificationData[] {
  const archive = [...records].sort(
    (a, b) => dateOrder(a.history.tgl_bayar) - dateOrder(b.history.tgl_bayar),
  )[0]
  if (!archive) return []

  const { nopol, history } = archive
  const paymentDate = dateOrder(history.tgl_bayar)
  const examples = [
    { id: 'demo-paid', status: 'PAID_PENDING_SETTLE', occurredAt: new Date(paymentDate - 60_000).toISOString() },
    { id: 'demo-expired', status: 'EXPIRED', occurredAt: new Date(paymentDate - 120_000).toISOString() },
    { id: 'demo-review', status: 'MANUAL_REVIEW', occurredAt: new Date(paymentDate - 180_000).toISOString() },
  ] as const
  return [
    {
      id: 'demo-settled',
      status: 'SETTLED',
      demo: true,
      nopol,
      period: history.periode ?? String(history.tahun),
      amount: history.nominal,
      occurredAt: new Date(paymentDate).toISOString(),
      ntpn: history.ntpn,
    },
    ...examples.map((example) => ({ ...example, nopol, demo: true })),
  ]
}

export function usePkbNotifications(
  service: ITaxIntegrationService,
  vehicles: readonly VehicleSummary[],
  isOpen: boolean,
  simulateEmpty: boolean,
) {
  const [activity, setActivity] = useState<Record<string, NotificationData>>({})
  const [read, setRead] = useState<ReadonlySet<string>>(() => new Set())
  const [demo, setDemo] = useState<NotificationData[]>([])
  const [demoState, setDemoState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const demoRequest = useRef<AbortController | null>(null)
  const hasDemo = isObservableTaxService(service) && !simulateEmpty

  const loadDemo = useCallback(async () => {
    if (!hasDemo || demoRequest.current) return
    const request = new AbortController()
    demoRequest.current = request
    setDemoState('loading')
    try {
      const response = await service.getAllPaidHistory()
      if (request.signal.aborted) return
      setDemo(buildDemoNotifications(response.records))
      setDemoState('ready')
    } catch {
      if (!request.signal.aborted) setDemoState('error')
    } finally {
      if (demoRequest.current === request) demoRequest.current = null
    }
  }, [hasDemo, service])

  useEffect(() => {
    if (isOpen && demoState === 'idle') void loadDemo()
  }, [demoState, isOpen, loadDemo])

  const notifications = useMemo(() => {
    const reminders: NotificationData[] = simulateEmpty
      ? []
      : vehicles
        .filter((vehicle) => vehicle.status_tagihan !== 'LUNAS')
        .map<NotificationData>((vehicle) => ({
          id: `tax:${normalizeNopol(vehicle.nopol)}:${vehicle.tagihan.periode_akumulasi.join('-')}`,
          status: vehicle.status_tagihan === 'MENUNGGAK_2_TAHUN' ? 'MENUNGGAK' : 'TAGIHAN_AKTIF',
          nopol: vehicle.nopol,
          period: vehicle.tagihan.periode_akumulasi.join(' – '),
          amount: vehicle.tagihan.total_nominal,
          dueDate: vehicle.masa_pajak,
        }))
        .sort((a, b) =>
          (dateOrder(a.dueDate) || Infinity) - (dateOrder(b.dueDate) || Infinity) ||
          a.nopol.localeCompare(b.nopol),
        )
    const events = [...Object.values(activity), ...(hasDemo ? demo : [])]
      .sort((a, b) => dateOrder(b.occurredAt) - dateOrder(a.occurredAt))
    return [...events, ...reminders].map((item) => ({
      ...item,
      unread: !item.demo && !read.has(readKey(item)),
    }))
  }, [activity, demo, hasDemo, read, simulateEmpty, vehicles])

  const recordBillingNotification = useCallback((
    billing: BillingCreateResponse,
    status: BillingNotificationStatus,
    details: { occurredAt?: string; ntpn?: string } = {},
  ) => {
    const id = `billing:${billing.billing_samsat_id}`
    const occurredAt = details.occurredAt ?? new Date().toISOString()
    setActivity((previous) => {
      const current = previous[id]
      if (current?.status === status) {
        if (!details.ntpn || current.ntpn) return previous
        return { ...previous, [id]: { ...current, ntpn: details.ntpn } }
      }
      if (current?.status === 'SETTLED' ||
        (status !== 'SETTLED' && (current?.status === 'EXPIRED' || current?.status === 'CANCELLED')) ||
        (status === 'PENDING' && current)
      ) return previous

      return {
        ...previous,
        [id]: {
          id, status, occurredAt, nopol: billing.nopol, period: billing.periode,
          amount: billing.total_nominal, ntpn: details.ntpn,
        },
      }
    })
  }, [])

  const markNotificationsRead = useCallback((items: readonly PkbNotification[]) => {
    setRead((previous) => {
      const next = new Set(previous)
      for (const item of items) {
        if (!item.demo) next.add(readKey(item))
      }
      return next.size === previous.size ? previous : next
    })
  }, [])

  const resetNotifications = useCallback(() => {
    demoRequest.current?.abort()
    demoRequest.current = null
    setActivity({})
    setRead(new Set())
    setDemo([])
    setDemoState('idle')
  }, [])

  return {
    notifications,
    unreadNotificationCount: notifications.filter((item) => item.unread).length,
    isLoadingNotificationDemo: hasDemo && (demoState === 'idle' || demoState === 'loading'),
    hasNotificationDemoError: hasDemo && demoState === 'error',
    loadDemo,
    recordBillingNotification,
    markNotificationsRead,
    resetNotifications,
  }
}
