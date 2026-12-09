import * as React from 'react'
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Landmark,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import {
  BRAND_ASSETS,
  heroMascotUrl,
  pemdaEmblemUrl,
  qrisLogoUrl,
  vehicleCarIconUrl,
  vehicleMotorcycleIconUrl,
  vehicleMotorcycleOnDeepUrl,
} from '@/assets/brand'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  cn,
  formatRupiah,
  inferVehicleCategory,
  isMaskedNik,
  maskChassisOrEngine,
} from '@/lib/utils'
import type {
  CitizenProfile,
  EskkpDocumentData,
  PaidHistoryItem,
  UnpaidYearItem,
  VehicleCategory,
  VehicleSummary,
} from '@/types/pkb'
import {
  BadgeVar1,
  BadgeVar2,
  BadgeVar3,
  BadgeVar4,
  BadgeVar5,
} from './BadgeVariants'
import { BtnVar2, type DsVariantMeta } from './ButtonVariants'
import { TableVar2 } from './TableVariants'

export type CardVariantId =
  | 'card-var1'
  | 'card-var2'
  | 'card-var3'
  | 'card-var4'
  | 'card-var5'
  | 'card-var6'
  | 'card-var7'
  | 'card-var8'
  | 'card-var9'
  | 'card-var10'
  | 'card-var11'

export const CARD_VARIANT_META: readonly DsVariantMeta<CardVariantId>[] = [
  {
    id: 'card-var1',
    name: 'Vehicle Action Card',
    category: 'Cards',
    reuiBase: 'Card (base-nova) + Separator + badge-var2/3/4',
    usedInScreens: ['Layar 1 (Beranda)', 'Daftar Kendaraan'],
    description:
      'Kartu objek kendaraan selaras referensi Figma ber-ikon 3D (motor/mobil), nopol biru tebal, nominal kanan, indikator kepatuhan pajak ringan, jatuh tempo, dan navigasi ke tahun pajak.',
  },
  {
    id: 'card-var2',
    name: 'Citizen Profile Summary Card',
    category: 'Cards',
    reuiBase: 'Card (base-nova) + Avatar + badge-var4',
    usedInScreens: ['Layar 1'],
    description:
      'Kartu ringkasan profil wajib pajak SSO JSS dengan avatar inisial, lencana Terverifikasi, NIK tersamar UU PDP (347101******0002), dan unit portal layanan.',
  },
  {
    id: 'card-var3',
    name: 'Tax Year Unpaid Card (FIFO)',
    category: 'Cards',
    reuiBase: 'Card (base-nova) + Separator + badge-var2/3',
    usedInScreens: ['Layar 2'],
    description:
      'Kartu tagihan tahunan belum lunas berurutan FIFO tanpa checkbox satuan, merinci jatuh tempo, pokok PKB + SWDKLLJ, rincian denda keterlambatan, dan subtotal tahun.',
  },
  {
    id: 'card-var4',
    name: 'Paid Archive History Card',
    category: 'Cards',
    reuiBase: 'Card (base-nova) + Separator + badge-var4 + btn-var2',
    usedInScreens: ['Layar 2', 'Riwayat Transaksi (#/history)'],
    description:
      'Kartu arsip riwayat pembayaran lunas dalam mode lengkap (Layar 2 dengan NTPN, badge LUNAS, dan tombol Bukti e-SKKP) serta mode ringkas (`compact`) selaras nuansa beranda & daftar kendaraan untuk Riwayat Transaksi.',
  },
  {
    id: 'card-var5',
    name: 'Highlight Accumulation / Total Box',
    category: 'Cards',
    reuiBase: 'Card (base-nova) + badge-var1/3',
    usedInScreens: ['Layar 2', 'Layar 3'],
    description:
      'Kotak sorotan total tagihan akumulasi FIFO maupun periode berjalan dengan nada amber atau biru JSS, catatan Samsat Lock / bebas admin, dan slot aksi opsional.',
  },
  {
    id: 'card-var6',
    name: 'QRIS ASPI & Official e-SKKP Paper Card',
    category: 'Cards',
    reuiBase: 'Card (base-nova) + QRCodeSVG + badge-var4 + table-var2',
    usedInScreens: ['Layar 4', 'Layar 6'],
    description:
      'Kartu dual-mode untuk layar pembayaran Dynamic QRIS standar ASPI Bank BPD DIY (mode="qris") dan lembar dokumen digital sah e-SKKP berkop Pemda DIY siap cetak (mode="eskkp").',
  },
  {
    id: 'card-var7',
    name: 'Homepage Quick Action Tile Card',
    category: 'Cards',
    reuiBase: 'Card (base-nova) + Button Trigger',
    usedInScreens: ['Layar 1 (Beranda)'],
    description:
      'Tile menu cepat beranda JSS PKB (Tagihan, Riwayat, Kendaraan, Panduan): 4 kotak ikon vertikal ringkas pada kontainer sempit (mobile & beranda desktop) dan adaptif menjadi kartu horizontal saat berada pada kontainer lebar (>=44rem).',
  },
  {
    id: 'card-var8',
    name: 'Homepage Promo Hero Card',
    category: 'Cards',
    reuiBase: 'Card (base-nova) + JSS CTA Gradient',
    usedInScreens: ['Layar 1 (Beranda)'],
    description:
      'Banner promo bergradien biru JSS pada Beranda dengan judul ringkas, subjudul alur QRIS/e-SKKP, dan ilustrasi maskot 3D menjorok atas di sisi kanan.',
  },
  {
    id: 'card-var9',
    name: 'Vehicle Registry Accordion Card',
    category: 'Cards',
    reuiBase: 'Card (base-nova) + Expandable Technical Spec Panel',
    usedInScreens: ['Daftar Kendaraan (#/daftar-kendaraan)'],
    description:
      'Kartu akordeon objek kendaraan sesuai Figma (node 10:1202) dengan ikon 3D kategori, nama kendaraan, nopol biru tabular, chevron rotasi, dan laci biru lembut berisi Nomor Rangka dan Nomor Mesin verbatim.',
  },
  {
    id: 'card-var10',
    name: 'Vehicle Detail Hero Card',
    category: 'Cards',
    reuiBase: 'Card (base-nova) + JSS CTA Gradient',
    usedInScreens: ['Layar 2 (Pilih Tahun Pajak #/years/:nopol)'],
    description:
      'Kartu ringkasan kendaraan berlatar gradien biru JSS dengan tipografi putih kontras tinggi (model, nopol tabular, jatuh tempo) dan ilustrasi kendaraan 3D on-deep di sisi kanan.',
  },
  {
    id: 'card-var11',
    name: 'Billing Object Identity Card',
    category: 'Cards',
    reuiBase: 'Card (base-nova) + badge-var1',
    usedInScreens: ['Modal Rincian Tagihan Resmi (Pilih Tahun Pajak)'],
    description:
      'Kartu identitas objek pajak ringkas untuk modal rincian tagihan dengan ikon 3D kategori, nama kendaraan, nopol biru tabular, dan lencana periode.',
  },
] as const

const FALLBACK_MASKED_NIK = '347101******0002'
const RAW_SIXTEEN_DIGIT_NIK = /^(\d{6})\d{6}(\d{4})$/
const LEADING_CARD_TAG = /^\[Card\s+\d+\]\s*/i
const TRAILING_PAREN_STATUS = /\s*\((?:Tertunggak[^)]*|Periode Berjalan)\)\s*$/i

/**
 * Menjamin tampilan NIK pada klien selalu tersamar sesuai UU PDP No. 27/2022 (`347101******0002`).
 */
function ensureSafeMaskedNik(nik: string | undefined): string {
  if (!nik) return FALLBACK_MASKED_NIK
  const trimmed = nik.trim()
  if (isMaskedNik(trimmed)) return trimmed
  const match = RAW_SIXTEEN_DIGIT_NIK.exec(trimmed)
  if (match) {
    return `${match[1]}******${match[2]}`
  }
  return FALLBACK_MASKED_NIK
}

function cleanUnpaidYearLabel(label: string): string {
  return label
    .replace(LEADING_CARD_TAG, '')
    .replace(TRAILING_PAREN_STATUS, '')
    .trim()
}

function deriveEskkpDocNumber(doc: EskkpDocumentData): string {
  const ntpnSuffix = doc.ntpn.split('-').pop() ?? '9812'
  const yearMatch = /\d{4}/.exec(doc.periode)
  const year = yearMatch ? yearMatch[0] : '2026'
  return `e-SKKP/DIY/${year}/${ntpnSuffix}`
}

/* -------------------------------------------------------------------------- */
/* card-var1: Vehicle Action Card                                             */
/* -------------------------------------------------------------------------- */

export interface CardVar1Props {
  vehicle: VehicleSummary
  onSelect?: (nopol: string) => void
  actionLabel?: string
  /** Mode ringkas Figma untuk Beranda (tanpa pill badge status & chevron footer). Default: `false`. */
  compact?: boolean
  showStatusBadge?: boolean
  showAmount?: boolean
  showFooterAction?: boolean
  disabled?: boolean
  className?: string
}

/**
 * `card-var1` — Vehicle Action Card untuk Layar 1 (Beranda) & ringkasan identitas kendaraan Layar 2.
 * Mendukung mode `compact` (Beranda: layout bersih Figma tanpa pill badge & chevron), mode ringkasan
 * read-only (`showAmount={false}` dengan badge status di sisi kanan), dan mode lengkap.
 */
export function CardVar1({
  vehicle,
  onSelect,
  actionLabel,
  compact = false,
  showStatusBadge,
  showAmount = true,
  showFooterAction,
  disabled = false,
  className,
}: CardVar1Props) {
  const isArrears = vehicle.status_tagihan === 'MENUNGGAK_2_TAHUN'
  const isLunas = vehicle.status_tagihan === 'LUNAS'
  const yearsCount = vehicle.tagihan.periode_akumulasi.length
  const category = inferVehicleCategory(vehicle)
  const categoryIconUrl =
    category === 'MOBIL' ? vehicleCarIconUrl : vehicleMotorcycleIconUrl
  const categoryIconAlt =
    category === 'MOBIL'
      ? `Ikon kendaraan mobil ${vehicle.merk} ${vehicle.tipe}`
      : `Ikon kendaraan sepeda motor ${vehicle.merk} ${vehicle.tipe}`

  const resolvedShowBadge = showStatusBadge ?? !compact
  const resolvedShowFooterAction = showFooterAction ?? !compact
  const arrearsBadgeText =
    yearsCount > 1 ? `Menunggak ${yearsCount} Thn` : 'Menunggak'
  const resolvedNominal = isLunas ? 0 : vehicle.tagihan.total_nominal
  const resolvedActionLabel =
    actionLabel ?? (isLunas ? 'Lihat Arsip e-SKKP' : 'Pilih Tahun Pajak')
  const isInteractive = Boolean(onSelect) && !disabled

  const surfaceToneClass = compact
    ? cn(
        'border-[var(--border-default)]',
        isInteractive && 'hover:border-[color-mix(in_srgb,var(--brand-primary)_45%,transparent)]'
      )
    : isArrears
      ? cn('border-[var(--border-default)]', isInteractive && 'hover:border-[var(--status-warning)]')
      : isLunas
        ? cn('border-[var(--status-success-border)]', isInteractive && 'hover:border-[var(--status-success)]')
        : cn(
            'border-[var(--border-default)]',
            isInteractive && 'hover:border-[color-mix(in_srgb,var(--brand-primary)_45%,transparent)]'
          )

  const amountToneClass = isLunas
    ? 'text-[#065F46]'
    : 'text-[var(--ink-primary)]'

  const statusBadgeElement = resolvedShowBadge ? (
    isArrears ? (
      <BadgeVar2 size="sm" className="shrink-0">
        {arrearsBadgeText}
      </BadgeVar2>
    ) : isLunas ? (
      <BadgeVar4 size="sm" className="shrink-0">
        Lunas
      </BadgeVar4>
    ) : (
      <BadgeVar3 size="sm" className="shrink-0">
        Periode Berjalan
      </BadgeVar3>
    )
  ) : null

  return (
    <Card
      data-variant-id="card-var1"
      data-vehicle-status={vehicle.status_tagihan}
      data-compact={compact ? 'true' : 'false'}
      className={cn(
        '@container/vehicle-card group/vehicle-card relative gap-0 rounded-[var(--jss-radius-md)] border bg-[var(--surface-card)] py-4 ring-0',
        'transition-[border-color,background-color] duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
        surfaceToneClass,
        isInteractive && 'hover:bg-[var(--surface-base)]/65',
        disabled && 'opacity-65',
        className
      )}
    >
      <CardContent className="min-w-0 space-y-3 px-4">
        {/* Top Row: 3D Category Thumbnail + Identity & Nopol + Total Nominal / Status */}
        <div className="flex min-w-0 items-start gap-3.5">
          <div
            className={cn(
              'flex shrink-0 items-center justify-center border border-[var(--border-default)] bg-[var(--brand-tint)] p-1.5',
              compact
                ? 'size-10 rounded-[var(--jss-radius-sm)] sm:size-11 sm:rounded-[var(--jss-radius-sm)]'
                : 'size-12 rounded-[var(--jss-radius-md)] sm:size-14'
            )}
          >
            <img
              src={categoryIconUrl}
              alt={categoryIconAlt}
              width={48}
              height={48}
              loading="eager"
              decoding="async"
              className="size-full object-contain select-none"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h4
                  className={cn(
                    'min-w-0 leading-snug text-[var(--ink-primary)]',
                    compact
                      ? 'text-sm font-semibold'
                      : 'text-[13.5px] font-bold tracking-[-0.01em] sm:text-[15px]'
                  )}
                >
                  {vehicle.merk} {vehicle.tipe}
                </h4>

                <div
                  className={cn(
                    'flex flex-wrap items-center gap-x-2 gap-y-1',
                    compact ? 'mt-0.5' : 'mt-1.5'
                  )}
                >
                  <span
                    className={cn(
                      'font-tabular tracking-[0.02em] text-[var(--brand-primary)]',
                      compact
                        ? 'text-sm font-semibold'
                        : 'text-[13px] font-extrabold sm:text-[13.5px]'
                    )}
                  >
                    {vehicle.nopol}
                  </span>

                  {showAmount ? statusBadgeElement : null}
                </div>
              </div>

              {showAmount ? (
                <span
                  className={cn(
                    'shrink-0 text-right font-tabular leading-snug tracking-[-0.015em]',
                    compact
                      ? 'text-base font-semibold sm:text-[17px] sm:font-bold'
                      : 'text-[15px] font-extrabold sm:text-[17px]',
                    amountToneClass
                  )}
                >
                  {isLunas ? 'Lunas' : formatRupiah(resolvedNominal)}
                </span>
              ) : (
                statusBadgeElement
              )}
            </div>
          </div>
        </div>

        <Separator className="bg-[var(--border-default)]/75" />

        {/* Footer Row: Due Date / Active Tax Period & Interactive Trigger */}
        <div
          className={cn(
            'flex items-center justify-between gap-2',
            !resolvedShowFooterAction && 'min-h-6'
          )}
        >
          <div className="min-w-0 text-xs text-[var(--ink-secondary)]">
            <span>{isLunas ? 'Masa Pajak Aktif: ' : 'Jatuh Tempo: '}</span>
            <strong
              className={cn(
                'font-tabular',
                compact ? 'font-medium' : 'font-semibold',
                isLunas ? 'text-[#065F46]' : 'text-[var(--ink-primary)]'
              )}
            >
              {vehicle.masa_pajak}
            </strong>
          </div>

          {onSelect ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onSelect(vehicle.nopol)}
              aria-label={`${resolvedActionLabel} untuk ${vehicle.nopol} ${vehicle.merk} ${vehicle.tipe}`}
              className={cn(
                'inline-flex shrink-0 items-center gap-1 rounded-[var(--jss-radius-sm)] text-xs font-bold',
                'transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
                resolvedShowFooterAction ? 'min-h-11 px-1' : 'p-0',
                isLunas
                  ? 'text-[#065F46] hover:text-[#047857]'
                  : 'text-[var(--brand-primary)] hover:text-[var(--brand-deep)]',
                'after:absolute after:inset-0 after:content-[""]',
                'focus-visible:outline-none focus-visible:after:rounded-[var(--jss-radius-lg)] focus-visible:after:ring-2 focus-visible:after:ring-[var(--focus)] focus-visible:after:ring-offset-2',
                'disabled:pointer-events-none'
              )}
            >
              {resolvedShowFooterAction ? (
                <>
                  <span className="hidden @[26rem]/vehicle-card:inline">
                    {resolvedActionLabel}
                  </span>
                  <ChevronRight
                    className="size-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] group-hover/vehicle-card:translate-x-0.5 group-hover/vehicle-card:text-[var(--brand-primary)]"
                    aria-hidden="true"
                  />
                </>
              ) : null}
            </button>
          ) : resolvedShowFooterAction ? (
            <span
              className={cn(
                'inline-flex min-h-11 shrink-0 items-center gap-1 px-1 text-xs font-bold',
                isLunas ? 'text-[#065F46]' : 'text-[var(--brand-primary)]'
              )}
            >
              <span className="hidden @[26rem]/vehicle-card:inline">
                {resolvedActionLabel}
              </span>
              <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
            </span>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* card-var2: Citizen Profile Summary Card                                    */
/* -------------------------------------------------------------------------- */

export interface CardVar2Props {
  profile?: CitizenProfile
  namaPemilik?: string
  inisial?: string
  nikMasked?: string
  wilayah?: string
  verified?: boolean
  verifiedLabel?: string
  className?: string
}

/**
 * `card-var2` — Citizen Profile Summary Card (read-only) untuk Layar 1.
 * Menampilkan inisial avatar, nama pemilik, badge `Terverifikasi`, NIK tersamar UU PDP, dan wilayah portal.
 */
export function CardVar2({
  profile,
  namaPemilik,
  inisial,
  nikMasked,
  wilayah,
  verified,
  verifiedLabel = 'Terverifikasi',
  className,
}: CardVar2Props) {
  const resolvedName =
    namaPemilik ?? profile?.nama_lengkap ?? profile?.nama_pemilik ?? 'Raden Mas Danang P.'
  const resolvedInitials = inisial ?? profile?.inisial_avatar ?? 'DP'
  const resolvedNik = ensureSafeMaskedNik(nikMasked ?? profile?.nik_masked)
  const resolvedWilayah =
    wilayah ?? profile?.unit_portal ?? 'Balaikota Virtual Kota Yogyakarta'
  const isVerified = verified ?? profile?.is_nik_verified ?? true

  return (
    <Card
      data-variant-id="card-var2"
      className={cn(
        'gap-0 rounded-[var(--jss-radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] py-4 ring-0',
        className
      )}
    >
      <CardContent className="flex min-w-0 items-center gap-3.5 px-4">
        <Avatar
          size="lg"
          className="size-11 shrink-0 rounded-[var(--jss-radius-md)] after:rounded-[var(--jss-radius-md)] after:border-[color-mix(in_srgb,var(--brand-primary)_26%,transparent)]"
        >
          <AvatarFallback className="rounded-[var(--jss-radius-md)] bg-[var(--brand-tint)] text-sm font-extrabold tracking-tight text-[var(--brand-deep)]">
            {resolvedInitials}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="min-w-0 truncate text-sm font-bold tracking-[-0.01em] text-[var(--ink-primary)]">
              {resolvedName}
            </p>
            {isVerified ? (
              <BadgeVar4 size="default" dot className="shrink-0">
                {verifiedLabel}
              </BadgeVar4>
            ) : null}
          </div>

          <p className="text-xs text-[var(--ink-secondary)]">
            <span>NIK: </span>
            <span className="font-tabular font-semibold text-[var(--ink-primary)]">
              {resolvedNik}
            </span>
          </p>

          <p className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-[var(--brand-primary)]">
            <Landmark className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{resolvedWilayah}</span>
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* card-var3: Tax Year Unpaid Card (FIFO — Tanpa Checkbox Parsial)            */
/* -------------------------------------------------------------------------- */

export interface CardVar3Props {
  item: UnpaidYearItem
  className?: string
}

/**
 * `card-var3` — Tax Year Unpaid Card (FIFO) untuk Layar 2.
 * Merender tahun pajak belum lunas secara berurutan tanpa checkbox agar warga tidak melompati tunggakan.
 */
export function CardVar3({ item, className }: CardVar3Props) {
  const isOverdue = item.status === 'TERTUNGGAK'
  const hasDenda = item.denda > 0
  const displayLabel = cleanUnpaidYearLabel(item.label)

  return (
    <Card
      data-variant-id="card-var3"
      data-tax-year={item.tahun}
      data-tax-status={item.status}
      className={cn(
        'gap-0 rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] py-4 ring-0',
        className
      )}
    >
      <CardContent className="min-w-0 space-y-3 px-4">
        {/* Top Row: Tahun Pajak & Subtotal Nominal, diikuti Jatuh Tempo lalu Badge Status */}
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="min-w-0 truncate text-sm font-semibold leading-snug text-[var(--ink-primary)] sm:text-[15px]">
              {displayLabel}
            </h3>
            <span className="shrink-0 text-right font-tabular text-[15px] font-semibold leading-snug tracking-[-0.015em] text-[var(--ink-primary)] sm:text-base sm:font-bold">
              {formatRupiah(item.subtotal)}
            </span>
          </div>

          <p className="text-xs text-[var(--ink-secondary)]">
            <span>Jatuh Tempo: </span>
            <span
              className={cn(
                'font-tabular font-medium',
                hasDenda ? 'text-[#BE123C]' : 'text-[var(--ink-primary)]'
              )}
            >
              {item.jatuh_tempo}
            </span>
          </p>

          <div>
            {isOverdue ? (
              <BadgeVar2 size="sm">Tertunggak</BadgeVar2>
            ) : (
              <BadgeVar3 size="sm">Periode Berjalan</BadgeVar3>
            )}
          </div>
        </div>

        <Separator className="bg-[var(--border-default)]" />

        {/* Bottom Strip: Pokok & Denda Seimbang Tanpa Teks Berulang */}
        <dl className="grid grid-cols-2 gap-3 text-xs">
          <div className="min-w-0">
            <dt className="text-[11px] font-normal text-[var(--ink-muted)]">
              Pokok (PKB + SWDKLLJ)
            </dt>
            <dd className="mt-0.5 font-tabular text-xs font-semibold text-[var(--ink-primary)]">
              {formatRupiah(item.pokok_pkb_swdkllj)}
            </dd>
          </div>

          <div className="min-w-0">
            <dt className="text-[11px] font-normal text-[var(--ink-muted)]">
              Denda Keterlambatan
            </dt>
            <dd
              className={cn(
                'mt-0.5 font-tabular text-xs font-semibold',
                hasDenda ? 'text-[#BE123C]' : 'text-[var(--ink-muted)]'
              )}
            >
              {hasDenda ? formatRupiah(item.denda) : 'Rp 0'}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* card-var4: Paid Archive History Card                                       */
/* -------------------------------------------------------------------------- */

export interface CardVar4Props {
  item: PaidHistoryItem
  nopol?: string
  vehicleName?: string
  jenis?: VehicleCategory
  /** Mode ringkas selaras kartu beranda & daftar kendaraan (untuk `#/history`). Default: `false`. */
  compact?: boolean
  onOpenEskkp?: (item: PaidHistoryItem) => void
  actionLabel?: string
  className?: string
}

/**
 * `card-var4` — Paid Archive History Card untuk Layar 2 (Riwayat Pembayaran Lunas)
 * dan halaman Riwayat Transaksi (`#/history`, mode `compact` selaras nuansa beranda & daftar kendaraan).
 */
export function CardVar4({
  item,
  nopol,
  vehicleName,
  jenis,
  compact = false,
  onOpenEskkp,
  actionLabel = 'Bukti e-SKKP',
  className,
}: CardVar4Props) {
  const periodLabel = item.periode ? `Tahun Pajak ${item.periode}` : `Tahun Pajak ${item.tahun}`

  if (compact) {
    const inferredCategory = inferVehicleCategory({
      jenis,
      merk: vehicleName ?? '',
      tipe: '',
    })
    const categoryIconUrl =
      inferredCategory === 'MOBIL' ? vehicleCarIconUrl : vehicleMotorcycleIconUrl
    const categoryIconAlt =
      inferredCategory === 'MOBIL'
        ? `Ikon kendaraan mobil ${vehicleName ?? nopol ?? ''}`.trim()
        : `Ikon kendaraan sepeda motor ${vehicleName ?? nopol ?? ''}`.trim()

    return (
      <Card
        data-variant-id="card-var4"
        data-paid-year={item.tahun}
        data-compact="true"
        className={cn(
          '@container/history-card group/history-card relative gap-0 rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] py-4 ring-0',
          'transition-[border-color,background-color] duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
          'hover:border-[color-mix(in_srgb,var(--brand-primary)_40%,transparent)] hover:bg-[var(--surface-base)]/45',
          className
        )}
      >
        <CardContent className="min-w-0 space-y-3 px-4">
          <div className="flex min-w-0 items-start gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--jss-radius-sm)] border border-[var(--border-default)] bg-[var(--brand-tint)] p-1.5">
              <img
                src={categoryIconUrl}
                alt={categoryIconAlt}
                width={48}
                height={48}
                loading="eager"
                decoding="async"
                className="size-full object-contain select-none"
              />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <h3 className="min-w-0 text-sm font-semibold leading-snug text-[var(--ink-primary)]">
                    {vehicleName ?? periodLabel}
                  </h3>
                  {nopol ? (
                    <p className="font-tabular text-sm font-semibold leading-[1.4] tracking-[0.02em] text-[var(--brand-primary)]">
                      {nopol}
                    </p>
                  ) : null}
                </div>

                <span className="shrink-0 text-right font-tabular text-[15px] font-semibold leading-snug tracking-[-0.015em] text-[var(--ink-primary)] sm:text-base sm:font-bold">
                  {formatRupiah(item.nominal)}
                </span>
              </div>
            </div>
          </div>

          <Separator className="bg-[var(--border-default)]/75" />

          <div className="flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-xs text-[var(--ink-secondary)]">
              <span className="font-medium text-[var(--ink-primary)]">{periodLabel}</span>
              <span aria-hidden="true"> · </span>
              <span>{item.tgl_bayar}</span>
            </p>

            {onOpenEskkp ? (
              <button
                type="button"
                onClick={() => onOpenEskkp(item)}
                aria-label={`Buka ${actionLabel} ${nopol ?? ''} ${periodLabel}`.trim()}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1 rounded-[var(--jss-radius-sm)] text-xs font-semibold text-[var(--brand-primary)]',
                  'transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:text-[var(--brand-deep)]',
                  'after:absolute after:inset-0 after:content-[""]',
                  'focus-visible:outline-none focus-visible:after:rounded-[var(--jss-radius-md)] focus-visible:after:ring-2 focus-visible:after:ring-[var(--focus)] focus-visible:after:ring-offset-2'
                )}
              >
                <span className="hidden @[19rem]/history-card:inline">e-SKKP</span>
                <ChevronRight
                  className="size-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] group-hover/history-card:translate-x-0.5 group-hover/history-card:text-[var(--brand-primary)]"
                  aria-hidden="true"
                />
              </button>
            ) : (
              <ChevronRight
                className="size-4 shrink-0 text-[var(--ink-muted)]"
                aria-hidden="true"
              />
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card
      data-variant-id="card-var4"
      data-paid-year={item.tahun}
      className={cn(
        'gap-3 rounded-[var(--jss-radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] py-3.5 ring-0',
        'transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:border-[var(--border-strong)]',
        className
      )}
    >
      <CardContent className="min-w-0 space-y-2.5 px-4">
        {nopol ? (
          <div className="flex flex-wrap items-center gap-2 pb-0.5">
            <BadgeVar5 size="sm">{nopol}</BadgeVar5>
            {vehicleName ? (
              <span className="min-w-0 truncate text-xs font-semibold text-[var(--ink-secondary)]">
                {vehicleName}
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold text-[var(--ink-primary)] sm:text-sm">
              {periodLabel}
            </p>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              <span>Dibayar {item.tgl_bayar}</span>
              <span aria-hidden="true"> · </span>
              <span>
                Masa pajak s.d.{' '}
                <strong className="font-semibold text-[#065F46]">
                  {item.masa_pajak_baru}
                </strong>
              </span>
            </p>
          </div>

          <BadgeVar4
            size="default"
            dot={false}
            icon={<CheckCircle2 className="size-3" />}
            className="shrink-0"
          >
            LUNAS
          </BadgeVar4>
        </div>

        <Separator className="bg-[var(--border-default)]/75" />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="font-tabular text-sm font-extrabold tracking-normal text-[var(--ink-primary)]">
              {formatRupiah(item.nominal)}
            </p>
            <p className="truncate font-tabular text-[11px] font-medium tracking-normal text-[var(--ink-secondary)]">
              {item.ntpn}
            </p>
          </div>

          <BtnVar2
            tone="brand"
            leftIcon={<FileText className="size-4" />}
            onClick={() => onOpenEskkp?.(item)}
            disabled={!onOpenEskkp}
            className="shrink-0 px-3.5 text-xs"
          >
            {actionLabel}
          </BtnVar2>
        </div>
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* card-var5: Highlight Total / Accumulation Box                              */
/* -------------------------------------------------------------------------- */

export interface CardVar5Props {
  periode: string
  totalNominal: number
  isAccumulated?: boolean
  yearsCount?: number
  tone?: 'amber' | 'blue'
  title?: string
  note?: string
  showNote?: boolean
  showPeriodBadge?: boolean
  subNote?: string
  footerSlot?: React.ReactNode
  className?: string
}

/**
 * `card-var5` — Highlight Total / Accumulation Box untuk Layar 2 & Layar 3.
 * Menggunakan warna biru `--brand-tint` sebagai default modern minimalis (atau amber bila diperlukan),
 * dengan opsi menyembunyikan badge periode & catatan agar ringkas di layar Pilih Tahun Pajak.
 */
export function CardVar5({
  periode,
  totalNominal,
  isAccumulated = false,
  yearsCount,
  tone = 'blue',
  title,
  note,
  showNote = true,
  showPeriodBadge = true,
  subNote,
  footerSlot,
  className,
}: CardVar5Props) {
  const resolvedTone = tone
  const isAmber = resolvedTone === 'amber'

  const resolvedTitle =
    title ??
    (isAccumulated
      ? `Total Akumulasi${yearsCount ? ` (${yearsCount} Tahun)` : ''}`
      : 'Total Tagihan Dilunasi')

  const resolvedNote =
    note ??
    (isAccumulated
      ? 'Aturan Samsat FIFO: tunggakan dan periode berjalan dilunasi berurutan dalam satu QRIS.'
      : 'Bebas biaya admin kanal JSS · Tagihan dikunci otomatis 15 menit saat QRIS diterbitkan.')

  const shouldRenderNote = showNote && Boolean(resolvedNote)
  const isCompactSummary = !shouldRenderNote && !subNote && !footerSlot

  return (
    <Card
      data-variant-id="card-var5"
      data-tone={resolvedTone}
      className={cn(
        'gap-0 rounded-[var(--jss-radius-md)] border ring-0',
        isCompactSummary ? 'py-3.5' : 'py-4',
        isAmber
          ? 'border-[var(--status-warning-border)] bg-[var(--status-warning-tint)]'
          : 'border-[color-mix(in_srgb,var(--brand-primary)_18%,transparent)] bg-[var(--brand-tint)]',
        className
      )}
    >
      <CardContent className="min-w-0 space-y-2 px-4">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <p
              className={cn(
                'text-xs font-semibold leading-snug sm:text-[13px]',
                isAmber ? 'text-[#78350F]' : 'text-[var(--brand-deep)]'
              )}
            >
              {resolvedTitle}
            </p>
            {showPeriodBadge ? (
              isAmber ? (
                <BadgeVar3 size="sm" dot={false}>
                  Periode {periode}
                </BadgeVar3>
              ) : (
                <BadgeVar1 size="sm" tone="brand">
                  Periode {periode}
                </BadgeVar1>
              )
            ) : null}
          </div>

          <span
            className={cn(
              'shrink-0 font-tabular text-lg font-bold leading-tight tracking-[-0.02em] sm:text-xl',
              isAmber ? 'text-[#78350F]' : 'text-[var(--brand-deep)]'
            )}
          >
            {formatRupiah(totalNominal)}
          </span>
        </div>

        {shouldRenderNote ? (
          <p
            className={cn(
              'text-xs leading-relaxed',
              isAmber ? 'text-[#92400E]' : 'text-[#1E3A5F]'
            )}
          >
            {resolvedNote}
          </p>
        ) : null}

        {subNote ? (
          <p
            className={cn(
              'text-[11px] font-semibold',
              isAmber ? 'text-[#78350F]' : 'text-[var(--brand-deep)]'
            )}
          >
            {subNote}
          </p>
        ) : null}

        {footerSlot ? (
          <>
            <Separator
              className={cn(
                isAmber
                  ? 'bg-[var(--status-warning-border)]'
                  : 'bg-[color-mix(in_srgb,var(--brand-primary)_20%,transparent)]'
              )}
            />
            <div className="min-w-0">{footerSlot}</div>
          </>
        ) : null}
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* card-var6: Dual-Mode QRIS ASPI & Official e-SKKP Paper Card                */
/* -------------------------------------------------------------------------- */

const MemoizedQrisSvgBlock = React.memo(function MemoizedQrisSvgBlock({
  qrString,
  isExpired,
}: {
  qrString: string
  isExpired: boolean
}) {
  return (
    <div className="relative mt-4 inline-flex items-center justify-center rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-white p-3.5">
      <div className={cn(isExpired && 'opacity-25 grayscale')}>
        <QRCodeSVG
          value={qrString}
          size={176}
          level="M"
          bgColor="#FFFFFF"
          fgColor="#0F172A"
          title="Kode Dynamic QRIS Samsat Provinsi DIY Bank BPD DIY"
        />
      </div>

      {isExpired ? (
        <div className="absolute inset-0 flex items-center justify-center rounded-[var(--jss-radius-md)] bg-white/80 p-3">
          <BadgeVar2 size="lg" dot={false}>
            QRIS Kedaluwarsa
          </BadgeVar2>
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="inline-flex size-9 items-center justify-center rounded-[var(--jss-radius-sm)] border border-[var(--border-default)] bg-white font-tabular text-[11px] font-bold tracking-[0.02em] text-[var(--brand-deep)]">
            BPD
          </span>
        </div>
      )}
    </div>
  )
})

export interface CardVar6QrisProps {
  mode: 'qris'
  qrString: string
  totalNominal: number
  billingSamsatId: string
  merchantName?: string
  nmid?: string
  /** Slot leaf untuk countdown timer agar tick 1 detik tidak me-rerender kartu QRIS. */
  countdownSlot?: React.ReactNode
  /** Fallback teks countdown terformat (mis. `14:59`) saat `countdownSlot` tidak diisi. */
  formattedCountdown?: string
  isCountdownUrgent?: boolean
  isExpired?: boolean
  nopol?: string
  periodeLabel?: string
  className?: string
}

export interface CardVar6EskkpProps {
  mode: 'eskkp'
  document: EskkpDocumentData
  noRangka?: string
  noMesin?: string
  documentNumber?: string
  verificationUrl?: string
  className?: string
}

export type CardVar6Props = CardVar6QrisProps | CardVar6EskkpProps

function CardVar6Qris({
  qrString,
  totalNominal,
  billingSamsatId,
  merchantName = 'SAMSAT PROVINSI DIY',
  nmid = 'ID1020039281920',
  countdownSlot,
  formattedCountdown = '15:00',
  isCountdownUrgent = false,
  isExpired = false,
  nopol,
  periodeLabel,
  className,
}: CardVar6QrisProps) {
  return (
    <Card
      data-variant-id="card-var6"
      data-card-mode="qris"
      className={cn(
        'gap-0 overflow-hidden rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] py-0 ring-0',
        className
      )}
    >
      {/* Header Resmi Standar Nasional QRIS Terpusat */}
      <div className="flex items-center justify-center border-b border-[var(--border-default)] px-4 py-3.5">
        <img
          src={qrisLogoUrl}
          alt={BRAND_ASSETS.qris.alt}
          width={BRAND_ASSETS.qris.width}
          height={BRAND_ASSETS.qris.height}
          loading={BRAND_ASSETS.qris.loading}
          decoding={BRAND_ASSETS.qris.decoding}
          className="h-6 w-auto max-w-full object-contain select-none sm:h-7"
        />
      </div>

      {/* Merchant Identity, QR SVG Canvas, & Nominal */}
      <CardContent className="flex min-w-0 flex-col items-center px-4 py-5 text-center">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-primary)]">
          {merchantName}
        </p>
        <p className="mt-0.5 font-tabular text-[11px] font-normal text-[var(--ink-muted)]">
          NMID: {nmid}
        </p>

        <MemoizedQrisSvgBlock qrString={qrString} isExpired={isExpired} />

        <div className="mt-4 w-full border-t border-[var(--border-default)]/75 pt-3.5">
          <span className="block text-[11px] font-medium text-[var(--ink-secondary)]">
            Nominal Pembayaran
          </span>
          <p className="mt-0.5 font-tabular text-xl font-bold tracking-[-0.02em] text-[var(--brand-primary)] sm:text-2xl">
            {formatRupiah(totalNominal)}
          </p>
          {nopol || periodeLabel ? (
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {nopol ? (
                <span className="font-tabular font-semibold tracking-[0.02em] text-[var(--ink-primary)]">
                  {nopol}
                </span>
              ) : null}
              {nopol && periodeLabel ? <span aria-hidden="true"> · </span> : null}
              {periodeLabel ? <span>Periode {periodeLabel}</span> : null}
            </p>
          ) : null}
        </div>
      </CardContent>

      {/* Billing Code & Countdown Strip */}
      <div className="grid grid-cols-2 items-center gap-3 border-t border-[var(--border-default)] bg-[var(--surface-base)] px-4 py-3.5">
        <div className="min-w-0">
          <span className="block text-[11px] font-normal text-[var(--ink-muted)]">
            Kode Billing Samsat
          </span>
          <span className="mt-0.5 block truncate font-tabular text-xs font-semibold text-[var(--brand-deep)] sm:text-[13px]">
            {billingSamsatId}
          </span>
        </div>

        <div className="min-w-0 text-right">
          <span className="block text-[11px] font-normal text-[var(--ink-muted)]">
            Batas Waktu Bayar
          </span>
          <div className="mt-0.5">
            {countdownSlot ?? (
              <span
                aria-live="polite"
                className={cn(
                  'inline-flex items-center justify-end gap-1.5 font-tabular text-sm font-bold',
                  isExpired || isCountdownUrgent
                    ? 'text-[#BE123C]'
                    : 'text-[#92400E]'
                )}
              >
                <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{isExpired ? '00:00' : formattedCountdown}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </Card>
  )
}

function CardVar6Eskkp({
  document: doc,
  noRangka,
  noMesin,
  documentNumber,
  verificationUrl,
  className,
}: CardVar6EskkpProps) {
  const safeNik = ensureSafeMaskedNik(doc.nik_masked)
  const resolvedDocNumber = documentNumber ?? deriveEskkpDocNumber(doc)
  const resolvedVerificationUrl = verificationUrl ?? doc.skkp_download_url

  return (
    <Card
      data-variant-id="card-var6"
      data-card-mode="eskkp"
      className={cn(
        'print-eskkp-sheet relative gap-0 overflow-hidden rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] py-0 ring-0 print:border-[var(--border-strong)]',
        className
      )}
    >
      <CardContent className="min-w-0 space-y-4 p-4 sm:p-5">
        {/* Kop Surat Resmi */}
        <div className="flex min-w-0 items-center gap-3 border-b border-[var(--border-default)] pb-3.5">
          <img
            src={pemdaEmblemUrl}
            alt={BRAND_ASSETS.pemdaDiy.alt}
            width={BRAND_ASSETS.pemdaDiy.width}
            height={BRAND_ASSETS.pemdaDiy.height}
            loading={BRAND_ASSETS.pemdaDiy.loading}
            decoding={BRAND_ASSETS.pemdaDiy.decoding}
            className="h-11 w-auto shrink-0 object-contain select-none sm:h-12"
          />
          <div className="min-w-0">
            <p className="text-xs font-bold leading-snug text-[var(--ink-primary)] sm:text-[13px]">
              Pemerintah Kota Yogyakarta
            </p>
            <p className="text-[11px] font-semibold leading-snug text-[var(--brand-primary)] sm:text-xs">
              Samsat Kota Yogyakarta
            </p>
          </div>
        </div>

        {/* Judul Dokumen Resmi */}
        <div className="space-y-0.5 text-center">
          <h3 className="text-[13px] font-bold leading-snug text-[var(--ink-primary)] sm:text-sm">
            Surat Ketetapan Kewajiban Pembayaran Elektronik
          </h3>
          <p className="font-tabular text-[11px] text-[var(--ink-muted)]">
            No. Dokumen: {resolvedDocNumber}
          </p>
        </div>

        {/* Identitas Objek Pajak & Wajib Pajak */}
        <dl className="divide-y divide-[var(--border-default)]/70 border-y border-[var(--border-default)]/70 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <dt className="font-medium text-[var(--ink-secondary)]">
              No. Registrasi (Nopol)
            </dt>
            <dd className="font-tabular font-bold tracking-[0.02em] text-[var(--brand-primary)]">
              {doc.nopol}
            </dd>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <dt className="font-medium text-[var(--ink-secondary)]">
              Merk / Tipe
            </dt>
            <dd className="text-right font-semibold text-[var(--ink-primary)]">
              {doc.merk} {doc.tipe}
            </dd>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <dt className="font-medium text-[var(--ink-secondary)]">
              Nama Pemilik
            </dt>
            <dd className="text-right font-semibold text-[var(--ink-primary)]">
              {doc.nama_pemilik}
            </dd>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <dt className="font-medium text-[var(--ink-secondary)]">
              NIK Wajib Pajak (Tersamar)
            </dt>
            <dd className="font-tabular font-semibold text-[var(--ink-primary)]">
              {safeNik}
            </dd>
          </div>

          {noRangka ? (
            <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <dt className="font-medium text-[var(--ink-secondary)]">
                No. Rangka
              </dt>
              <dd className="font-tabular font-medium text-[var(--ink-primary)]">
                {maskChassisOrEngine(noRangka, 12)}
              </dd>
            </div>
          ) : null}

          {noMesin ? (
            <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <dt className="font-medium text-[var(--ink-secondary)]">
                No. Mesin
              </dt>
              <dd className="font-tabular font-medium text-[var(--ink-primary)]">
                {maskChassisOrEngine(noMesin, 10)}
              </dd>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <dt className="font-medium text-[var(--ink-secondary)]">
              Periode Pajak
            </dt>
            <dd className="font-semibold text-[var(--ink-primary)]">
              {doc.periode}
            </dd>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
            <dt className="font-medium text-[var(--ink-secondary)]">
              Masa Pajak Baru
            </dt>
            <dd className="font-tabular font-semibold text-[var(--ink-primary)]">
              {doc.masa_pajak_baru}
            </dd>
          </div>
        </dl>

        {/* Tabel Resmi 4-Kolom e-SKKP (table-var2) */}
        <TableVar2 document={doc} />

        {/* Blok Validasi NTPN, Timestamp & QR Verifikasi */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--jss-radius-sm)] bg-[var(--brand-tint)] p-3.5 sm:p-4">
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-[11px] font-semibold text-[var(--brand-primary)]">
              Nomor Transaksi Pembayaran Pajak (NTPN)
            </p>
            <p className="break-all font-tabular text-xs font-bold text-[var(--brand-deep)] sm:text-sm">
              {doc.ntpn}
            </p>
            <p className="text-[11px] text-[var(--ink-secondary)]">
              <span>Tanggal Pengesahan: </span>
              <strong className="font-semibold text-[var(--ink-primary)]">
                {doc.tgl_bayar}
              </strong>
            </p>
            <p className="text-[11px] text-[var(--ink-secondary)]">
              <span>Bank Persepsi: </span>
              <strong className="font-semibold text-[var(--ink-primary)]">
                BANK BPD DIY
              </strong>
            </p>
          </div>

          <div className="flex shrink-0 items-center justify-center rounded-[var(--jss-radius-sm)] border border-[var(--border-default)] bg-white p-2">
            <QRCodeSVG
              value={resolvedVerificationUrl}
              size={64}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#0F172A"
              title={`QR Verifikasi e-SKKP ${doc.nopol}`}
            />
          </div>
        </div>

        {/* Catatan Hukum */}
        <p className="border-t border-[var(--border-default)] pt-3 text-center text-[11px] leading-relaxed text-[var(--ink-muted)]">
          Dokumen digital e-SKKP ini sah berkekuatan hukum penuh sesuai UU ITE
          No. 1/2024 &amp; Pergub D.I. Yogyakarta tanpa memerlukan stempel cap
          basah fisik.
        </p>
      </CardContent>
    </Card>
  )
}

/**
 * `card-var6` — Dual-mode QRIS ASPI (`mode="qris"`) & Official e-SKKP Paper Card (`mode="eskkp"`).
 */
export function CardVar6(props: CardVar6Props) {
  if (props.mode === 'qris') {
    return <CardVar6Qris {...props} />
  }
  return <CardVar6Eskkp {...props} />
}

/* -------------------------------------------------------------------------- */
/* card-var7: Homepage Quick Action Menu Card                                 */
/* -------------------------------------------------------------------------- */

export type CardVar7Tone = 'brand' | 'success'

export interface CardVar7Props {
  title: string
  subtitle?: string
  icon: React.ReactNode
  tone?: CardVar7Tone
  onClick?: () => void
  disabled?: boolean
  className?: string
}

/**
 * `card-var7` — Quick Action Tile Card untuk Beranda (`Tagihan`, `Riwayat`, `Kendaraan`, `Panduan`).
 * Menggunakan container query (`@container/quick-menu`) agar pada beranda mobile maupun desktop sempit
 * (`max-w-xl`) tetap tampil sebagai 4 kotak ikon vertikal ringkas, dan beradaptasi menjadi kartu horizontal
 * hanya pada kontainer lebar (`>=44rem`).
 */
export function CardVar7({
  title,
  subtitle,
  icon,
  tone = 'brand',
  onClick,
  disabled = false,
  className,
}: CardVar7Props) {
  const isSuccess = tone === 'success'

  const tileStyleClass = isSuccess
    ? 'border-[var(--status-success)] bg-[var(--status-success-tint)] text-[var(--status-success)] group-hover/quick-menu:bg-[#D1FAE5]'
    : 'border-[var(--brand-bright)] bg-[var(--brand-tint)] text-[var(--brand-primary)] group-hover/quick-menu:bg-[#DBEAFE]'

  const cardHoverClass = isSuccess
    ? '@[44rem]/quick-menu:hover:border-[var(--status-success)]/55 @[44rem]/quick-menu:hover:bg-[var(--status-success-tint)]/35'
    : '@[44rem]/quick-menu:hover:border-[color-mix(in_srgb,var(--brand-primary)_45%,transparent)] @[44rem]/quick-menu:hover:bg-[var(--brand-tint)]/35'

  const innerContent = (
    <div className="flex w-full flex-col items-center justify-start gap-2 text-center @[44rem]/quick-menu:flex-row @[44rem]/quick-menu:items-center @[44rem]/quick-menu:justify-between @[44rem]/quick-menu:gap-3 @[44rem]/quick-menu:text-left">
      <div className="flex flex-col items-center gap-2 @[44rem]/quick-menu:min-w-0 @[44rem]/quick-menu:flex-row @[44rem]/quick-menu:items-center @[44rem]/quick-menu:gap-3">
        <span
          aria-hidden="true"
          className={cn(
            'inline-flex size-[60px] shrink-0 items-center justify-center rounded-[var(--jss-radius-md)] border transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
            'sm:size-[64px] @[44rem]/quick-menu:size-11',
            tileStyleClass
          )}
        >
          {icon}
        </span>

        <div className="min-w-0">
          <span className="block text-xs font-medium leading-snug text-[var(--ink-primary)] sm:text-[13px] @[44rem]/quick-menu:text-sm @[44rem]/quick-menu:font-bold">
            {title}
          </span>
          {subtitle ? (
            <span className="mt-0.5 hidden truncate text-[11px] font-medium leading-snug text-[var(--ink-secondary)] @[44rem]/quick-menu:block">
              {subtitle}
            </span>
          ) : null}
        </div>
      </div>

      <ChevronRight
        className="hidden size-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] group-hover/quick-menu:translate-x-0.5 group-hover/quick-menu:text-[var(--brand-primary)] @[44rem]/quick-menu:block"
        aria-hidden="true"
      />
    </div>
  )

  return (
    <Card
      data-variant-id="card-var7"
      data-tone={tone}
      className={cn(
        'group/quick-menu relative gap-0 rounded-[var(--jss-radius-md)] border-0 bg-transparent py-0 shadow-none ring-0',
        '@[44rem]/quick-menu:overflow-hidden @[44rem]/quick-menu:rounded-[var(--jss-radius-lg)] @[44rem]/quick-menu:border @[44rem]/quick-menu:border-[var(--border-default)] @[44rem]/quick-menu:bg-[var(--surface-card)]',
        'transition-[border-color,background-color] duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
        !disabled && cardHoverClass,
        disabled && 'opacity-65',
        className
      )}
    >
      <CardContent className="p-0">
        {onClick ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onClick}
            aria-label={subtitle ? `${title} — ${subtitle}` : title}
            className="flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-center rounded-[var(--jss-radius-md)] px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2 disabled:pointer-events-none @[44rem]/quick-menu:rounded-[var(--jss-radius-lg)] @[44rem]/quick-menu:px-3.5 @[44rem]/quick-menu:py-3.5"
          >
            {innerContent}
          </button>
        ) : (
          <div className="px-1 py-1 @[44rem]/quick-menu:px-3.5 @[44rem]/quick-menu:py-3.5">{innerContent}</div>
        )}
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* card-var8: Homepage Promo Hero Banner Card                                 */
/* -------------------------------------------------------------------------- */

export interface CardVar8Props {
  title?: string
  description?: string
  className?: string
}

/**
 * `card-var8` — Banner Hero Promo Beranda JSS PKB dengan ilustrasi 3D maskot menjorok atas.
 * Mematuhi skala font minimum 11px (`--jss-text-caption`) dan gradien resmi JSS.
 */
export function CardVar8({
  title = 'Bayar Pajak Kendaraan Praktis dan Mudah',
  description = 'Cek tagihan Samsat DIY, bayar via QRIS, dan unduh e-SKKP digital.',
  className,
}: CardVar8Props) {
  return (
    <div
      data-variant-id="card-var8"
      className={cn('relative min-w-0 pt-6 sm:pt-10', className)}
    >
      <Card className="relative gap-0 overflow-visible rounded-[var(--jss-radius-lg)] border-0 jss-gradient-cta jss-brand-elevation py-0 ring-0">
        <CardContent className="relative flex min-h-[126px] items-center px-4 py-4 sm:min-h-[144px] sm:px-6 sm:py-5">
          <div className="min-w-0 flex-1 pr-[112px] sm:pr-[164px] md:pr-[176px]">
            <h2 className="max-w-[16.5rem] text-[18px] font-bold leading-[1.3] tracking-[-0.02em] text-[#EFF6FF] text-balance sm:max-w-lg sm:text-[22px]">
              {title}
            </h2>
            <p className="mt-1.5 max-w-[36ch] text-[11px] font-normal leading-[1.45] text-[#EFF6FF]/90 text-pretty sm:max-w-lg sm:text-[13px]">
              {description}
            </p>
          </div>

          <img
            src={heroMascotUrl}
            alt=""
            aria-hidden="true"
            width={BRAND_ASSETS.heroMascot.width}
            height={BRAND_ASSETS.heroMascot.height}
            loading="eager"
            decoding="async"
            className="pointer-events-none absolute right-2 bottom-0 h-[152px] w-auto select-none object-contain object-bottom sm:right-5 sm:h-[178px] md:right-6 md:h-[182px]"
          />
        </CardContent>
      </Card>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* card-var9: Vehicle Registry Accordion Card (Daftar Kendaraan Figma)        */
/* -------------------------------------------------------------------------- */

export interface CardVar9Props {
  vehicle: VehicleSummary
  /** Mode terkontrol: menentukan apakah panel Nomor Rangka & Nomor Mesin terbuka. */
  expanded?: boolean
  /** Nilai awal saat komponen dipakai dalam mode tidak terkontrol. */
  defaultExpanded?: boolean
  onExpandedChange?: (nextExpanded: boolean) => void
  disabled?: boolean
  className?: string
}

/**
 * `card-var9` — Kartu akordeon Daftar Kendaraan sesuai referensi Figma (`node-id=10:1202`).
 * Menampilkan ikon kategori 3D (`40x40`), nama model, nopol biru tabular, serta panel ekspansi
 * `bg-[var(--brand-tint)]` berisi `Nomor Rangka` dan `Nomor Mesin` verbatim dari `ms_kendaraan_samsat`.
 */
export function CardVar9({
  vehicle,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  disabled = false,
  className,
}: CardVar9Props) {
  const [internalExpanded, setInternalExpanded] = React.useState(defaultExpanded)
  const isControlled = expanded !== undefined
  const isExpanded = isControlled ? expanded : internalExpanded
  const panelId = React.useId()

  const category = inferVehicleCategory(vehicle)
  const categoryIconUrl =
    category === 'MOBIL' ? vehicleCarIconUrl : vehicleMotorcycleIconUrl
  const categoryIconAlt =
    category === 'MOBIL'
      ? `Ikon kendaraan mobil ${vehicle.merk} ${vehicle.tipe}`
      : `Ikon kendaraan sepeda motor ${vehicle.merk} ${vehicle.tipe}`

  const handleToggle = () => {
    if (disabled) return
    const nextValue = !isExpanded
    if (!isControlled) {
      setInternalExpanded(nextValue)
    }
    onExpandedChange?.(nextValue)
  }

  return (
    <Card
      data-variant-id="card-var9"
      data-vehicle-status={vehicle.status_tagihan}
      data-expanded={isExpanded ? 'true' : 'false'}
      className={cn(
        'gap-0 rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] py-0 ring-0',
        'transition-[border-color,background-color] duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
        isExpanded
          ? 'border-[color-mix(in_srgb,var(--brand-primary)_30%,transparent)]'
          : 'hover:border-[color-mix(in_srgb,var(--brand-primary)_40%,transparent)]',
        disabled && 'opacity-65',
        className
      )}
    >
      <CardContent className="min-w-0 p-0">
        <button
          type="button"
          disabled={disabled}
          aria-expanded={isExpanded}
          aria-controls={panelId}
          onClick={handleToggle}
          className={cn(
            'flex min-h-11 w-full cursor-pointer touch-manipulation items-center gap-4 rounded-[var(--jss-radius-md)] p-4 text-left',
            'transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
            'hover:bg-[var(--surface-base)]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)] focus-visible:ring-offset-2 disabled:pointer-events-none'
          )}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--jss-radius-sm)] border border-[var(--border-default)] bg-[var(--brand-tint)] p-1.5">
            <img
              src={categoryIconUrl}
              alt={categoryIconAlt}
              width={48}
              height={48}
              loading="eager"
              decoding="async"
              className="size-full object-contain select-none"
            />
          </span>

          <span className="min-w-0 flex-1 space-y-0.5">
            <span className="block truncate text-sm font-semibold leading-[1.4] text-[var(--ink-primary)]">
              {vehicle.merk} {vehicle.tipe}
            </span>
            <span className="block font-tabular text-sm font-semibold leading-[1.4] tracking-[0.02em] text-[var(--brand-primary)]">
              {vehicle.nopol}
            </span>
          </span>

          <ChevronRight
            className={cn(
              'size-5 shrink-0 text-[var(--ink-secondary)] transition-transform duration-[var(--jss-duration-base)] ease-[var(--jss-ease-out)]',
              isExpanded && 'rotate-90 text-[var(--brand-primary)]'
            )}
            aria-hidden="true"
          />
        </button>

        {isExpanded ? (
          <div id={panelId} className="px-4 pb-4">
            <dl className="flex flex-wrap items-start gap-x-6 gap-y-3 rounded-[var(--jss-radius-sm)] bg-[var(--brand-tint)] p-4 sm:gap-x-12">
              <div className="min-w-0">
                <dt className="text-[11px] font-normal leading-[1.4] text-[var(--brand-primary)]">
                  Nomor Rangka
                </dt>
                <dd className="mt-0.5 font-tabular text-xs font-semibold leading-[1.4] text-[var(--brand-deep)]">
                  {vehicle.no_rangka}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[11px] font-normal leading-[1.4] text-[var(--brand-primary)]">
                  Nomor Mesin
                </dt>
                <dd className="mt-0.5 font-tabular text-xs font-semibold leading-[1.4] text-[var(--brand-deep)]">
                  {vehicle.no_mesin}
                </dd>
              </div>
            </dl>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* card-var10: Vehicle Detail Hero Card (Deep Blue Summary Header Card)       */
/* -------------------------------------------------------------------------- */

export interface CardVar10Props {
  vehicle: Pick<
    VehicleSummary,
    'nopol' | 'merk' | 'tipe' | 'jenis' | 'masa_pajak' | 'status_tagihan'
  > & {
    no_rangka?: string
    no_mesin?: string
  }
  className?: string
}

/**
 * `card-var10` — Kartu ringkasan identitas kendaraan berlatar gradien biru JSS untuk Layar 2 (`#/years/:nopol`).
 * Menampilkan model & tahun, nopol tabular putih, dan tanggal jatuh tempo / masa pajak aktif di kiri,
 * ilustrasi kendaraan 3D (`vehicle-category-motorcycle-on-deep` / `vehicle-category-car`) di kanan,
 * serta baris Nomor Rangka & Nomor Mesin di bagian bawah.
 */
export function CardVar10({ vehicle, className }: CardVar10Props) {
  const isLunas = vehicle.status_tagihan === 'LUNAS'
  const category = inferVehicleCategory(vehicle)
  const categoryIconUrl =
    category === 'MOBIL' ? vehicleCarIconUrl : vehicleMotorcycleOnDeepUrl
  const categoryIconAlt =
    category === 'MOBIL'
      ? `Ilustrasi 3D mobil ${vehicle.merk} ${vehicle.tipe}`
      : `Ilustrasi 3D sepeda motor ${vehicle.merk} ${vehicle.tipe}`

  return (
    <Card
      data-variant-id="card-var10"
      data-vehicle-status={vehicle.status_tagihan}
      className={cn(
        'gap-0 rounded-[var(--jss-radius-lg)] border-0 jss-gradient-cta jss-brand-elevation py-0 text-white ring-0',
        className
      )}
    >
      <CardContent className="min-w-0 space-y-4 px-5 py-5 sm:px-6 sm:py-5">
        <div className="flex min-w-0 items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold leading-[1.25] tracking-[-0.015em] text-white text-balance sm:text-[21px]">
              {vehicle.merk} {vehicle.tipe}
            </h2>
            <p className="mt-1 font-tabular text-base font-normal leading-snug tracking-[0.01em] text-white/95 sm:text-[17px]">
              {vehicle.nopol}
            </p>
            <p className="mt-3.5 text-xs font-normal leading-normal text-white/85 sm:mt-4">
              <span>{isLunas ? 'Masa Pajak Aktif: ' : 'Jatuh Tempo: '}</span>
              <span className="font-tabular">{vehicle.masa_pajak}</span>
            </p>
          </div>

          <div className="flex shrink-0 items-center justify-center">
            <img
              src={categoryIconUrl}
              alt={categoryIconAlt}
              width={112}
              height={112}
              loading="eager"
              decoding="async"
              className="size-24 shrink-0 object-contain select-none drop-shadow-[0_10px_14px_rgba(3,21,48,0.28)] sm:size-28"
            />
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-white/15 pt-3.5 text-xs">
          <div className="min-w-0">
            <dt className="text-[11px] font-normal leading-[1.4] text-white/80">
              Nomor Rangka
            </dt>
            <dd className="mt-0.5 truncate font-tabular text-xs font-semibold leading-[1.4] text-white">
              {vehicle.no_rangka || '-'}
            </dd>
          </div>

          <div className="min-w-0">
            <dt className="text-[11px] font-normal leading-[1.4] text-white/80">
              Nomor Mesin
            </dt>
            <dd className="mt-0.5 truncate font-tabular text-xs font-semibold leading-[1.4] text-white">
              {vehicle.no_mesin || '-'}
            </dd>
          </div>
        </dl>
      </CardContent>
    </Card>
  )
}

/* -------------------------------------------------------------------------- */
/* card-var11: Billing Object Identity Card (Modal Rincian Tagihan)           */
/* -------------------------------------------------------------------------- */

export interface CardVar11Props {
  nopol: string
  merk?: string
  tipe?: string
  jenis?: VehicleCategory
  periode: string
  className?: string
}

/**
 * `card-var11` — Kartu identitas objek pajak ringkas untuk Modal Rincian Tagihan (`dialog-var7`).
 * Menampilkan ikon 3D kategori, nama kendaraan, nopol biru tabular, dan lencana periode.
 */
export function CardVar11({
  nopol,
  merk = '',
  tipe = '',
  jenis,
  periode,
  className,
}: CardVar11Props) {
  const vehicleName =
    [merk, tipe].filter(Boolean).join(' ').trim() || 'Kendaraan Terdaftar Samsat DIY'
  const category = inferVehicleCategory({ jenis, merk, tipe })
  const categoryIconUrl =
    category === 'MOBIL' ? vehicleCarIconUrl : vehicleMotorcycleIconUrl
  const categoryIconAlt =
    category === 'MOBIL'
      ? `Ikon kendaraan mobil ${vehicleName}`
      : `Ikon kendaraan sepeda motor ${vehicleName}`

  return (
    <Card
      data-variant-id="card-var11"
      className={cn(
        'gap-0 rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] py-3.5 ring-0',
        className
      )}
    >
      <CardContent className="min-w-0 px-4">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--jss-radius-sm)] border border-[var(--border-default)] bg-[var(--brand-tint)] p-1.5">
            <img
              src={categoryIconUrl}
              alt={categoryIconAlt}
              width={48}
              height={48}
              loading="eager"
              decoding="async"
              className="size-full object-contain select-none"
            />
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0 flex-1 space-y-0.5">
                <h2 className="min-w-0 text-sm font-semibold leading-snug text-[var(--ink-primary)] sm:text-[15px]">
                  {vehicleName}
                </h2>
                <p className="font-tabular text-sm font-semibold leading-[1.4] tracking-[0.02em] text-[var(--brand-primary)]">
                  {nopol}
                </p>
              </div>

              <BadgeVar1 tone="brand" size="sm" tabular className="shrink-0">
                {periode}
              </BadgeVar1>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
