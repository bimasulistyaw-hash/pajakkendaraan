import * as React from 'react'
import {
  ArrowRight,
  Bell,
  BookOpen,
  Car,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  History,
  Info,
  LogOut,
  QrCode,
  ReceiptText,
  RefreshCw,
  Share2,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  ALERT_VARIANT_META,
  AlertVar1,
  AlertVar2,
  AlertVar3,
  BADGE_VARIANT_META,
  BadgeVar1,
  BadgeVar2,
  BadgeVar3,
  BadgeVar4,
  BadgeVar5,
  BUTTON_VARIANT_META,
  BtnVar1,
  BtnVar2,
  BtnVar3,
  CARD_VARIANT_META,
  CardVar1,
  CardVar2,
  CardVar3,
  CardVar4,
  CardVar5,
  CardVar6,
  CardVar7,
  CardVar8,
  CardVar9,
  CardVar10,
  DIALOG_VARIANT_META,
  DialogVar1,
  DialogVar2,
  DialogVar3,
  DialogVar4,
  DialogVar5,
  DialogVar6,
  DialogVar7,
  EMPTY_VARIANT_META,
  EmptyVar1,
  INPUT_VARIANT_META,
  NOTIFICATION_ROW_META,
  NotificationList,
  NotificationRow,
  InputVar1,
  InputVar2,
  PAGINATION_VARIANT_META,
  PaginationVar1,
  QuickMenuGrid,
  TABLE_VARIANT_META,
  TableVar1,
  TableVar2,
  type DsVariantMeta,
} from '@/components/ds'
import { cn } from '@/lib/utils'
import type {
  BillingDetailResponse,
  CitizenProfile,
  EskkpDocumentData,
  PaidHistoryItem,
  UnpaidYearItem,
  VehicleSummary,
} from '@/types/pkb'

export type DesignSystemVariantCategory =
  | 'Cards'
  | 'Buttons'
  | 'Inputs'
  | 'Badges & Alerts'
  | 'Tables & Dialogs'

export type DesignSystemFilterTab =
  | 'Semua'
  | 'Foundations'
  | DesignSystemVariantCategory

export interface DesignSystemVariantEntry {
  readonly id: string
  readonly name: string
  readonly category: DesignSystemVariantCategory
  readonly reuiBase: string
  readonly usedInScreens: readonly string[]
  readonly description: string
  readonly statesSummary: readonly string[]
  readonly renderPreview: () => React.ReactNode
}

export interface PlannedCardVariantItem {
  readonly id: string
  readonly name: string
  readonly targetTask: string
  readonly usedInScreens: readonly string[]
}

export const DESIGN_SYSTEM_FILTER_TABS: readonly DesignSystemFilterTab[] = [
  'Semua',
  'Foundations',
  'Cards',
  'Buttons',
  'Inputs',
  'Badges & Alerts',
  'Tables & Dialogs',
] as const

export const DESIGN_SYSTEM_VARIANT_CATEGORIES: readonly DesignSystemVariantCategory[] = [
  'Cards',
  'Buttons',
  'Inputs',
  'Badges & Alerts',
  'Tables & Dialogs',
] as const

/**
 * Seluruh varian kartu front-office (`card-var1..card-var6`) telah diekstrak ke
 * `src/components/ds/CardVariants.tsx` dan aktif pada `DESIGN_SYSTEM_VARIANTS`.
 */
export const PLANNED_CARD_VARIANTS: readonly PlannedCardVariantItem[] = [] as const

const SAMPLE_CITIZEN_PROFILE: CitizenProfile = {
  id_jss: 'jss-usr-3471010002',
  nik_masked: '347101******0002',
  nama_lengkap: 'Raden Mas Danang P.',
  nama_pemilik: 'RADEN MAS DANANG P.',
  inisial_avatar: 'DP',
  unit_portal: 'Balaikota Virtual Kota Yogyakarta',
  is_nik_verified: true,
}

const SAMPLE_VEHICLE_ARREARS: VehicleSummary = {
  nopol: 'AB 2481 XZ',
  merk: 'Honda',
  tipe: 'Vario 160 ABS (2022)',
  jenis: 'MOTOR',
  no_rangka: 'MH1KF8123NK098124',
  no_mesin: 'KF81E1928371',
  masa_pajak: '28 Nov 2026',
  status_tagihan: 'MENUNGGAK_2_TAHUN',
  tagihan: {
    periode_akumulasi: [2025, 2026],
    total_nominal: 750000,
    ada_denda: true,
  },
}

const SAMPLE_VEHICLE_CURRENT: VehicleSummary = {
  nopol: 'AB 1892 YQ',
  merk: 'Toyota',
  tipe: 'Avanza 1.5 G MT (2021)',
  jenis: 'MOBIL',
  no_rangka: 'MHFM2BA31NK019821',
  no_mesin: '2NRE8192831',
  masa_pajak: '15 Apr 2027',
  status_tagihan: 'PERIODE_BERJALAN',
  tagihan: {
    periode_akumulasi: [2027],
    total_nominal: 2450000,
    ada_denda: false,
  },
}

const SAMPLE_VEHICLE_PAID: VehicleSummary = {
  nopol: 'AB 2481 XZ',
  merk: 'Honda',
  tipe: 'Vario 160 ABS (2022)',
  jenis: 'MOTOR',
  no_rangka: 'MH1KF8123NK098124',
  no_mesin: 'KF81E1928371',
  masa_pajak: '28 Nov 2027',
  status_tagihan: 'LUNAS',
  tagihan: {
    periode_akumulasi: [],
    total_nominal: 0,
    ada_denda: false,
  },
}

const SAMPLE_UNPAID_OVERDUE: UnpaidYearItem = {
  card_num: 1,
  tahun: 2025,
  status: 'TERTUNGGAK',
  label: '[Card 1] Tahun Pajak 2025 (Tertunggak 12 Bulan)',
  jatuh_tempo: '28 November 2025',
  pokok_pkb: 315000,
  pokok_swdkllj: 35000,
  pokok_pkb_swdkllj: 350000,
  denda_pkb: 40000,
  denda_swdkllj: 10000,
  denda: 50000,
  subtotal: 400000,
}

const SAMPLE_UNPAID_CURRENT: UnpaidYearItem = {
  card_num: 2,
  tahun: 2026,
  status: 'BERJALAN',
  label: '[Card 2] Tahun Pajak 2026 (Periode Berjalan)',
  jatuh_tempo: '28 November 2026',
  pokok_pkb: 315000,
  pokok_swdkllj: 35000,
  pokok_pkb_swdkllj: 350000,
  denda_pkb: 0,
  denda_swdkllj: 0,
  denda: 0,
  subtotal: 350000,
}

const SAMPLE_PAID_HISTORY: PaidHistoryItem = {
  tahun: 2024,
  periode: '2024',
  nominal: 335000,
  pokok_pkb: 300000,
  pokok_swdkllj: 35000,
  pnbp: 0,
  denda_pkb: 0,
  denda_swdkllj: 0,
  ntpn: 'NTPN-20241120-BPD6190',
  status: 'LUNAS',
  tgl_bayar: '20 November 2024',
  masa_pajak_baru: '28 November 2025',
}

const SAMPLE_QR_STRING =
  '00020101021226600016ID.GO.DIY.BPD010215ID102003928192052049311530336054067500005802ID5919SAMSAT PROVINSI DIY6010YOGYAKARTA62220518BILL-DIY-98120000016304A1B2'

const SAMPLE_DETAIL_ACCUMULATED: BillingDetailResponse = {
  nopol: 'AB 2481 XZ',
  periode: '2025 & 2026',
  is_accumulated: true,
  pkb_pokok: 630000,
  swdkllj_pokok: 70000,
  pnbp: 0,
  denda_pkb: 40000,
  denda_swdkllj: 10000,
  denda_akumulasi: 50000,
  total_akumulasi: 750000,
  masa_pajak_baru: '28 November 2027',
}

const SAMPLE_DETAIL_CURRENT: BillingDetailResponse = {
  nopol: 'AB 1892 YQ',
  periode: '2027',
  is_accumulated: false,
  pkb_pokok: 2307000,
  swdkllj_pokok: 143000,
  pnbp: 0,
  denda_pkb: 0,
  denda_swdkllj: 0,
  denda_akumulasi: 0,
  total_akumulasi: 2450000,
  masa_pajak_baru: '15 April 2028',
}

const SAMPLE_ESKKP_DOCUMENT: EskkpDocumentData = {
  source: 'settled',
  nopol: 'AB 2481 XZ',
  merk: 'Honda',
  tipe: 'Vario 160 ABS (2022)',
  nama_pemilik: 'RADEN MAS DANANG P.',
  nik_masked: '347101******0002',
  periode: '2025 & 2026',
  is_accumulated: true,
  masa_pajak_baru: '28 November 2027',
  tgl_bayar: '01 Desember 2026',
  ntpn: 'NTPN-20261201-9812BPD',
  billing_samsat_id: 'BILL-DIY-9812',
  pkb_pokok: 630000,
  pkb_denda: 40000,
  swdkllj_pokok: 70000,
  swdkllj_denda: 10000,
  pnbp_pokok: 0,
  pnbp_denda: 0,
  total_bayar: 750000,
  skkp_download_url: 'https://jss.jogjakota.go.id/api/v2/skkp/NTPN-20261201-9812BPD.pdf',
}

function PreviewStateGroup({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="min-w-0 space-y-2">
      <div className="text-xs font-semibold text-[var(--ink-secondary)]">{label}</div>
      {children}
    </div>
  )
}

function CardVar6InteractivePreview() {
  const [qrisState, setQrisState] = React.useState<'active' | 'expired'>('active')

  return (
    <div className="min-w-0 space-y-6">
      <PreviewStateGroup label="Mode QRIS ASPI Bank BPD DIY (mode='qris')">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setQrisState('active')}
              aria-pressed={qrisState === 'active'}
              className={cn(
                'min-h-11 sm:min-h-9 rounded-[var(--jss-radius-sm)] border px-3 py-1.5 text-xs font-semibold transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
                qrisState === 'active'
                  ? 'border-[var(--brand-primary)] bg-[var(--brand-tint)] text-[var(--brand-deep)]'
                  : 'border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]'
              )}
            >
              QRIS Aktif (<span className="font-tabular">14:59</span>)
            </button>
            <button
              type="button"
              onClick={() => setQrisState('expired')}
              aria-pressed={qrisState === 'expired'}
              className={cn(
                'min-h-11 sm:min-h-9 rounded-[var(--jss-radius-sm)] border px-3 py-1.5 text-xs font-semibold transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
                qrisState === 'expired'
                  ? 'border-[var(--status-danger)] bg-[var(--status-danger-tint)] text-[#9F1239]'
                  : 'border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]'
              )}
            >
              QRIS Kedaluwarsa (<span className="font-tabular">00:00</span>)
            </button>
          </div>

          <div className="mx-auto w-full max-w-lg">
            <CardVar6
              mode="qris"
              qrString={SAMPLE_QR_STRING}
              totalNominal={750000}
              formattedCountdown={qrisState === 'active' ? '14:59' : '00:00'}
              isExpired={qrisState === 'expired'}
            />
          </div>
        </div>
      </PreviewStateGroup>

      <PreviewStateGroup label="Mode Lembar Dokumen Resmi e-SKKP (mode='eskkp')">
        <div className="mx-auto w-full max-w-lg">
          <CardVar6
            mode="eskkp"
            document={SAMPLE_ESKKP_DOCUMENT}
            noRangka="MH1KF8123NK098124"
            noMesin="KF81E1928371"
          />
        </div>
      </PreviewStateGroup>
    </div>
  )
}

function TableVar1InteractivePreview() {
  const [scenario, setScenario] = React.useState<'accumulated' | 'current'>('accumulated')
  const detail =
    scenario === 'accumulated' ? SAMPLE_DETAIL_ACCUMULATED : SAMPLE_DETAIL_CURRENT

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setScenario('accumulated')}
          aria-pressed={scenario === 'accumulated'}
          className={cn(
            'min-h-11 sm:min-h-9 rounded-[var(--jss-radius-sm)] border px-3 py-1.5 text-xs font-semibold transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
            scenario === 'accumulated'
              ? 'border-[var(--brand-primary)] bg-[var(--brand-tint)] text-[var(--brand-deep)]'
              : 'border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]'
          )}
        >
          Akumulasi 2 Thn + Denda (<span className="font-tabular">AB 2481 XZ</span>)
        </button>
        <button
          type="button"
          onClick={() => setScenario('current')}
          aria-pressed={scenario === 'current'}
          className={cn(
            'min-h-11 sm:min-h-9 rounded-[var(--jss-radius-sm)] border px-3 py-1.5 text-xs font-semibold transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
            scenario === 'current'
              ? 'border-[var(--brand-primary)] bg-[var(--brand-tint)] text-[var(--brand-deep)]'
              : 'border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)]'
          )}
        >
          Periode Berjalan Nihil Denda (<span className="font-tabular">AB 1892 YQ</span>)
        </button>
      </div>

      <TableVar1 detail={detail} />
    </div>
  )
}

function DialogVar1InteractivePreview() {
  return (
    <div className="min-w-0 space-y-3">
      <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
        Klik salah satu pemicu di bawah untuk membuka modal konfirmasi{' '}
        <span className="font-tabular font-semibold text-[var(--ink-primary)]">
          dialog-var1
        </span>{' '}
        secara langsung beserta umpan balik toast Sonner.
      </p>
      <div className="flex flex-wrap gap-2.5">
        <DialogVar1
          intent="exit-jss"
          trigger={
            <BtnVar2 leftIcon={<LogOut className="size-4" />}>
              Uji Exit JSS
            </BtnVar2>
          }
          onConfirm={() => {
            toast.info('Simulasi konfirmasi: Kembali ke Beranda JSS')
          }}
        />
        <DialogVar1
          intent="cancel-billing"
          trigger={
            <BtnVar3 emphasis="tint" leftIcon={<XCircle className="size-4" />}>
              Uji Batalkan Billing
            </BtnVar3>
          }
          onConfirm={() => {
            toast.warning('Simulasi konfirmasi: Status transaksi -> CANCELLED')
          }}
        />
        <DialogVar1
          intent="expired"
          trigger={
            <BtnVar2 tone="brand" leftIcon={<Clock className="size-4" />}>
              Uji QRIS Expired
            </BtnVar2>
          }
          onConfirm={() => {
            toast.info('Simulasi konfirmasi: Kunci tagihan dilepas, buat QRIS baru')
          }}
        />
      </div>
    </div>
  )
}

function DialogVar2InteractivePreview() {
  return (
    <div className="min-w-0 space-y-3">
      <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
        Membuka modal bagikan dokumen e-SKKP sah dengan NIK tersamar{' '}
        <span className="font-tabular font-semibold text-[var(--ink-primary)]">
          347101******0002
        </span>{' '}
        dan aksi salin ringkasan ke papan klip.
      </p>
      <div className="flex flex-wrap items-center gap-2.5">
        <DialogVar2
          document={SAMPLE_ESKKP_DOCUMENT}
          trigger={
            <BtnVar2 tone="brand" leftIcon={<Share2 className="size-4" />}>
              Buka Dialog Bagikan e-SKKP
            </BtnVar2>
          }
        />
      </div>
    </div>
  )
}

function DialogVar3InteractivePreview() {
  return (
    <div className="min-w-0 space-y-3">
      <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
        Membuka panel notifikasi pengingat jatuh tempo PKB yang terhubung dengan ikon bel pada
        header beranda.
      </p>
      <div className="flex flex-wrap items-center gap-2.5">
        <DialogVar3
          vehicles={[SAMPLE_VEHICLE_ARREARS, SAMPLE_VEHICLE_CURRENT]}
          onSelectVehicle={(nopol) =>
            toast.info(`Navigasi dari notifikasi menuju tahun pajak ${nopol}`)
          }
          trigger={
            <BtnVar2 tone="brand" leftIcon={<Bell className="size-4" />}>
              Buka Panel Notifikasi (2)
            </BtnVar2>
          }
        />
      </div>
    </div>
  )
}

function DialogVar4InteractivePreview() {
  return (
    <div className="min-w-0 space-y-3">
      <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
        Membuka popover ringkas akun warga (nama, role Warga, dan tombol keluar sesi) tepat di
        bawah pemicu tanpa overlay blur.
      </p>
      <div className="flex flex-wrap items-center gap-2.5">
        <DialogVar4
          profile={SAMPLE_CITIZEN_PROFILE}
          onLogout={() => {
            toast.info('Simulasi: Keluar sesi warga JSS')
          }}
          trigger={
            <BtnVar2 tone="brand" leftIcon={<UserCheck className="size-4" />}>
              Buka Popover Profil Akun
            </BtnVar2>
          }
        />
      </div>
    </div>
  )
}

function DialogVar5InteractivePreview() {
  return (
    <div className="min-w-0 space-y-3">
      <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
        Membuka panduan ringkas 4 langkah pembayaran PKB JSS yang terhubung pada menu cepat Panduan.
      </p>
      <div className="flex flex-wrap items-center gap-2.5">
        <DialogVar5
          trigger={
            <BtnVar2 tone="brand" leftIcon={<BookOpen className="size-4" />}>
              Buka Panduan Bayar PKB
            </BtnVar2>
          }
        />
      </div>
    </div>
  )
}

function InputVar1InteractivePreview() {
  const [query, setQuery] = React.useState('')

  return (
    <div className="min-w-0 max-w-xl space-y-3">
      <InputVar1
        value={query}
        onValueChange={setQuery}
        placeholder="Cari No Kendaraan…"
      />
      <p className="text-[11px] text-[var(--ink-secondary)]">
        Nilai filter aktif:{' '}
        <span className="font-tabular font-semibold text-[var(--ink-primary)]">
          {query.trim() ? `"${query.trim()}"` : '(kosong)'}
        </span>
      </p>
    </div>
  )
}

function InputVar2InteractivePreview() {
  const [selectedYear, setSelectedYear] = React.useState('ALL')
  const [selectedCategory, setSelectedCategory] = React.useState('ALL')
  const yearOptions = React.useMemo(
    () => [
      { label: 'Semua Tahun', value: 'ALL' },
      { label: '2026', value: '2026' },
      { label: '2025', value: '2025' },
      { label: '2024', value: '2024' },
      { label: '2023', value: '2023' },
    ],
    [],
  )
  const categoryOptions = React.useMemo(
    () => [
      { label: 'Semua Jenis', value: 'ALL' },
      { label: 'Roda 2', value: 'MOTOR' },
      { label: 'Roda 4', value: 'MOBIL' },
    ],
    [],
  )

  return (
    <div className="min-w-0 max-w-xl space-y-4">
      <PreviewStateGroup label="Filter Tahun (#/history)">
        <div className="flex flex-col gap-2 min-[375px]:flex-row min-[375px]:items-center sm:gap-2.5">
          <InputVar1
            value=""
            onValueChange={() => {}}
            placeholder="Cari No Kendaraan…"
            containerClassName="flex-1"
          />
          <InputVar2
            value={selectedYear}
            onValueChange={setSelectedYear}
            options={yearOptions}
            className="w-full min-[375px]:w-[138px] sm:w-[156px] shrink-0"
          />
        </div>
      </PreviewStateGroup>
      <PreviewStateGroup label="Filter Roda 2 / Roda 4 (#/daftar-kendaraan)">
        <div className="flex flex-col gap-2 min-[375px]:flex-row min-[375px]:items-center sm:gap-2.5">
          <InputVar1
            value=""
            onValueChange={() => {}}
            placeholder="Cari No Kendaraan…"
            containerClassName="flex-1"
          />
          <InputVar2
            value={selectedCategory}
            onValueChange={setSelectedCategory}
            options={categoryOptions}
            label="Filter jenis kendaraan"
            placeholder="Semua Jenis"
            className="w-full min-[375px]:w-[138px] sm:w-[156px] shrink-0"
          />
        </div>
      </PreviewStateGroup>
    </div>
  )
}

function PaginationVar1InteractivePreview() {
  const [page, setPage] = React.useState(2)

  return (
    <div className="min-w-0 max-w-xl space-y-4">
      <PreviewStateGroup label="Navigasi Multi-Halaman (4 Halaman · Maks. 10 Kartu/Halaman)">
        <PaginationVar1 currentPage={page} totalPages={4} onPageChange={setPage} />
        <p className="text-center text-[11px] text-[var(--ink-secondary)]">
          Halaman aktif:{' '}
          <span className="font-tabular font-semibold text-[var(--ink-primary)]">
            {page} dari 4
          </span>
        </p>
      </PreviewStateGroup>
      <PreviewStateGroup label="Halaman Tunggal (<= 10 Kartu)">
        <PaginationVar1 currentPage={1} totalPages={1} onPageChange={() => {}} />
      </PreviewStateGroup>
    </div>
  )
}

function findMeta(
  collection: readonly DsVariantMeta[],
  id: string
): DsVariantMeta {
  const found = collection.find((item) => item.id === id)
  if (!found) {
    throw new Error(`Variant metadata tidak ditemukan di src/components/ds/: ${id}`)
  }
  return found
}

function createEntry(
  meta: DsVariantMeta,
  category: DesignSystemVariantCategory,
  statesSummary: readonly string[],
  renderPreview: () => React.ReactNode
): DesignSystemVariantEntry {
  return {
    id: meta.id,
    name: meta.name,
    category,
    reuiBase: meta.reuiBase,
    usedInScreens: meta.usedInScreens,
    description: meta.description,
    statesSummary,
    renderPreview,
  }
}

/**
 * Sumber metadata & live renderer terpusat untuk seluruh varian komponen terdaftar
 * di `src/components/ds/` yang ditampilkan pada `#/design-system`.
 */
export const DESIGN_SYSTEM_VARIANTS: readonly DesignSystemVariantEntry[] = [
  createEntry(
    NOTIFICATION_ROW_META,
    'Cards',
    ['Kartu terpisah', 'Kelompok notifikasi baru dan tanggal'],
    () => (
      <NotificationList title="Notifikasi Baru">
        <NotificationRow
          title="Pembayaran berhasil"
          nopol="AB 2481 XZ"
          details="2025–2026 · Rp 750.000"
          secondary={<time dateTime="2026-11-06T06:15:00.000Z">13.15 WIB</time>}
          icon={<CheckCircle2 />}
          tone="success"
          unread
          action={{ label: 'Buka e-SKKP', onClick: () => toast.info('Pratinjau e-SKKP') }}
        />
      </NotificationList>
    )
  ),
  createEntry(
    findMeta(CARD_VARIANT_META, 'card-var1'),
    'Cards',
    ['Beranda Ringkas (Figma)', 'Menunggak 2 Thn', 'Periode Berjalan', 'LUNAS (Tertib Pajak)'],
    () => (
      <div className="min-w-0 space-y-5">
        <PreviewStateGroup label="Mode Beranda Ringkas (Referensi Figma)">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <CardVar1
              compact
              vehicle={SAMPLE_VEHICLE_ARREARS}
              onSelect={(nopol) =>
                toast.info(`Memilih kendaraan ${nopol} (Mode Beranda Ringkas)`)
              }
            />
            <CardVar1
              compact
              vehicle={SAMPLE_VEHICLE_CURRENT}
              onSelect={(nopol) =>
                toast.info(`Memilih kendaraan ${nopol} (Mode Beranda Ringkas)`)
              }
            />
          </div>
        </PreviewStateGroup>

        <PreviewStateGroup label="Mode Daftar Kendaraan (Status Lengkap + Lunas)">
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            <CardVar1
              vehicle={SAMPLE_VEHICLE_ARREARS}
              onSelect={(nopol) =>
                toast.info(`Memilih kendaraan ${nopol} (Status Menunggak 2 Thn)`)
              }
            />
            <CardVar1
              vehicle={SAMPLE_VEHICLE_CURRENT}
              onSelect={(nopol) =>
                toast.info(`Memilih kendaraan ${nopol} (Status Periode Berjalan)`)
              }
            />
            <CardVar1
              vehicle={SAMPLE_VEHICLE_PAID}
              onSelect={(nopol) =>
                toast.success(`Membuka arsip e-SKKP untuk ${nopol} (Status LUNAS)`)
              }
            />
          </div>
        </PreviewStateGroup>
      </div>
    )
  ),

  createEntry(
    findMeta(CARD_VARIANT_META, 'card-var2'),
    'Cards',
    ['Terverifikasi SSO JSS', 'NIK Masked UU PDP'],
    () => (
      <div className="min-w-0 max-w-xl">
        <CardVar2 profile={SAMPLE_CITIZEN_PROFILE} />
      </div>
    )
  ),

  createEntry(
    findMeta(CARD_VARIANT_META, 'card-var3'),
    'Cards',
    ['Tertunggak (Dengan Denda)', 'Periode Berjalan (Nihil Denda)', 'FIFO Lock'],
    () => (
      <div className="min-w-0 grid grid-cols-1 gap-3.5 md:grid-cols-2">
        <CardVar3 item={SAMPLE_UNPAID_OVERDUE} />
        <CardVar3 item={SAMPLE_UNPAID_CURRENT} />
      </div>
    )
  ),

  createEntry(
    findMeta(CARD_VARIANT_META, 'card-var4'),
    'Cards',
    ['Mode Lengkap (Layar 2)', 'Mode Ringkas Riwayat (#/history)'],
    () => (
      <div className="min-w-0 max-w-xl space-y-4">
        <PreviewStateGroup label="Mode Ringkas (#/history)">
          <CardVar4
            compact
            nopol="AB 2481 XZ"
            vehicleName="Honda Vario 160 ABS (2022)"
            jenis="MOTOR"
            item={SAMPLE_PAID_HISTORY}
            onOpenEskkp={(item) =>
              toast.info(`Membuka dokumen arsip e-SKKP Tahun ${item.tahun} (${item.ntpn})`)
            }
          />
        </PreviewStateGroup>
        <PreviewStateGroup label="Mode Lengkap (Layar 2)">
          <CardVar4
            item={SAMPLE_PAID_HISTORY}
            onOpenEskkp={(item) =>
              toast.info(`Membuka dokumen arsip e-SKKP Tahun ${item.tahun} (${item.ntpn})`)
            }
          />
        </PreviewStateGroup>
      </div>
    )
  ),

  createEntry(
    findMeta(CARD_VARIANT_META, 'card-var5'),
    'Cards',
    ['Brand Tint Minimalis (Layar 2)', 'Periode Berjalan + Catatan (Layar 3)'],
    () => (
      <div className="min-w-0 grid grid-cols-1 gap-4 md:grid-cols-2">
        <PreviewStateGroup label="Brand Tint Minimalis (Layar 2)">
          <CardVar5
            periode="2025 & 2026"
            totalNominal={750000}
            isAccumulated
            yearsCount={2}
            tone="blue"
            showNote={false}
            showPeriodBadge={false}
          />
        </PreviewStateGroup>
        <PreviewStateGroup label="Periode Berjalan (Blue Tint + Catatan)">
          <CardVar5
            periode="2027"
            totalNominal={2450000}
            isAccumulated={false}
            tone="blue"
            subNote="Samsat Lock aktif selama 15 menit"
          />
        </PreviewStateGroup>
      </div>
    )
  ),

  createEntry(
    findMeta(CARD_VARIANT_META, 'card-var6'),
    'Cards',
    ['Mode QRIS ASPI (Aktif & Expired)', 'Mode Official e-SKKP Paper'],
    () => <CardVar6InteractivePreview />
  ),

  createEntry(
    findMeta(CARD_VARIANT_META, 'card-var7'),
    'Cards',
    ['Empat kolom setara', 'Bidang ikon selebar kolom', 'Jarak responsif'],
    () => (
      <QuickMenuGrid>
        <CardVar7
          tone="brand"
          title="Tagihan"
          subtitle="Cek antrean aktif"
          icon={<ReceiptText className="size-[22px] stroke-[1.9]" />}
          onClick={() => toast.info('Gulir ke daftar Tagihan akan datang')}
        />
        <CardVar7
          tone="brand"
          title="Riwayat"
          subtitle="Arsip e-SKKP sah"
          icon={<History className="size-[22px] stroke-[1.9]" />}
          onClick={() => toast.info('Navigasi menuju Riwayat Transaksi (#/history)')}
        />
        <CardVar7
          tone="brand"
          title="Kendaraan"
          subtitle="Semua objek DIY"
          icon={<Car className="size-[22px] stroke-[1.9]" />}
          onClick={() => toast.info('Navigasi menuju Daftar Kendaraan (#/daftar-kendaraan)')}
        />
        <CardVar7
          tone="success"
          title="Panduan"
          subtitle="Tata cara & FIFO"
          icon={<BookOpen className="size-[22px] stroke-[1.9]" />}
          onClick={() => toast.success('Membuka modal Panduan Bayar PKB')}
        />
      </QuickMenuGrid>
    )
  ),

  createEntry(
    findMeta(CARD_VARIANT_META, 'card-var8'),
    'Cards',
    ['JSS CTA Gradient', '3D Mascot Overflow'],
    () => (
      <div className="min-w-0 max-w-3xl">
        <CardVar8 />
      </div>
    )
  ),

  createEntry(
    findMeta(CARD_VARIANT_META, 'card-var9'),
    'Cards',
    ['Collapsed State', 'Expanded Nomor Rangka & Mesin'],
    () => (
      <div className="min-w-0 max-w-xl space-y-2.5">
        <CardVar9 vehicle={SAMPLE_VEHICLE_ARREARS} />
        <CardVar9 vehicle={SAMPLE_VEHICLE_CURRENT} defaultExpanded />
      </div>
    )
  ),

  createEntry(
    findMeta(CARD_VARIANT_META, 'card-var10'),
    'Cards',
    ['Sepeda Motor (On-Deep)', 'Mobil (3D Category)'],
    () => (
      <div className="min-w-0 grid grid-cols-1 gap-3.5 md:grid-cols-2">
        <CardVar10 vehicle={SAMPLE_VEHICLE_ARREARS} />
        <CardVar10 vehicle={SAMPLE_VEHICLE_CURRENT} />
      </div>
    )
  ),

  createEntry(
    findMeta(EMPTY_VARIANT_META, 'empty-var1'),
    'Cards',
    ['Default (Stacked Cards)', 'Filter Kosong + Aksi Reset'],
    () => (
      <div className="min-w-0 grid grid-cols-1 gap-4 md:grid-cols-2">
        <PreviewStateGroup label="Default Kosong">
          <EmptyVar1
            title="Belum ada kendaraan terdaftar"
            description="Kendaraan atas nama NIK Anda akan tampil di sini setelah sinkronisasi Samsat DIY selesai."
          />
        </PreviewStateGroup>
        <PreviewStateGroup label="Hasil Pencarian Kosong + Aksi Reset">
          <EmptyVar1
            title="Kendaraan tidak ditemukan"
            description="Tidak ada nomor polisi yang cocok dengan kata kunci atau filter jenis kendaraan aktif."
            actions={
              <BtnVar2
                tone="brand"
                onClick={() => toast.info('Filter pencarian direset')}
              >
                Reset Filter
              </BtnVar2>
            }
          />
        </PreviewStateGroup>
      </div>
    )
  ),

  createEntry(
    findMeta(BUTTON_VARIANT_META, 'btn-var1'),
    'Buttons',
    ['Default CTA', 'Loading Lock', 'Disabled', 'Full Width'],
    () => (
      <div className="min-w-0 space-y-4">
        <PreviewStateGroup label="Status Interaktif">
          <div className="flex flex-wrap items-center gap-2.5">
            <BtnVar1
              leftIcon={<QrCode className="size-4 text-[var(--accent-gold)]" />}
              rightIcon={<ArrowRight className="size-4" />}
              onClick={() => toast.info('Aksi btn-var1: Lanjut ke pembayaran QRIS')}
            >
              Bayar QRIS BPD DIY
            </BtnVar1>
            <BtnVar1 loading loadingText="Mengunci Tagihan...">
              Bayar QRIS BPD DIY
            </BtnVar1>
            <BtnVar1 disabled>Nonaktif</BtnVar1>
          </div>
        </PreviewStateGroup>
        <PreviewStateGroup label="Lebar Penuh (Mobile Thumb-Zone)">
          <BtnVar1
            fullWidth
            leftIcon={<Download className="size-4 text-[var(--accent-gold)]" />}
            onClick={() => toast.success('Simulasi unduh dokumen PDF e-SKKP')}
          >
            Unduh Dokumen PDF Resmi (Rp 750.000)
          </BtnVar1>
        </PreviewStateGroup>
      </div>
    )
  ),

  createEntry(
    findMeta(BUTTON_VARIANT_META, 'btn-var2'),
    'Buttons',
    ['Neutral', 'Brand Tone', 'Loading', 'Disabled'],
    () => (
      <div className="min-w-0 space-y-4">
        <PreviewStateGroup label="Variasi Nada (Neutral & Brand)">
          <div className="flex flex-wrap items-center gap-2.5">
            <BtnVar2
              tone="neutral"
              leftIcon={<RefreshCw className="size-4" />}
              onClick={() => toast.info('Menunggu penyelesaian pembayaran QRIS')}
            >
              Cek Status
            </BtnVar2>
            <BtnVar2
              tone="brand"
              leftIcon={<FileText className="size-4" />}
              onClick={() => toast.info('Membuka arsip dokumen e-SKKP')}
            >
              Bukti e-SKKP
            </BtnVar2>
            <BtnVar2 tone="neutral" loading loadingText="Memeriksa...">
              Cek Status
            </BtnVar2>
            <BtnVar2 tone="neutral" disabled>
              Nonaktif
            </BtnVar2>
          </div>
        </PreviewStateGroup>
      </div>
    )
  ),

  createEntry(
    findMeta(BUTTON_VARIANT_META, 'btn-var3'),
    'Buttons',
    ['Tint (Layar QRIS)', 'Solid (Modal)', 'Loading', 'Disabled'],
    () => (
      <div className="min-w-0 space-y-4">
        <PreviewStateGroup label="Emphasis Tint & Solid">
          <div className="flex flex-wrap items-center gap-2.5">
            <BtnVar3
              emphasis="tint"
              leftIcon={<XCircle className="size-4" />}
              onClick={() => toast.warning('Pemicu dialog pembatalan billing')}
            >
              Batalkan Billing
            </BtnVar3>
            <BtnVar3
              emphasis="solid"
              leftIcon={<XCircle className="size-4" />}
              onClick={() => toast.error('Konfirmasi pembatalan destruktif')}
            >
              Ya, Batalkan Billing
            </BtnVar3>
            <BtnVar3 emphasis="tint" loading loadingText="Membatalkan...">
              Batalkan
            </BtnVar3>
            <BtnVar3 emphasis="tint" disabled>
              Nonaktif
            </BtnVar3>
          </div>
        </PreviewStateGroup>
      </div>
    )
  ),

  createEntry(
    findMeta(INPUT_VARIANT_META, 'input-var1'),
    'Inputs',
    ['Default Placeholder', 'Live Clear Button', 'Focus Ring'],
    () => <InputVar1InteractivePreview />
  ),

  createEntry(
    findMeta(INPUT_VARIANT_META, 'input-var2'),
    'Inputs',
    ['Inline With Input (@reui/c-select-13)', 'Year Selector'],
    () => <InputVar2InteractivePreview />
  ),

  createEntry(
    findMeta(BADGE_VARIANT_META, 'badge-var1'),
    'Badges & Alerts',
    ['Brand Tint', 'Gold Accent', 'Tabular ID'],
    () => (
      <div className="flex flex-wrap items-center gap-2">
        <BadgeVar1 tone="brand">Akumulasi 2025 &amp; 2026</BadgeVar1>
        <BadgeVar1 tone="gold" dot>
          QRIS BPD DIY
        </BadgeVar1>
        <BadgeVar1 tone="brand" mono>
          BILL-DIY-9812
        </BadgeVar1>
      </div>
    )
  ),

  createEntry(
    findMeta(BADGE_VARIANT_META, 'badge-var2'),
    'Badges & Alerts',
    ['Default Dot', 'Pulse Dot', 'Tabular Denda'],
    () => (
      <div className="flex flex-wrap items-center gap-2">
        <BadgeVar2>Menunggak 2 Thn</BadgeVar2>
        <BadgeVar2 pulseDot>Tertunggak 12 Bulan</BadgeVar2>
        <BadgeVar2 dot={false} mono>
          Denda Rp 50.000
        </BadgeVar2>
      </div>
    )
  ),

  createEntry(
    findMeta(BADGE_VARIANT_META, 'badge-var3'),
    'Badges & Alerts',
    ['Periode Berjalan', 'Urutan FIFO', 'Countdown Lock'],
    () => (
      <div className="flex flex-wrap items-center gap-2">
        <BadgeVar3>Periode Berjalan</BadgeVar3>
        <BadgeVar3 dot={false}>Wajib Sekuensial FIFO</BadgeVar3>
        <BadgeVar3 mono icon={<Clock className="size-3" />}>
          14:59
        </BadgeVar3>
      </div>
    )
  ),

  createEntry(
    findMeta(BADGE_VARIANT_META, 'badge-var4'),
    'Badges & Alerts',
    ['Terverifikasi', 'LUNAS', 'SAH ELEKTRONIK'],
    () => (
      <div className="flex flex-wrap items-center gap-2">
        <BadgeVar4 icon={<ShieldCheck className="size-3" />} dot={false}>
          Terverifikasi
        </BadgeVar4>
        <BadgeVar4>LUNAS (Tertib Pajak)</BadgeVar4>
        <BadgeVar4 mono icon={<CheckCircle2 className="size-3" />} dot={false}>
          SAH ELEKTRONIK
        </BadgeVar4>
        <BadgeVar4 size="default" dot={false}>
          Sinkron Samsat
        </BadgeVar4>
      </div>
    )
  ),

  createEntry(
    findMeta(BADGE_VARIANT_META, 'badge-var5'),
    'Badges & Alerts',
    ['Default (Kartu & Header)', 'Compact sm (Settlement & e-SKKP)'],
    () => (
      <div className="flex flex-wrap items-center gap-2.5">
        <BadgeVar5>AB 2481 XZ</BadgeVar5>
        <BadgeVar5>AB 1892 YQ</BadgeVar5>
        <BadgeVar5 size="sm">AB 2481 XZ</BadgeVar5>
      </div>
    )
  ),

  createEntry(
    findMeta(ALERT_VARIANT_META, 'alert-var1'),
    'Badges & Alerts',
    ['Default Samsat Sync'],
    () => <AlertVar1 />
  ),

  createEntry(
    findMeta(ALERT_VARIANT_META, 'alert-var2'),
    'Badges & Alerts',
    ['Default Samsat Lock 15m'],
    () => <AlertVar2 />
  ),

  createEntry(
    findMeta(ALERT_VARIANT_META, 'alert-var3'),
    'Badges & Alerts',
    ['Default All-Paid Success'],
    () => <AlertVar3 />
  ),

  createEntry(
    findMeta(TABLE_VARIANT_META, 'table-var1'),
    'Tables & Dialogs',
    ['Akumulasi + Denda', 'Periode Berjalan Nihil Denda'],
    () => <TableVar1InteractivePreview />
  ),

  createEntry(
    findMeta(TABLE_VARIANT_META, 'table-var2'),
    'Tables & Dialogs',
    ['Official 4-Column e-SKKP', 'Print Ready'],
    () => <TableVar2 document={SAMPLE_ESKKP_DOCUMENT} />
  ),

  createEntry(
    findMeta(PAGINATION_VARIANT_META, 'pagination-var1'),
    'Tables & Dialogs',
    ['No Labels (@reui/c-pagination-2)', 'Active Page', 'Single Page'],
    () => <PaginationVar1InteractivePreview />
  ),

  createEntry(
    findMeta(DIALOG_VARIANT_META, 'dialog-var1'),
    'Tables & Dialogs',
    ['exit-jss', 'cancel-billing', 'expired'],
    () => <DialogVar1InteractivePreview />
  ),

  createEntry(
    findMeta(DIALOG_VARIANT_META, 'dialog-var2'),
    'Tables & Dialogs',
    ['Share Summary', 'Clipboard + Toast'],
    () => <DialogVar2InteractivePreview />
  ),

  createEntry(
    findMeta(DIALOG_VARIANT_META, 'dialog-var3'),
    'Tables & Dialogs',
    ['Notification List (2)', 'Deep-Link ke Tahun Pajak'],
    () => <DialogVar3InteractivePreview />
  ),

  createEntry(
    findMeta(DIALOG_VARIANT_META, 'dialog-var4'),
    'Tables & Dialogs',
    ['Avatar Header Trigger', 'CardVar2 + UU PDP Masked NIK'],
    () => <DialogVar4InteractivePreview />
  ),

  createEntry(
    findMeta(DIALOG_VARIANT_META, 'dialog-var5'),
    'Tables & Dialogs',
    ['4 Langkah Bayar PKB', 'Bebas Biaya Admin'],
    () => <DialogVar5InteractivePreview />
  ),

  createEntry(
    findMeta(DIALOG_VARIANT_META, 'dialog-var6'),
    'Tables & Dialogs',
    ['Info Trigger (Icon XS)', 'Popover Penjelasan FIFO'],
    () => (
      <div className="flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-primary)]">
        <span>Tagihan Belum Terbayar</span>
        <DialogVar6 description="Sesuai aturan Samsat DIY, tahun tertunggak dan periode berjalan dibayarkan berurutan dalam satu transaksi QRIS." />
        <Info className="sr-only" aria-hidden="true" />
      </div>
    )
  ),

  createEntry(
    findMeta(DIALOG_VARIANT_META, 'dialog-var7'),
    'Tables & Dialogs',
    ['Rincian dan total tagihan', 'Konfirmasi sebelum membuat QRIS'],
    () => (
      <div className="min-w-0 space-y-3">
        <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
          Periksa komponen dan total tagihan, lalu centang konfirmasi untuk mengaktifkan pembayaran QRIS.
        </p>
        <DialogVar7
          billingDetail={SAMPLE_DETAIL_ACCUMULATED}
          onConfirmPay={() => {
            toast.success('Simulasi: Lanjut terbitkan Dynamic QRIS Bank BPD DIY')
          }}
          trigger={
            <BtnVar2 tone="brand" leftIcon={<QrCode className="size-4" />}>
              Buka Modal Rincian Tagihan
            </BtnVar2>
          }
        />
      </div>
    )
  ),
] as const

/**
 * Memfilter daftar varian terdaftar berdasarkan kata kunci pencarian (ID, nama, basis @reui,
 * layar penggunaan, deskripsi) dan tab kategori aktif.
 */
export function filterDesignSystemVariants(
  variants: readonly DesignSystemVariantEntry[],
  searchQuery: string,
  activeTab: DesignSystemFilterTab
): DesignSystemVariantEntry[] {
  const normalizedQuery = searchQuery.trim().toLowerCase()

  return variants.filter((variant) => {
    if (
      activeTab !== 'Semua' &&
      activeTab !== 'Foundations' &&
      variant.category !== activeTab
    ) {
      return false
    }

    if (!normalizedQuery) {
      return true
    }

    const searchableFields = [
      variant.id,
      variant.name,
      variant.category,
      variant.reuiBase,
      variant.description,
      ...variant.usedInScreens,
      ...variant.statesSummary,
    ]

    return searchableFields.some((field) =>
      field.toLowerCase().includes(normalizedQuery)
    )
  })
}

/**
 * Menghitung jumlah varian terdaftar untuk setiap tab kategori filter.
 */
export function getVariantCountsByTab(
  variants: readonly DesignSystemVariantEntry[]
): Record<DesignSystemFilterTab, number> {
  const counts: Record<DesignSystemFilterTab, number> = {
    Semua: variants.length,
    Foundations: 4,
    Cards: 0,
    Buttons: 0,
    Inputs: 0,
    'Badges & Alerts': 0,
    'Tables & Dialogs': 0,
  }

  for (const item of variants) {
    counts[item.category] += 1
  }

  return counts
}
