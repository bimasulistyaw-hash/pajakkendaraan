import * as React from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { DsVariantMeta } from './ButtonVariants'

export type InputVariantId = 'input-var1' | 'input-var2'

export const INPUT_VARIANT_META: readonly DsVariantMeta<InputVariantId>[] = [
  {
    id: 'input-var1',
    name: 'Vehicle Search Input',
    category: 'Inputs',
    reuiBase: 'Input (base-nova)',
    usedInScreens: ['Layar 1 (Beranda)', 'Daftar Kendaraan', 'Riwayat Transaksi'],
    description:
      'Kolom pencarian nomor polisi dan nama kendaraan dengan ikon kaca pembesar, target sentuh >=44px, tombol hapus cepat, dan ring fokus JSS.',
  },
  {
    id: 'input-var2',
    name: 'Inline Select Filter',
    category: 'Inputs',
    reuiBase: 'Select (base-nova · @reui/c-select-13)',
    usedInScreens: ['Riwayat Transaksi (#/history)', 'Daftar Kendaraan (#/daftar-kendaraan)'],
    description:
      'Dropdown pemilih filter inline (tahun pajak atau jenis kendaraan Roda 2/Roda 4) berbasis komponen resmi @reui Select dengan tinggi selaras >=50px.',
  },
] as const

export interface InputVar1Props
  extends Omit<
    React.ComponentProps<'input'>,
    'value' | 'onChange' | 'type'
  > {
  value: string
  onValueChange: (nextValue: string) => void
  label?: string
  clearLabel?: string
  containerClassName?: string
}

/**
 * `input-var1` — Kolom pencarian nomor kendaraan beranda JSS PKB berbasis `@base-ui/react` `Input`.
 * Memenuhi aksesibilitas WCAG (label tersembunyi, focus-visible ring, target sentuh >=44px).
 */
export function InputVar1({
  value,
  onValueChange,
  label = 'Cari nomor polisi atau kendaraan',
  clearLabel = 'Hapus pencarian kendaraan',
  placeholder = 'Cari No Kendaraan…',
  id,
  className,
  containerClassName,
  disabled,
  ...props
}: InputVar1Props) {
  const generatedId = React.useId()
  const inputId = id ?? generatedId
  const hasValue = value.length > 0

  return (
    <div
      data-variant-id="input-var1"
      className={cn('relative w-full min-w-0', containerClassName)}
    >
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>

      <Search
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-[var(--ink-muted)]"
        aria-hidden="true"
      />

      <Input
        id={inputId}
        type="search"
        value={value}
        disabled={disabled}
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        onChange={(event) => onValueChange(event.target.value)}
        className={cn(
          'min-h-[50px] sm:min-h-[52px] h-auto w-full rounded-[var(--jss-radius-md)] border border-[var(--border-strong)] bg-[var(--surface-card)]',
          'py-3 pl-11 sm:pl-12 text-sm font-normal text-[var(--ink-primary)] shadow-none md:text-sm',
          hasValue ? 'pr-12' : 'pr-4',
          'placeholder:text-[var(--ink-muted)]',
          'transition-[border-color,box-shadow] duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
          'hover:border-[var(--ink-muted)]/60',
          'focus-visible:border-[var(--brand-primary)] focus-visible:ring-3 focus-visible:ring-[var(--brand-primary)]/15',
          '[&::-webkit-search-cancel-button]:hidden',
          className
        )}
        {...props}
      />

      {hasValue && !disabled ? (
        <button
          type="button"
          onClick={() => onValueChange('')}
          aria-label={clearLabel}
          title={clearLabel}
          className={cn(
            'absolute top-1/2 right-1.5 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-[var(--jss-radius-sm)]',
            'text-[var(--ink-muted)] transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
            'hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]'
          )}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* input-var2: Inline Select Filter (@reui/c-select-13 inline pattern)        */
/* -------------------------------------------------------------------------- */

export interface SelectFilterOption {
  label: string
  value: string
}

/** Alias kompatibilitas untuk opsi filter tahun pada `InputVar2`. */
export type YearFilterOption = SelectFilterOption

export interface InputVar2Props {
  value: string
  onValueChange: (nextValue: string) => void
  options: readonly SelectFilterOption[]
  label?: string
  placeholder?: string
  disabled?: boolean
  className?: string
}

/**
 * `input-var2` — Pemilih filter inline berbasis `@reui` `Select` (`@reui/c-select-13`).
 * Diselaraskan tinggi dan radiusnya dengan `input-var1` agar tampil rapi berdampingan.
 */
export function InputVar2({
  value,
  onValueChange,
  options,
  label = 'Filter data',
  placeholder = 'Semua',
  disabled = false,
  className,
}: InputVar2Props) {
  const mutableItems = React.useMemo(
    () => options.map((opt) => ({ label: opt.label, value: opt.value })),
    [options],
  )

  return (
    <div data-variant-id="input-var2" className={cn('min-w-0', className)}>
      <Select
        items={mutableItems}
        value={value}
        disabled={disabled}
        onValueChange={(next) => {
          if (typeof next === 'string') {
            onValueChange(next)
          }
        }}
      >
        <SelectTrigger
          aria-label={label}
          className={cn(
            'min-h-[50px] sm:min-h-[52px] h-auto w-full rounded-[var(--jss-radius-md)] border border-[var(--border-strong)] bg-[var(--surface-card)]',
            'px-3 py-3 sm:px-3.5 font-tabular text-sm font-medium text-[var(--ink-primary)] shadow-none',
            'transition-[border-color,box-shadow] duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
            'hover:border-[var(--ink-muted)]/60',
            'focus-visible:border-[var(--brand-primary)] focus-visible:ring-3 focus-visible:ring-[var(--brand-primary)]/15'
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent
          align="end"
          alignItemWithTrigger={false}
          className="min-w-[152px] rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] p-1 jss-card-elevation"
        >
          <SelectGroup>
            {mutableItems.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                className="min-h-10 cursor-pointer rounded-[var(--jss-radius-sm)] font-tabular text-sm font-medium text-[var(--ink-primary)] focus:bg-[var(--brand-tint)] focus:text-[var(--brand-deep)]"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}
