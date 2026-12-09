import * as React from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type DsVariantCategory =
  | 'Buttons'
  | 'Inputs'
  | 'Badges'
  | 'Alerts'
  | 'Tables'
  | 'Dialogs'
  | 'Cards'

export interface DsVariantMeta<TId extends string = string> {
  readonly id: TId
  readonly name: string
  readonly category: DsVariantCategory
  readonly reuiBase: string
  readonly usedInScreens: readonly string[]
  readonly description: string
}

export type ButtonVariantId = 'btn-var1' | 'btn-var2' | 'btn-var3'

export const BUTTON_VARIANT_META: readonly DsVariantMeta<ButtonVariantId>[] = [
  {
    id: 'btn-var1',
    name: 'JSS Primary Gradient CTA',
    category: 'Buttons',
    reuiBase: 'Button (base-nova)',
    usedInScreens: ['Layar 2', 'Layar 3', 'Layar 5', 'Layar 6'],
    description:
      'Tombol aksi utama bergradien JSS dengan target sentuh minimum 44px, status loading aman anti-double-submit, dan elevasi merek.',
  },
  {
    id: 'btn-var2',
    name: 'Secondary / Neutral Action',
    category: 'Buttons',
    reuiBase: 'Button (outline / base-nova)',
    usedInScreens: ['Layar 2', 'Layar 4', 'Layar 5', 'Layar 6'],
    description:
      'Tombol aksi sekunder netral atau bernada merek untuk Cek Status, Bukti e-SKKP, Bagikan, dan navigasi kembali.',
  },
  {
    id: 'btn-var3',
    name: 'Destructive / Cancel Action',
    category: 'Buttons',
    reuiBase: 'Button (destructive / base-nova)',
    usedInScreens: ['Layar 4', 'Dialog Konfirmasi'],
    description:
      'Tombol pembatalan kode billing atau aksi destruktif dengan varian tint halus maupun solid untuk konfirmasi modal.',
  },
] as const

interface SharedDsButtonProps
  extends Omit<React.ComponentProps<typeof Button>, 'variant'> {
  loading?: boolean
  loadingText?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  fullWidth?: boolean
}

export type BtnVar1Props = SharedDsButtonProps

/**
 * `btn-var1` — Tombol CTA utama bergradien JSS untuk aksi pembayaran QRIS dan pembukaan e-SKKP.
 * Mendukung lock otomatis saat `loading` agar mencegah klik ganda (*idempotency*).
 */
export function BtnVar1({
  children,
  className,
  disabled,
  loading = false,
  loadingText,
  leftIcon,
  rightIcon,
  fullWidth = false,
  type = 'button',
  ...props
}: BtnVar1Props) {
  const isDisabled = Boolean(disabled || loading)

  return (
    <Button
      type={type}
      variant="default"
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-variant-id="btn-var1"
      className={cn(
        'min-h-11 h-auto px-4 py-2.5 rounded-[var(--jss-radius-md)] border-0',
        'jss-gradient-cta jss-brand-elevation text-white font-bold text-sm tracking-[-0.01em]',
        'transition-[transform,opacity,box-shadow] duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
        'hover:opacity-95 active:scale-[0.99] disabled:opacity-60 disabled:shadow-none',
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2
          className="size-4 shrink-0 animate-spin text-[var(--accent-gold)]"
          aria-hidden="true"
        />
      ) : (
        leftIcon && (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {leftIcon}
          </span>
        )
      )}
      <span className="truncate">{loading && loadingText ? loadingText : children}</span>
      {!loading && rightIcon ? (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {rightIcon}
        </span>
      ) : null}
    </Button>
  )
}

export interface BtnVar2Props extends SharedDsButtonProps {
  /** `neutral` untuk tombol sekunder standar; `brand` untuk aksi bernada biru JSS (mis. Selesai / Bukti e-SKKP). */
  tone?: 'neutral' | 'brand'
}

/**
 * `btn-var2` — Tombol aksi sekunder / netral di atas `@reui` `Button` (`outline`).
 */
export function BtnVar2({
  children,
  className,
  disabled,
  loading = false,
  loadingText,
  leftIcon,
  rightIcon,
  fullWidth = false,
  tone = 'neutral',
  type = 'button',
  ...props
}: BtnVar2Props) {
  const isDisabled = Boolean(disabled || loading)

  return (
    <Button
      type={type}
      variant="outline"
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-variant-id="btn-var2"
      className={cn(
        'min-h-11 h-auto px-4 py-2.5 rounded-[var(--jss-radius-md)] font-semibold text-sm',
        'transition-[background-color,border-color,color,transform] duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
        tone === 'neutral'
          ? 'border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] hover:border-[var(--border-strong)]'
          : 'border-[color-mix(in_srgb,var(--brand-primary)_26%,transparent)] bg-[var(--brand-tint)] text-[var(--brand-deep)] hover:bg-[color-mix(in_srgb,var(--brand-primary)_14%,transparent)]',
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon && (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {leftIcon}
          </span>
        )
      )}
      <span className="truncate">{loading && loadingText ? loadingText : children}</span>
      {!loading && rightIcon ? (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {rightIcon}
        </span>
      ) : null}
    </Button>
  )
}

export interface BtnVar3Props extends SharedDsButtonProps {
  /** `tint` untuk tombol batal di halaman QRIS; `solid` untuk konfirmasi destruktif di dialog. */
  emphasis?: 'tint' | 'solid'
}

/**
 * `btn-var3` — Tombol pembatalan / aksi destruktif di atas `@reui` `Button` (`destructive`).
 */
export function BtnVar3({
  children,
  className,
  disabled,
  loading = false,
  loadingText,
  leftIcon,
  rightIcon,
  fullWidth = false,
  emphasis = 'tint',
  type = 'button',
  ...props
}: BtnVar3Props) {
  const isDisabled = Boolean(disabled || loading)

  return (
    <Button
      type={type}
      variant="destructive"
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-variant-id="btn-var3"
      className={cn(
        'min-h-11 h-auto px-4 py-2.5 rounded-[var(--jss-radius-md)] font-semibold text-sm',
        'transition-[background-color,border-color,color,transform] duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
        emphasis === 'tint'
          ? 'border-[var(--status-danger-border)] bg-[var(--status-danger-tint)] text-[#9F1239] hover:bg-rose-100/90'
          : 'border-transparent bg-[var(--status-danger)] text-white hover:bg-[#BE123C]',
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon && (
          <span className="inline-flex shrink-0 items-center" aria-hidden="true">
            {leftIcon}
          </span>
        )
      )}
      <span className="truncate">{loading && loadingText ? loadingText : children}</span>
      {!loading && rightIcon ? (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {rightIcon}
        </span>
      ) : null}
    </Button>
  )
}
