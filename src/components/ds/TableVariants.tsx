import * as React from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn, formatRupiah } from '@/lib/utils'
import type { BillingDetailResponse, EskkpDocumentData } from '@/types/pkb'
import { BadgeVar4 } from './BadgeVariants'
import type { DsVariantMeta } from './ButtonVariants'

export type TableVariantId = 'table-var1' | 'table-var2'

export const TABLE_VARIANT_META: readonly DsVariantMeta<TableVariantId>[] = [
  {
    id: 'table-var1',
    name: 'Financial Breakdown Summary Table',
    category: 'Tables',
    reuiBase: 'Table (base-nova) + badge-var4',
    usedInScreens: ['Layar 3'],
    description:
      'Tabel ringkasan rincian tagihan resmi Samsat DIY (PKB Pokok, SWDKLLJ, PNBP, Denda Keterlambatan, dan Total Dilunasi) dengan angka Inter tabular-nums.',
  },
  {
    id: 'table-var2',
    name: 'Official 4-Column e-SKKP Table',
    category: 'Tables',
    reuiBase: 'Table (base-nova)',
    usedInScreens: ['Layar 6'],
    description:
      'Tabel resmi 4 kolom dokumen digital e-SKKP (Komponen, Pokok, Denda, Jumlah) beserta baris TOTAL PELUNASAN SAH yang ramah cetak (@media print).',
  },
] as const

export interface TableVar1Row {
  id: string
  label: string
  amount: number
  formattedAmount?: string
  tone?: 'default' | 'muted' | 'danger' | 'success'
}

export interface TableVar1Props {
  /** Respons DTO langsung dari `GET /api/v2/pajak/detail`. */
  detail?: BillingDetailResponse
  /** Baris kustom opsional (menimpa baris turunan dari `detail`). */
  rows?: readonly TableVar1Row[]
  /** Nominal total kustom opsional (menimpa `detail.total_akumulasi`). */
  totalAmount?: number
  headerTitle?: string
  headerBadgeText?: string
  showHeader?: boolean
  showFooter?: boolean
  totalLabel?: string
  totalSubLabel?: string
  className?: string
}

/**
 * Membangun 4 baris rincian tagihan resmi dari DTO `BillingDetailResponse`.
 */
export function buildTableVar1Rows(detail: BillingDetailResponse): TableVar1Row[] {
  const hasDenda = detail.denda_akumulasi > 0

  return [
    {
      id: 'pkb-pokok',
      label: 'PKB Pokok (Pajak Kendaraan)',
      amount: detail.pkb_pokok,
      formattedAmount: formatRupiah(detail.pkb_pokok),
      tone: 'default',
    },
    {
      id: 'swdkllj-pokok',
      label: 'SWDKLLJ (Jasa Raharja)',
      amount: detail.swdkllj_pokok,
      formattedAmount: formatRupiah(detail.swdkllj_pokok),
      tone: 'default',
    },
    {
      id: 'pnbp',
      label: 'PNBP Pengesahan STNK',
      amount: detail.pnbp,
      formattedAmount: formatRupiah(detail.pnbp),
      tone: detail.pnbp > 0 ? 'default' : 'muted',
    },
    {
      id: 'denda',
      label: 'Denda Keterlambatan',
      amount: detail.denda_akumulasi,
      formattedAmount: formatRupiah(detail.denda_akumulasi),
      tone: hasDenda ? 'danger' : 'muted',
    },
  ]
}

const DEFAULT_TABLE_VAR1_ROWS: readonly TableVar1Row[] = [
  {
    id: 'pkb-pokok',
    label: 'PKB Pokok (Pajak Kendaraan)',
    amount: 630000,
    formattedAmount: 'Rp 630.000',
    tone: 'default',
  },
  {
    id: 'swdkllj-pokok',
    label: 'SWDKLLJ (Jasa Raharja)',
    amount: 70000,
    formattedAmount: 'Rp 70.000',
    tone: 'default',
  },
  {
    id: 'pnbp',
    label: 'PNBP Pengesahan STNK',
    amount: 0,
    formattedAmount: 'Rp 0',
    tone: 'muted',
  },
  {
    id: 'denda',
    label: 'Denda Keterlambatan',
    amount: 50000,
    formattedAmount: 'Rp 50.000',
    tone: 'danger',
  },
]

function getRowAmountToneClass(tone: TableVar1Row['tone']): string {
  switch (tone) {
    case 'danger':
      return 'text-[#BE123C] font-semibold'
    case 'success':
      return 'text-[#065F46] font-semibold'
    case 'muted':
      return 'text-[var(--ink-muted)] font-medium'
    default:
      return 'text-[var(--ink-primary)] font-semibold'
  }
}

/**
 * `table-var1` — Tabel ringkasan rincian tagihan resmi untuk Layar 3.
 */
export function TableVar1({
  detail,
  rows,
  totalAmount,
  headerTitle = 'Rincian Tagihan Resmi',
  headerBadgeText = 'Validasi Biller Samsat',
  showHeader = true,
  showFooter = true,
  totalLabel = 'Total Tagihan Dilunasi',
  totalSubLabel = 'Bebas Biaya Admin Kanal JSS',
  className,
}: TableVar1Props) {
  const resolvedRows =
    rows ?? (detail ? buildTableVar1Rows(detail) : DEFAULT_TABLE_VAR1_ROWS)
  const resolvedTotal =
    totalAmount ??
    detail?.total_akumulasi ??
    resolvedRows.reduce((sum, row) => sum + row.amount, 0)

  return (
    <div
      data-variant-id="table-var1"
      className={cn(
        'overflow-hidden rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)]',
        className
      )}
    >
      {showHeader ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-default)] px-4 py-3">
          <h3 className="text-sm font-semibold tracking-tight text-[var(--ink-primary)]">
            {headerTitle}
          </h3>
          <BadgeVar4 size="sm" tabular dot={false}>
            {headerBadgeText}
          </BadgeVar4>
        </div>
      ) : null}

      <Table className="text-[13px]">
        <TableHeader className="sr-only">
          <TableRow>
            <TableHead>Komponen Tagihan</TableHead>
            <TableHead className="text-right">Nominal</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {resolvedRows.map((row) => (
            <TableRow
              key={row.id}
              className="border-[var(--border-default)]/75 hover:bg-[var(--surface-base)]/60"
            >
              <TableCell
                className={cn(
                  'px-4 py-3 whitespace-normal text-xs sm:text-[13px]',
                  row.tone === 'muted'
                    ? 'text-[var(--ink-muted)]'
                    : 'text-[var(--ink-secondary)]'
                )}
              >
                {row.label}
              </TableCell>
              <TableCell
                className={cn(
                  'px-4 py-3 text-right font-tabular text-xs whitespace-nowrap tracking-normal sm:text-[13px]',
                  getRowAmountToneClass(row.tone)
                )}
              >
                {row.formattedAmount ?? formatRupiah(row.amount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        {showFooter ? (
          <TableFooter className="border-t border-[var(--border-default)] bg-[var(--surface-base)]">
            <TableRow className="hover:bg-transparent">
              <TableCell className="px-4 py-3 whitespace-normal">
                <span className="block text-xs font-semibold leading-snug text-[var(--ink-primary)] sm:text-[13px]">
                  {totalLabel}
                </span>
                <span className="mt-0.5 block text-[11px] font-normal text-[var(--ink-muted)]">
                  {totalSubLabel}
                </span>
              </TableCell>
              <TableCell className="px-4 py-3 text-right align-middle whitespace-nowrap">
                <span className="font-tabular text-base font-bold tracking-[-0.015em] text-[var(--brand-primary)] sm:text-lg">
                  {formatRupiah(resolvedTotal)}
                </span>
              </TableCell>
            </TableRow>
          </TableFooter>
        ) : null}
      </Table>
    </div>
  )
}

export interface TableVar2Row {
  id: string
  komponen: string
  pokok: number
  denda: number
  jumlah?: number
}

export interface TableVar2Props {
  /** Data dokumen e-SKKP untuk Layar 6 (transaksi settled maupun arsip). */
  document?: EskkpDocumentData
  /** Baris kustom opsional untuk pratinjau atau perluasan komponen. */
  rows?: readonly TableVar2Row[]
  totalBayar?: number
  totalLabel?: string
  className?: string
}

/**
 * Membangun 3 baris komponen resmi e-SKKP dari `EskkpDocumentData`.
 */
export function buildTableVar2Rows(doc: EskkpDocumentData): TableVar2Row[] {
  return [
    {
      id: 'pkb',
      komponen: '1. PKB (Pajak Kendaraan)',
      pokok: doc.pkb_pokok,
      denda: doc.pkb_denda,
      jumlah: doc.pkb_pokok + doc.pkb_denda,
    },
    {
      id: 'swdkllj',
      komponen: '2. SWDKLLJ (Jasa Raharja)',
      pokok: doc.swdkllj_pokok,
      denda: doc.swdkllj_denda,
      jumlah: doc.swdkllj_pokok + doc.swdkllj_denda,
    },
    {
      id: 'pnbp',
      komponen: '3. PNBP Pengesahan STNK',
      pokok: doc.pnbp_pokok,
      denda: doc.pnbp_denda,
      jumlah: doc.pnbp_pokok + doc.pnbp_denda,
    },
  ]
}

const DEFAULT_TABLE_VAR2_ROWS: readonly TableVar2Row[] = [
  {
    id: 'pkb',
    komponen: '1. PKB (Pajak Kendaraan)',
    pokok: 630000,
    denda: 40000,
    jumlah: 670000,
  },
  {
    id: 'swdkllj',
    komponen: '2. SWDKLLJ (Jasa Raharja)',
    pokok: 70000,
    denda: 10000,
    jumlah: 80000,
  },
  {
    id: 'pnbp',
    komponen: '3. PNBP Pengesahan STNK',
    pokok: 0,
    denda: 0,
    jumlah: 0,
  },
]

/**
 * `table-var2` — Tabel rincian resmi 4 kolom pada dokumen e-SKKP (Layar 6), siap cetak `@media print`.
 */
export function TableVar2({
  document,
  rows,
  totalBayar,
  totalLabel = 'TOTAL PELUNASAN SAH',
  className,
}: TableVar2Props) {
  const resolvedRows =
    rows ?? (document ? buildTableVar2Rows(document) : DEFAULT_TABLE_VAR2_ROWS)
  const resolvedTotal =
    totalBayar ??
    document?.total_bayar ??
    resolvedRows.reduce((sum, row) => sum + (row.jumlah ?? row.pokok + row.denda), 0)

  return (
    <div
      data-variant-id="table-var2"
      className={cn(
        'rounded-[var(--jss-radius-sm)] border border-[var(--border-default)] bg-[var(--surface-card)] overflow-hidden',
        'print:border-[var(--border-strong)] break-inside-avoid',
        className
      )}
    >
      <Table className="w-full text-[10.5px] sm:text-xs">
        <TableHeader className="border-b border-[var(--border-default)] bg-[var(--surface-base)] print:bg-slate-100">
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-9 px-2 py-2 sm:px-2.5 text-left font-semibold text-[var(--ink-primary)] whitespace-normal">
              Komponen Penerimaan
            </TableHead>
            <TableHead className="h-9 px-1.5 py-2 sm:px-2.5 text-right font-semibold text-[var(--ink-primary)]">
              Pokok
            </TableHead>
            <TableHead className="h-9 px-1.5 py-2 sm:px-2.5 text-right font-semibold text-[var(--ink-primary)]">
              Denda
            </TableHead>
            <TableHead className="h-9 px-2 py-2 sm:px-2.5 text-right font-semibold text-[var(--ink-primary)]">
              Jumlah
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {resolvedRows.map((row) => {
            const jumlah = row.jumlah ?? row.pokok + row.denda
            const isMutedRow = row.pokok === 0 && row.denda === 0 && jumlah === 0

            return (
              <TableRow
                key={row.id}
                className="border-[var(--border-default)]/70 hover:bg-[var(--surface-base)]"
              >
                <TableCell className="px-2 py-2 sm:px-2.5 font-medium text-[var(--ink-primary)] whitespace-normal">
                  {row.komponen}
                </TableCell>
                <TableCell
                  className={cn(
                    'px-1.5 py-2 sm:px-2.5 text-right font-tabular whitespace-nowrap',
                    isMutedRow ? 'text-[var(--ink-muted)]' : 'text-[var(--ink-secondary)]'
                  )}
                >
                  {formatRupiah(row.pokok)}
                </TableCell>
                <TableCell
                  className={cn(
                    'px-1.5 py-2 sm:px-2.5 text-right font-tabular whitespace-nowrap',
                    row.denda > 0
                      ? 'text-[#BE123C] font-semibold'
                      : 'text-[var(--ink-muted)]'
                  )}
                >
                  {formatRupiah(row.denda)}
                </TableCell>
                <TableCell
                  className={cn(
                    'px-2 py-2 sm:px-2.5 text-right font-tabular font-semibold whitespace-nowrap',
                    isMutedRow ? 'text-[var(--ink-muted)]' : 'text-[var(--ink-primary)]'
                  )}
                >
                  {formatRupiah(jumlah)}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
        <TableFooter className="border-t border-[var(--border-default)] bg-[var(--surface-base)] print:bg-slate-50">
          <TableRow className="hover:bg-transparent">
            <TableCell
              colSpan={3}
              className="px-2 py-2.5 sm:px-2.5 text-right font-bold tracking-normal text-[var(--ink-primary)] whitespace-normal"
            >
              {totalLabel}
            </TableCell>
            <TableCell className="px-2 py-2.5 sm:px-2.5 text-right font-tabular text-[11px] sm:text-[13px] font-bold text-[var(--brand-primary)] whitespace-nowrap">
              {formatRupiah(resolvedTotal)}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}
