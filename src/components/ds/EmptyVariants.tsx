import * as React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { cn } from '@/lib/utils'
import type { DsVariantMeta } from './ButtonVariants'

export type EmptyVariantId = 'empty-var1'

export const EMPTY_VARIANT_META: readonly DsVariantMeta<EmptyVariantId>[] = [
  {
    id: 'empty-var1',
    name: 'Stacked-Cards Empty State',
    category: 'Cards',
    reuiBase: 'Empty (@reui/c-empty-15) + Card (base-nova)',
    usedInScreens: [
      'Layar 1 (Beranda)',
      'Daftar Kendaraan (#/daftar-kendaraan)',
      'Riwayat Transaksi (#/history)',
    ],
    description:
      'Keadaan kosong terstandar berbasis @reui/c-empty-15 dengan ilustrasi kartu bertumpuk bernuansa JSS, judul ringkas, deskripsi, dan slot aksi opsional untuk hasil filter kosong atau daftar kosong.',
  },
] as const

export interface EmptyVar1Props {
  title?: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  className?: string
  ariaLive?: 'polite' | 'off' | 'assertive'
}

function StackedCardsIllustration() {
  return (
    <div className="relative h-24 w-52 select-none" aria-hidden="true">
      {/* Back card */}
      <div className="absolute inset-x-6 top-0 h-6 rounded-t-[var(--jss-radius-sm)] border border-[var(--border-default)]/70 bg-[var(--surface-subtle)]/75" />
      {/* Middle card */}
      <div className="absolute inset-x-3 top-3 h-6 rounded-t-[var(--jss-radius-sm)] border border-[var(--border-default)] bg-[var(--surface-subtle)]" />
      {/* Front card */}
      <div className="absolute inset-x-0 top-6 flex h-16 items-center gap-3 rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] px-4">
        <div className="size-8 shrink-0 rounded-[var(--jss-radius-sm)] border border-[color-mix(in_srgb,var(--brand-primary)_18%,transparent)] bg-[var(--brand-tint)]" />
        <div className="flex flex-1 flex-col gap-1.5">
          <div className="h-2.5 w-3/4 rounded-full bg-[var(--surface-subtle)]" />
          <div className="h-2 w-1/2 rounded-full bg-[var(--border-default)]/80" />
        </div>
      </div>
      {/* Fade overlay */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-linear-to-b from-[var(--surface-card)]/0 via-[var(--surface-card)]/70 to-[var(--surface-card)]" />
    </div>
  )
}

/**
 * `empty-var1` — Empty State Card berbasis `@reui/c-empty-15` untuk hasil pencarian/filter kosong
 * maupun daftar kendaraan/riwayat kosong dengan slot aksi pemulihan opsional.
 */
export function EmptyVar1({
  title = 'Belum ada data ditemukan',
  description = 'Tidak ada data yang sesuai saat ini. Coba ubah kata kunci pencarian atau reset filter aktif.',
  actions,
  className,
  ariaLive = 'polite',
}: EmptyVar1Props) {
  return (
    <Card
      data-variant-id="empty-var1"
      aria-live={ariaLive}
      className={cn(
        'gap-0 rounded-[var(--jss-radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] py-0 ring-0',
        className
      )}
    >
      <CardContent className="p-0">
        <Empty className="border-0 px-5 py-10 sm:px-6 sm:py-12">
          <EmptyHeader>
            <EmptyMedia className="mb-1">
              <StackedCardsIllustration />
            </EmptyMedia>
            <EmptyTitle className="text-sm font-bold leading-snug text-[var(--ink-primary)] sm:text-[15px]">
              {title}
            </EmptyTitle>
            <EmptyDescription className="max-w-[42ch] text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-[13px]">
              {description}
            </EmptyDescription>
          </EmptyHeader>
          {actions ? (
            <EmptyContent className="mt-1 flex-row flex-wrap items-center justify-center gap-2.5">
              {actions}
            </EmptyContent>
          ) : null}
        </Empty>
      </CardContent>
    </Card>
  )
}
