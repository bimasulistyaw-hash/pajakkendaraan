import { LoaderCircle } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { DsVariantMeta } from './ButtonVariants'

export const NOTIFICATION_ROW_META: DsVariantMeta<'card-var11'> = {
  id: 'card-var11',
  name: 'Kartu Notifikasi PKB',
  category: 'Cards',
  reuiBase: 'List + Button',
  usedInScreens: ['Notifikasi (#/notifikasi)'],
  description: 'Kartu aktivitas transaksi dan pengingat tagihan dalam kelompok notifikasi baru atau tanggal.',
}

const tones = {
  info: 'bg-[var(--brand-tint)] text-[var(--brand-primary)]',
  warning: 'bg-[var(--status-warning-tint)] text-[var(--status-warning)]',
  success: 'bg-[var(--status-success-tint)] text-[var(--status-success)]',
  danger: 'bg-[var(--status-danger-tint)] text-[var(--status-danger)]',
}

export function NotificationList({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId()
  return (
    <div className="space-y-2">
      <h2 id={titleId} className="px-0.5 text-sm font-semibold leading-snug text-[var(--ink-primary)]">
        {title}
      </h2>
      <ul aria-labelledby={titleId} role="list" className="space-y-2">
        {children}
      </ul>
    </div>
  )
}

export function NotificationListLoading() {
  return (
    <div role="status" className="space-y-2">
      <span className="sr-only">Memuat notifikasi…</span>
      {[1, 2, 3].map((index) => (
        <div key={index} aria-hidden="true" className="flex items-center gap-3 rounded-[var(--jss-radius-md)] bg-[var(--surface-card)] p-3 motion-safe:animate-pulse">
          <div className="size-10 shrink-0 rounded-[var(--jss-radius-sm)] bg-[var(--surface-subtle)]" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-2/3 rounded bg-[var(--surface-subtle)]" />
            <div className="h-2.5 w-1/2 rounded bg-[var(--surface-subtle)]" />
          </div>
        </div>
      ))}
    </div>
  )
}

interface NotificationRowProps {
  title: string
  nopol: string
  details: string
  secondary?: ReactNode
  icon: ReactNode
  tone: keyof typeof tones
  unread?: boolean
  demo?: boolean
  action?: { label: string; onClick: () => void; busy?: boolean; disabled?: boolean }
}

export function NotificationRow({
  title, nopol, details, secondary, icon, tone, unread, demo, action,
}: NotificationRowProps) {
  const layout = 'flex min-h-11 w-full min-w-0 items-start gap-3 rounded-[var(--jss-radius-md)] bg-[var(--surface-card)] p-3 text-left sm:px-4'
  const contents = (
    <>
      <span aria-hidden="true" className={cn('grid size-10 shrink-0 place-items-center rounded-[var(--jss-radius-sm)] [&>svg]:size-[18px]', tones[tone])}>
        {icon}
      </span>
      <span className="min-w-0 flex-1 space-y-1">
        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
          <span className="wrap-anywhere text-sm font-semibold leading-snug text-[var(--ink-primary)]">{title}</span>
          {unread ? (
            <span className="size-1.5 shrink-0 rounded-full bg-[var(--brand-primary)]">
              <span className="sr-only">Belum dibaca</span>
            </span>
          ) : null}
          {demo ? (
            <span className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[11px] font-medium leading-none text-[var(--ink-secondary)]">
              Simulasi
            </span>
          ) : null}
        </span>
        <span className="block wrap-anywhere text-xs leading-snug text-[var(--ink-secondary)]">
          <span className="whitespace-nowrap font-medium text-[var(--ink-primary)]" translate="no">{nopol}</span>{details ? ` · ${details}` : ''}
          {secondary ? <> · {secondary}</> : null}
        </span>
      </span>
      {action?.busy ? (
        <LoaderCircle aria-hidden="true" className="size-4 shrink-0 self-center text-[var(--brand-primary)] motion-safe:animate-spin" />
      ) : null}
      {action ? <span className="sr-only">{action.label}</span> : null}
    </>
  )

  return (
    <li data-variant-id={NOTIFICATION_ROW_META.id}>
      {action ? (
        <button
          type="button"
          disabled={action.disabled}
          aria-busy={action.busy}
          aria-disabled={action.busy || undefined}
          onClick={action.onClick}
          className={cn(layout, 'cursor-pointer touch-manipulation hover:bg-[var(--surface-subtle)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--focus)] disabled:cursor-default')}
        >
          {contents}
        </button>
      ) : (
        <div className={layout}>{contents}</div>
      )}
    </li>
  )
}
