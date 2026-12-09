import * as React from 'react'
import { Badge, type BadgeProps } from '@/components/reui/badge'
import { cn } from '@/lib/utils'
import type { DsVariantMeta } from './ButtonVariants'

export type BadgeVariantId =
  | 'badge-var1'
  | 'badge-var2'
  | 'badge-var3'
  | 'badge-var4'
  | 'badge-var5'

export const BADGE_VARIANT_META: readonly DsVariantMeta<BadgeVariantId>[] = [
  {
    id: 'badge-var1',
    name: 'Info / Brand Pill Badge',
    category: 'Badges',
    reuiBase: '@reui/badge (info-light)',
    usedInScreens: ['Header Global', 'Layar 3', 'Layar 4'],
    description:
      'Lencana identitas kanal JSS / QRIS BPD DIY dan informasi periode terakumulasi dengan nada biru atau aksen emas resmi.',
  },
  {
    id: 'badge-var2',
    name: 'Danger / Tertunggak Pill Badge',
    category: 'Badges',
    reuiBase: '@reui/badge (destructive-light)',
    usedInScreens: ['Layar 1', 'Layar 2'],
    description:
      'Lencana status pajak tertunggak atau terdapat denda keterlambatan dengan kontras tinggi (>= 4.5:1) di atas tint rose.',
  },
  {
    id: 'badge-var3',
    name: 'Warning / Periode Berjalan Pill Badge',
    category: 'Badges',
    reuiBase: '@reui/badge (warning-light)',
    usedInScreens: ['Layar 1', 'Layar 2'],
    description:
      'Lencana status periode pajak berjalan dan pengingat antrean FIFO dengan aksen amber terbaca jelas.',
  },
  {
    id: 'badge-var4',
    name: 'Success / Lunas / SAH ELEKTRONIK Badge',
    category: 'Badges',
    reuiBase: '@reui/badge (success-light)',
    usedInScreens: ['Layar 1', 'Layar 2', 'Layar 3', 'Layar 6'],
    description:
      'Lencana status Terverifikasi, Sinkron Samsat, LUNAS, dan stempel SAH ELEKTRONIK pada dokumen e-SKKP.',
  },
  {
    id: 'badge-var5',
    name: 'Vehicle Plate Badge (Nopol TNKB)',
    category: 'Badges',
    reuiBase: 'Badge primitive (JSS Dark Plate)',
    usedInScreens: ['Layar 1', 'Layar 2', 'Layar 3', 'Layar 5', 'Layar 6'],
    description:
      'Lencana pelat nomor kendaraan (TNKB) berlatar gelap kontras tinggi dengan tipografi Inter tabular-nums konsisten lintas layar.',
  },
] as const

export interface DsBadgeBaseProps
  extends Omit<BadgeProps, 'variant' | 'radius'> {
  dot?: boolean
  pulseDot?: boolean
  icon?: React.ReactNode
  /** Mengaktifkan tipografi Inter `tabular-nums` (`.font-tabular`) untuk angka & pengenal. */
  tabular?: boolean
  /** Alias kompatibilitas mundur untuk `tabular`. */
  mono?: boolean
}

function BadgeDot({
  colorClass,
  pulse = false,
}: {
  colorClass: string
  pulse?: boolean
}) {
  return (
    <span
      className={cn(
        'size-1.5 shrink-0 rounded-full',
        colorClass,
        pulse && 'motion-safe:animate-pulse'
      )}
      aria-hidden="true"
    />
  )
}

export interface BadgeVar1Props extends DsBadgeBaseProps {
  /** `brand` untuk tint biru JSS; `gold` untuk pil aksen emas `QRIS BPD DIY` di header. */
  tone?: 'brand' | 'gold'
}

/**
 * `badge-var1` — Pill badge informasi / identitas kanal merek (`QRIS BPD DIY`, periode akumulasi).
 */
export function BadgeVar1({
  children,
  className,
  dot = false,
  pulseDot = false,
  icon,
  tabular = false,
  mono = false,
  tone = 'brand',
  size = 'lg',
  ...props
}: BadgeVar1Props) {
  const useTabular = Boolean(tabular || mono)

  return (
    <Badge
      variant={tone === 'gold' ? 'warning-light' : 'info-light'}
      radius="full"
      size={size}
      data-variant-id="badge-var1"
      className={cn(
        'px-2.5 py-0.5 tracking-normal',
        tone === 'gold'
          ? 'border-amber-300 bg-[var(--accent-gold)] text-[var(--accent-gold-ink)] font-bold'
          : 'border-[color-mix(in_srgb,var(--brand-primary)_22%,transparent)] bg-[var(--brand-tint)] text-[var(--brand-deep)] font-semibold',
        useTabular && 'font-tabular',
        className
      )}
      {...props}
    >
      {dot ? (
        <BadgeDot
          colorClass={tone === 'gold' ? 'bg-[var(--accent-gold-ink)]' : 'bg-[var(--brand-primary)]'}
          pulse={pulseDot}
        />
      ) : null}
      {icon ? (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </Badge>
  )
}

export type BadgeVar2Props = DsBadgeBaseProps

/**
 * `badge-var2` — Pill badge status bahaya / pajak tertunggak.
 */
export function BadgeVar2({
  children,
  className,
  dot = true,
  pulseDot = false,
  icon,
  tabular = false,
  mono = false,
  size = 'lg',
  ...props
}: BadgeVar2Props) {
  const useTabular = Boolean(tabular || mono)

  return (
    <Badge
      variant="destructive-light"
      radius="full"
      size={size}
      data-variant-id="badge-var2"
      className={cn(
        'border-[var(--status-danger-border)] bg-[var(--status-danger-tint)] px-2.5 py-0.5 font-semibold text-[#9F1239]',
        useTabular && 'font-tabular',
        className
      )}
      {...props}
    >
      {dot ? (
        <BadgeDot colorClass="bg-[var(--status-danger)]" pulse={pulseDot} />
      ) : null}
      {icon ? (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </Badge>
  )
}

export type BadgeVar3Props = DsBadgeBaseProps

/**
 * `badge-var3` — Pill badge status peringatan / periode pajak berjalan / aturan FIFO.
 */
export function BadgeVar3({
  children,
  className,
  dot = true,
  pulseDot = false,
  icon,
  tabular = false,
  mono = false,
  size = 'lg',
  ...props
}: BadgeVar3Props) {
  const useTabular = Boolean(tabular || mono)

  return (
    <Badge
      variant="warning-light"
      radius="full"
      size={size}
      data-variant-id="badge-var3"
      className={cn(
        'border-[var(--status-warning-border)] bg-[var(--status-warning-tint)] px-2.5 py-0.5 font-semibold text-[#92400E]',
        useTabular && 'font-tabular',
        className
      )}
      {...props}
    >
      {dot ? (
        <BadgeDot colorClass="bg-[var(--status-warning)]" pulse={pulseDot} />
      ) : null}
      {icon ? (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </Badge>
  )
}

export type BadgeVar4Props = DsBadgeBaseProps

/**
 * `badge-var4` — Pill badge sukses (`Terverifikasi`, `LUNAS`, `SAH ELEKTRONIK`, `Sinkron Samsat`).
 */
export function BadgeVar4({
  children,
  className,
  dot = true,
  pulseDot = false,
  icon,
  tabular = false,
  mono = false,
  size = 'lg',
  ...props
}: BadgeVar4Props) {
  const useTabular = Boolean(tabular || mono)

  return (
    <Badge
      variant="success-light"
      radius="full"
      size={size}
      data-variant-id="badge-var4"
      className={cn(
        'border-[var(--status-success-border)] bg-[var(--status-success-tint)] px-2.5 py-0.5 font-semibold text-[#065F46]',
        useTabular && 'font-tabular',
        className
      )}
      {...props}
    >
      {dot ? (
        <BadgeDot colorClass="bg-[var(--status-success)]" pulse={pulseDot} />
      ) : null}
      {icon ? (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </Badge>
  )
}

export interface BadgeVar5Props extends React.ComponentPropsWithoutRef<'span'> {
  /** Nomor polisi kendaraan (alternatif dari `children`). */
  nopol?: string
  /** `default` untuk header/kartu kendaraan; `sm` untuk ringkasan settlement & e-SKKP. */
  size?: 'sm' | 'default'
}

/**
 * `badge-var5` (`NopolPlateBadge`) — Lencana pelat nomor kendaraan (TNKB) berlatar gelap
 * dengan tipografi Inter tabular-nums konsisten di seluruh layar front-office.
 */
export function BadgeVar5({
  nopol,
  children,
  size = 'default',
  className,
  ...props
}: BadgeVar5Props) {
  return (
    <span
      data-variant-id="badge-var5"
      className={cn(
        'inline-flex shrink-0 items-center bg-[#020617] font-tabular font-bold tracking-[0.06em] text-white',
        size === 'sm'
          ? 'rounded-[6px] px-2 py-0.5 text-[11px]'
          : 'rounded-[var(--jss-radius-sm)] px-2.5 py-1 text-xs',
        className
      )}
      {...props}
    >
      {children ?? nopol}
    </span>
  )
}

export const NopolPlateBadge = BadgeVar5
