import * as React from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination'
import { cn } from '@/lib/utils'
import type { DsVariantMeta } from './ButtonVariants'

export type PaginationVariantId = 'pagination-var1'

export const PAGINATION_VARIANT_META: readonly DsVariantMeta<PaginationVariantId>[] = [
  {
    id: 'pagination-var1',
    name: 'Compact Page Navigator',
    category: 'Tables',
    reuiBase: 'Pagination (base-nova · @reui/c-pagination-2)',
    usedInScreens: ['Riwayat Transaksi (#/history)', 'Daftar Kendaraan (#/daftar-kendaraan)'],
    description:
      'Navigasi halaman tanpa label teks berbasis @reui/c-pagination-2 (maksimal 10 kartu per halaman) dengan penanda halaman aktif JSS dan angka tabular.',
  },
] as const

type PageToken = number | 'ellipsis-left' | 'ellipsis-right'

function buildPageTokens(currentPage: number, totalPages: number): PageToken[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const tokens: PageToken[] = [1]
  const start = Math.max(2, currentPage - 1)
  const end = Math.min(totalPages - 1, currentPage + 1)

  if (start > 2) {
    tokens.push('ellipsis-left')
  }

  for (let page = start; page <= end; page += 1) {
    tokens.push(page)
  }

  if (end < totalPages - 1) {
    tokens.push('ellipsis-right')
  }

  tokens.push(totalPages)
  return tokens
}

export interface PaginationVar1Props {
  currentPage: number
  totalPages: number
  onPageChange: (nextPage: number) => void
  className?: string
  ariaLabel?: string
}

/**
 * `pagination-var1` — Navigasi halaman ringkas berbasis `@reui/c-pagination-2` (tanpa label teks).
 * Aman untuk aplikasi SPA hash-routing karena menonaktifkan navigasi anchor bawaan.
 */
export function PaginationVar1({
  currentPage,
  totalPages,
  onPageChange,
  className,
  ariaLabel = 'Navigasi halaman riwayat transaksi',
}: PaginationVar1Props) {
  const safeTotalPages = Math.max(1, totalPages)
  const safeCurrentPage = Math.min(Math.max(1, currentPage), safeTotalPages)
  const isFirstPage = safeCurrentPage <= 1
  const isLastPage = safeCurrentPage >= safeTotalPages
  const pageTokens = React.useMemo(
    () => buildPageTokens(safeCurrentPage, safeTotalPages),
    [safeCurrentPage, safeTotalPages],
  )

  const handleSelectPage = (
    event: React.MouseEvent<HTMLAnchorElement>,
    nextPage: number,
  ) => {
    event.preventDefault()
    if (nextPage < 1 || nextPage > safeTotalPages || nextPage === safeCurrentPage) {
      return
    }
    onPageChange(nextPage)
  }

  return (
    <Pagination
      data-variant-id="pagination-var1"
      aria-label={ariaLabel}
      className={cn('pt-1', className)}
    >
      <PaginationContent className="gap-1">
        <PaginationItem>
          <PaginationLink
            href="#prev"
            aria-label="Halaman sebelumnya"
            aria-disabled={isFirstPage || undefined}
            tabIndex={isFirstPage ? -1 : undefined}
            size="icon"
            onClick={(event) => handleSelectPage(event, safeCurrentPage - 1)}
            className={cn(
              'size-10 rounded-[var(--jss-radius-sm)] text-[var(--ink-secondary)] sm:size-9',
              isFirstPage
                ? 'pointer-events-none opacity-40'
                : 'hover:bg-[var(--surface-card)] hover:text-[var(--ink-primary)]'
            )}
          >
            <ChevronLeftIcon className="size-4" aria-hidden="true" />
          </PaginationLink>
        </PaginationItem>

        {pageTokens.map((token) => {
          if (token === 'ellipsis-left' || token === 'ellipsis-right') {
            return (
              <PaginationItem key={token}>
                <PaginationEllipsis className="size-9 text-[var(--ink-muted)]" />
              </PaginationItem>
            )
          }

          const isActive = token === safeCurrentPage
          return (
            <PaginationItem key={token}>
              <PaginationLink
                href={`#page-${token}`}
                isActive={isActive}
                size="icon"
                aria-label={`Halaman ${token}`}
                onClick={(event) => handleSelectPage(event, token)}
                className={cn(
                  'size-10 rounded-[var(--jss-radius-sm)] font-tabular text-xs font-semibold sm:size-9',
                  isActive
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-tint)] text-[var(--brand-deep)] font-bold hover:bg-[var(--brand-tint)] hover:text-[var(--brand-deep)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-card)] hover:text-[var(--ink-primary)]'
                )}
              >
                {token}
              </PaginationLink>
            </PaginationItem>
          )
        })}

        <PaginationItem>
          <PaginationLink
            href="#next"
            aria-label="Halaman berikutnya"
            aria-disabled={isLastPage || undefined}
            tabIndex={isLastPage ? -1 : undefined}
            size="icon"
            onClick={(event) => handleSelectPage(event, safeCurrentPage + 1)}
            className={cn(
              'size-10 rounded-[var(--jss-radius-sm)] text-[var(--ink-secondary)] sm:size-9',
              isLastPage
                ? 'pointer-events-none opacity-40'
                : 'hover:bg-[var(--surface-card)] hover:text-[var(--ink-primary)]'
            )}
          >
            <ChevronRightIcon className="size-4" aria-hidden="true" />
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
