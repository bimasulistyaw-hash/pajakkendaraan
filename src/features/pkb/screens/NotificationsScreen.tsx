import { useRef, useState } from 'react'
import { CircleCheck, Clock, FileSearch, Info, QrCode, ReceiptText, RefreshCw, XCircle } from 'lucide-react'
import {
  AlertVar2, BtnVar2, EmptyVar1, NotificationList, NotificationListLoading, NotificationRow,
} from '@/components/ds'
import { formatRupiah, normalizeNopol } from '@/lib/utils'
import { usePkbSession } from '@/state/usePkbSession'
import type { PkbNotification } from '@/state/usePkbNotifications'

const PROCESSING = {
  title: 'Pembayaran sedang diproses',
  tone: 'info',
  icon: Info,
  summary: 'Samsat sedang mencatat pelunasan.',
} as const

const STATUS = {
  TAGIHAN_AKTIF: {
    title: 'Tagihan pajak aktif', tone: 'info', icon: ReceiptText,
  },
  MENUNGGAK: {
    title: 'Tagihan pajak menunggak', tone: 'danger', icon: ReceiptText,
  },
  PENDING: {
    title: 'Menunggu pembayaran', tone: 'info', icon: QrCode,
  },
  PAID: PROCESSING,
  PAID_PENDING_SETTLE: PROCESSING,
  SETTLED: {
    title: 'Pembayaran berhasil', tone: 'success', icon: CircleCheck,
  },
  EXPIRED: {
    title: 'QRIS kedaluwarsa', tone: 'warning', icon: Clock,
    summary: 'Masa berlaku kode QRIS habis.',
  },
  CANCELLED: {
    title: 'Pembayaran dibatalkan', tone: 'danger', icon: XCircle,
  },
  MANUAL_REVIEW: {
    title: 'Pembayaran sedang ditinjau', tone: 'warning', icon: FileSearch,
    summary: 'Samsat sedang memeriksa transaksi.',
  },
} as const

const activityDay = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta',
})
const activityTime = new Intl.DateTimeFormat('id-ID', {
  hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta',
})

function groupNotifications(notifications: readonly PkbNotification[]) {
  const groups = new Map<string, PkbNotification[]>([['Notifikasi Baru', []]])
  for (const item of notifications) {
    const timestamp = item.occurredAt ? Date.parse(item.occurredAt) : NaN
    const title = item.unread
      ? 'Notifikasi Baru'
      : Number.isFinite(timestamp) ? activityDay.format(timestamp) : 'Pengingat Tagihan'
    const group = groups.get(title)
    if (group) group.push(item)
    else groups.set(title, [item])
  }
  return [...groups].filter(([, items]) => items.length > 0)
}

export function NotificationsScreen() {
  const {
    notifications, isLoadingNotifications, hasNotificationLoadError,
    reloadNotifications, markNotificationsRead, openNotificationDocument,
    activeBilling, qrisExpiresAtMs, transactionStatus, navigateToRoute, selectVehicle, vehicles,
  } = usePkbSession()
  const [workingId, setWorkingId] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const actionPending = useRef(false)
  const hasInProgressBilling = transactionStatus === 'INITIATED' ||
    transactionStatus === 'BILLING_LOCKED' || transactionStatus === 'QRIS_GENERATED' ||
    transactionStatus === 'PAID'
  const nopolWithActiveBills = new Set(
    vehicles.filter((v) => v.status_tagihan !== 'LUNAS').map((v) => normalizeNopol(v.nopol)),
  )

  function getAction(item: PkbNotification) {
    if (item.status === 'SETTLED' && item.ntpn) return 'Buka e-SKKP'
    if (item.demo) return null
    if (item.status === 'PENDING' && transactionStatus === 'QRIS_GENERATED' &&
      activeBilling && item.id === `billing:${activeBilling.billing_samsat_id}` &&
      qrisExpiresAtMs !== null && qrisExpiresAtMs > Date.now()
    ) return 'Buka QRIS'
    const isTaxAction = item.status === 'TAGIHAN_AKTIF' || item.status === 'MENUNGGAK' ||
      item.status === 'EXPIRED' || item.status === 'CANCELLED'
    if (isTaxAction && !hasInProgressBilling && nopolWithActiveBills.has(normalizeNopol(item.nopol))) {
      return 'Lihat tagihan'
    }
    return null
  }

  async function openAction(item: PkbNotification, action: NonNullable<ReturnType<typeof getAction>>) {
    if (actionPending.current || getAction(item) !== action) return
    setActionError(null)
    if (action === 'Buka QRIS') {
      markNotificationsRead([item])
      navigateToRoute('qris')
      return
    }
    actionPending.current = true
    setWorkingId(item.id)
    try {
      if (action === 'Buka e-SKKP') {
        await openNotificationDocument(item)
      } else {
        const result = await selectVehicle(item.nopol, { fromRoute: 'notifications' })
        if (!result) throw new Error('Rincian tagihan belum dapat dibuka. Coba lagi.')
        markNotificationsRead([item])
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Coba buka kembali notifikasi.')
    } finally {
      actionPending.current = false
      setWorkingId(null)
    }
  }

  function renderNotification(item: PkbNotification) {
    const status = STATUS[item.status]
    const action = getAction(item)
    const details = [item.period, item.amount === undefined ? null : formatRupiah(item.amount)]
      .filter(Boolean).join(' · ')
    const summary = item.dueDate ? `Jatuh tempo ${item.dueDate}` : 'summary' in status ? status.summary : null
    const timestamp = item.unread && item.occurredAt ? Date.parse(item.occurredAt) : NaN
    const time = Number.isFinite(timestamp)
      ? <time dateTime={item.occurredAt}>{activityTime.format(timestamp)} WIB</time>
      : null

    return (
      <NotificationRow
        key={item.id}
        title={status.title}
        nopol={item.nopol}
        details={details}
        tone={status.tone}
        secondary={summary || time ? <>{summary}{summary && time ? ' · ' : null}{time}</> : null}
        icon={<status.icon />}
        unread={item.unread}
        demo={item.demo}
        action={action ? {
          label: action,
          disabled: workingId !== null && workingId !== item.id,
          busy: workingId === item.id,
          onClick: () => void openAction(item, action),
        } : undefined}
      />
    )
  }

  return (
    <section aria-label="Aktivitas pajak kendaraan" className="min-w-0 space-y-4">
      {hasNotificationLoadError ? (
        <AlertVar2
          title="Sebagian notifikasi gagal dimuat"
          description="Muat ulang untuk mengambil data terbaru."
          action={
            <BtnVar2 onClick={() => void reloadNotifications()} loading={isLoadingNotifications} leftIcon={<RefreshCw />}>
              Muat ulang
            </BtnVar2>
          }
        />
      ) : null}
      {actionError ? <AlertVar2 title="Notifikasi belum dapat dibuka" description={actionError} /> : null}
      {groupNotifications(notifications).map(([title, items]) => (
        <NotificationList key={title} title={title}>
          {items.map(renderNotification)}
        </NotificationList>
      ))}
      {isLoadingNotifications ? <NotificationListLoading /> : null}
      {!isLoadingNotifications && !hasNotificationLoadError && notifications.length === 0 ? (
        <EmptyVar1
          title="Belum ada notifikasi"
          description="Pengingat tagihan dan kabar pembayaran pajak kendaraan akan muncul di sini."
        />
      ) : null}
    </section>
  )
}
