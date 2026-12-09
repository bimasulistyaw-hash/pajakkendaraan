import type { ReactNode } from 'react'
import {
  APP_CONTAINER_WIDTH_CLASS,
  AppHeaderBar,
  type AppHeaderBarProps,
  type AppHeaderLayoutMode,
} from '@/components/shared/AppHeaderBar'
import { cn } from '@/lib/utils'

export type AppShellLayoutMode = AppHeaderLayoutMode

export interface AppShellProps {
  children: ReactNode
  /**
   * Mode lebar adaptif:
   * - `compact` (`max-w-xl`): Beranda PKB (sempit seperti mobile, nyaman di desktop)
   * - `wide` (`max-w-5xl`): Daftar kendaraan, riwayat, tahun pajak, rincian billing
   * - `focused` (`max-w-lg`): Layar 4–6 (QRIS, pembayaran sukses, dokumen e-SKKP)
   */
  layoutMode?: AppShellLayoutMode
  /** Konfigurasi props untuk `AppHeaderBar` di bagian atas shell. */
  headerProps?: Omit<AppHeaderBarProps, 'layoutMode'>
  /** Slot opsional untuk merender `DevInspectorSheet` di dalam shell. */
  inspectorSlot?: ReactNode
  /** Menampilkan atau menyembunyikan footer warga (`.no-print`). Default: `true`. */
  showFooter?: boolean
  className?: string
  mainClassName?: string
}

/**
 * Shell responsif untuk layar front-office warga PKB JSS.
 * Footer warga bersih dari tautan pengembang (`#/erd`, `#/design-system`, maupun pemicu Inspector).
 */
export function AppShell({
  children,
  layoutMode = 'compact',
  headerProps,
  inspectorSlot,
  showFooter = true,
  className,
  mainClassName,
}: AppShellProps) {
  const containerWidthClass = APP_CONTAINER_WIDTH_CLASS[layoutMode]
  const isHomeHeader = headerProps?.variant === 'home'

  return (
    <div
      className={cn(
        'flex min-h-dvh flex-col bg-[var(--surface-base)] text-[var(--ink-primary)] print:min-h-0 print:bg-white',
        className,
      )}
    >
      <AppHeaderBar layoutMode={layoutMode} {...headerProps} />

      <main
        className={cn(
          'mx-auto w-full min-w-0 flex-1 jss-page-px jss-page-py print:max-w-none print:p-0',
          containerWidthClass,
          mainClassName,
        )}
      >
        {children}
      </main>

      {showFooter ? (
        <footer
          className={cn(
            'no-print mx-auto w-full jss-page-px pt-2 pb-[var(--jss-page-py)] text-center',
            containerWidthClass,
          )}
        >
          <div
            className={cn(
              isHomeHeader
                ? 'pt-4'
                : 'border-t border-[var(--border-default)]/80 pt-4',
            )}
          >
            <p className="mx-auto max-w-[18rem] text-[11px] font-medium leading-relaxed text-[var(--ink-muted)] sm:max-w-none">
              2025 © Dinas Komunikasi Informatika dan Persandian Kota Yogyakarta
            </p>
            <p className="mt-2 text-[11px] font-medium text-[var(--ink-muted)]">
              Jogja Smart Service
            </p>
          </div>
        </footer>
      ) : null}

      {inspectorSlot}
    </div>
  )
}
