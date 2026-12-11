import { useEffect, useRef, type ReactElement, type ReactNode } from 'react'
import { Bell, ChevronLeft } from 'lucide-react'
import { BRAND_ASSETS, pemdaEmblemUrl } from '@/assets/brand'
import { BadgeVar1 } from '@/components/ds/BadgeVariants'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type AppHeaderLayoutMode = 'compact' | 'wide' | 'focused'
export type AppHeaderVariant = 'subpage' | 'home'

/**
 * Pemetaan lebar kontainer adaptif lintas header, main, dan footer:
 * - `compact` (`max-w-xl`): Beranda JSS PKB — menjaga lebar tetap sempit seperti mobile namun lega di desktop
 * - `focused` (`max-w-lg`): Layar fokus transaksi (QRIS, Pembayaran Berhasil, e-SKKP)
 * - `wide` (`max-w-5xl`): Daftar kendaraan, riwayat transaksi, pilih tahun pajak, rincian billing
 */
export const APP_CONTAINER_WIDTH_CLASS: Record<AppHeaderLayoutMode, string> = {
  compact: 'max-w-xl',
  focused: 'max-w-lg',
  wide: 'max-w-5xl',
}

export interface AppHeaderBarProps {
  /** Mode tampilan header: `home` untuk hero beranda sesuai Figma, `subpage` untuk layar transaksi. */
  variant?: AppHeaderVariant
  /** Judul utama layanan pada top bar JSS. Default: `"Pajak Kendaraan (PKB)"`. */
  title?: string
  /** Subjudul layanan pada top bar JSS. Default: `"Jogja Smart Service · Pemda DIY"`. */
  subtitle?: string
  /** Nama warga yang disapa pada mode `home`. */
  greetingName?: string
  /** Label sapaan di atas nama warga pada mode `home`. */
  greetingPrefix?: string
  /** Inisial warga pada tombol avatar bulat kanan atas mode `home`. Default: `"DP"`. */
  avatarInitials?: string
  /** Handler saat tombol avatar profil pada mode `home` ditekan. */
  onOpenProfile?: () => void
  /** Pembungkus opsional untuk menautkan popover profil tepat di bawah tombol avatar `home`. */
  renderProfileTrigger?: (button: ReactElement) => ReactNode
  /** Jumlah notifikasi belum dibaca pada ikon bel mode `home`. */
  notificationCount?: number
  /** Rute tujuan ikon bel pada mode `home`. */
  notificationsHref?: string
  /** Memindahkan fokus ke judul setelah navigasi ke subhalaman. */
  focusTitle?: boolean
  /** Handler tombol Kembali; jika disediakan, tombol Kembali tampil otomatis (kecuali `showBack={false}`). */
  onBack?: () => void
  /** Mengatur visibilitas tombol Kembali secara eksplisit. */
  showBack?: boolean
  /** Label aksesibilitas & tooltip tombol Kembali. */
  backLabel?: string
  /** Teks lencana kanal pembayaran di sisi kanan header. Default: `"QRIS BPD DIY"`. */
  badgeLabel?: string
  /** Menampilkan/menyembunyikan lencana `BadgeVar1` default (nonaktif secara bawaan pada header sub-halaman Figma). */
  showBadge?: boolean
  /** Slot tambahan opsional di sisi kanan header. */
  rightSlot?: ReactNode
  /** Menyelaraskan lebar konten header dengan `AppShell` (`compact` = `max-w-xl`, `focused` = `max-w-lg`, `wide` = `max-w-5xl`). */
  layoutMode?: AppHeaderLayoutMode
  className?: string
}

/**
 * Top bar navigasi front-office layanan PKB Jogja Smart Service.
 * Mendukung dua varian:
 * - `home`: Header bersih di atas canvas `#F8FAFC` sesuai Figma (sapaan warga, bel notifikasi, & tombol avatar profil)
 * - `subpage`: Header bersih seragam untuk seluruh sub-halaman non-beranda sesuai Figma (tombol kembali berbingkai halus + judul & subjudul di atas `#F8FAFC`)
 */
export function AppHeaderBar({
  variant = 'subpage',
  title = 'Pajak Kendaraan (PKB)',
  subtitle = 'Jogja Smart Service · Pemda DIY',
  greetingName = 'Raden Mas Danang P.',
  greetingPrefix = 'Selamat Datang,',
  avatarInitials = 'DP',
  onOpenProfile,
  renderProfileTrigger,
  notificationCount = 0,
  notificationsHref,
  focusTitle = false,
  onBack,
  showBack,
  backLabel = 'Kembali',
  badgeLabel = 'QRIS BPD DIY',
  showBadge = false,
  rightSlot,
  layoutMode = 'compact',
  className,
}: AppHeaderBarProps) {
  const shouldShowBack = showBack ?? Boolean(onBack)
  const containerWidthClass = APP_CONTAINER_WIDTH_CLASS[layoutMode]
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (focusTitle) titleRef.current?.focus({ preventScroll: true })
  }, [focusTitle])

  if (variant === 'home') {
    const badgeText = notificationCount > 9 ? '9+' : String(notificationCount)
    const notificationLabel =
      notificationCount > 0
        ? `Buka notifikasi (${notificationCount} belum dibaca)`
        : 'Buka notifikasi'

    return (
      <header
        className={cn(
          'no-print w-full bg-[var(--surface-base)] text-[var(--ink-primary)]',
          className,
        )}
      >
        <h1 className="sr-only">
          {title} — {subtitle}
        </h1>
        <div
          className={cn(
            'mx-auto flex w-full items-center justify-between gap-3 jss-page-px pt-[var(--jss-page-py)] pb-0',
            containerWidthClass,
          )}
        >
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-normal leading-[1.4] text-[var(--ink-secondary)] sm:text-sm">
              {greetingPrefix}
            </p>
            <p className="mt-0.5 truncate text-[18px] font-bold leading-[1.35] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[22px]">
              {greetingName}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <a
              href={notificationsHref}
              aria-label={notificationLabel}
              title={notificationLabel}
              className="relative inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full text-[var(--ink-primary)] transition-[background-color,transform] duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:bg-[var(--surface-subtle)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
            >
              <Bell className="size-5.5 stroke-[1.9]" aria-hidden="true" />
              {notificationCount > 0 ? (
                <span
                  aria-hidden="true"
                  className="font-tabular absolute top-1 right-1 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--status-danger)] px-1 text-[11px] font-bold leading-none text-white shadow-xs"
                >
                  {badgeText}
                </span>
              ) : null}
            </a>

            {(() => {
              const avatarButton = (
                <button
                  type="button"
                  onClick={renderProfileTrigger ? undefined : onOpenProfile}
                  aria-label={`Buka profil wajib pajak (${greetingName})`}
                  title={`Profil Wajib Pajak — ${greetingName}`}
                  className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2"
                >
                  <span className="grid size-10 place-items-center rounded-full bg-[var(--brand-bright)] text-center text-[15px] font-semibold leading-none tracking-normal text-white shadow-xs transition-[background-color,transform] duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:bg-[var(--brand-primary)] active:scale-95 sm:size-11">
                    {avatarInitials}
                  </span>
                </button>
              )
              return renderProfileTrigger ? renderProfileTrigger(avatarButton) : avatarButton
            })()}
          </div>
        </div>
      </header>
    )
  }

  return (
    <header
      className={cn(
        'no-print w-full bg-[var(--surface-base)] text-[var(--ink-primary)]',
        className,
      )}
    >
      <div
        className={cn(
          'mx-auto flex w-full items-center justify-between gap-3 jss-page-px pt-[var(--jss-page-py)] pb-0',
          containerWidthClass,
        )}
      >
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {shouldShowBack ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onBack}
              aria-label={backLabel}
              title={backLabel}
              className="group/back -ml-1 min-h-11 min-w-11 shrink-0 rounded-[var(--jss-radius-sm)] bg-transparent p-0 text-[var(--ink-primary)] hover:bg-transparent focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
            >
              <span className="inline-flex size-9 items-center justify-center rounded-[var(--jss-radius-sm)] border border-[var(--border-default)] bg-[var(--surface-base)] transition-[background-color,border-color,transform] duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] group-hover/back:border-[var(--border-strong)] group-hover/back:bg-[var(--surface-card)] group-active/back:scale-95">
                <ChevronLeft className="size-5 stroke-[1.9]" aria-hidden="true" />
              </span>
            </Button>
          ) : (
            <div className="flex size-9 shrink-0 items-center justify-center rounded-[var(--jss-radius-sm)] border border-[var(--border-default)] bg-[var(--surface-card)] p-1">
              <img
                src={pemdaEmblemUrl}
                alt={BRAND_ASSETS.pemdaDiy.alt}
                width={BRAND_ASSETS.pemdaDiy.width}
                height={BRAND_ASSETS.pemdaDiy.height}
                loading="eager"
                decoding={BRAND_ASSETS.pemdaDiy.decoding}
                className="h-6 w-auto shrink-0 select-none object-contain"
              />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <h1 ref={titleRef} tabIndex={focusTitle ? -1 : undefined} className="truncate text-[18px] font-bold leading-[1.35] tracking-[-0.02em] text-[var(--ink-primary)]">
              {title}
            </h1>
            <p className="mt-0.5 truncate text-xs font-normal leading-[1.4] text-[var(--ink-secondary)]">
              {subtitle}
            </p>
          </div>
        </div>

        {(rightSlot || showBadge) && (
          <div className="flex shrink-0 items-center gap-2">
            {rightSlot}
            {showBadge ? (
              <BadgeVar1 tone="brand" dot size="sm" className="shrink-0 whitespace-nowrap">
                {badgeLabel}
              </BadgeVar1>
            ) : null}
          </div>
        )}
      </div>
    </header>
  )
}
