import * as React from 'react'
import {
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  FileCheck2,
  Info,
  LogOut,
  Share2,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { vehicleCarIconUrl, vehicleMotorcycleIconUrl } from '@/assets/brand'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover'
import { cn, formatRupiah, inferVehicleCategory } from '@/lib/utils'
import type {
  BillingDetailResponse,
  CitizenProfile,
  EskkpDocumentData,
  VehicleSummary,
} from '@/types/pkb'
import { AlertVar2 } from './AlertVariants'
import { BadgeVar1, BadgeVar2, BadgeVar3, BadgeVar4 } from './BadgeVariants'
import { BtnVar1, BtnVar2, BtnVar3, type DsVariantMeta } from './ButtonVariants'
import { CardVar5 } from './CardVariants'
import { TableVar1 } from './TableVariants'

export type DialogVariantId =
  | 'dialog-var1'
  | 'dialog-var2'
  | 'dialog-var3'
  | 'dialog-var4'
  | 'dialog-var5'
  | 'dialog-var6'
  | 'dialog-var7'

export const DIALOG_VARIANT_META: readonly DsVariantMeta<DialogVariantId>[] = [
  {
    id: 'dialog-var1',
    name: 'Confirmation AlertDialog',
    category: 'Dialogs',
    reuiBase: 'AlertDialog (base-nova)',
    usedInScreens: ['Layar 1 (Keluar JSS)', 'Layar 4 (Batalkan / Expired)'],
    description:
      'Dialog konfirmasi non-blocking pengganti dialog bawaan browser untuk keluar ke Beranda JSS, pembatalan kode billing, dan notifikasi QRIS kedaluwarsa.',
  },
  {
    id: 'dialog-var2',
    name: 'Share e-SKKP Dialog',
    category: 'Dialogs',
    reuiBase: 'Dialog (base-nova) + Sonner',
    usedInScreens: ['Layar 6'],
    description:
      'Modal ringkasan e-SKKP sah dengan salin teks ringkas ke clipboard (NIK tetap tersamar) dan umpan balik toast Sonner.',
  },
  {
    id: 'dialog-var3',
    name: 'Tax Notification Center Dialog',
    category: 'Dialogs',
    reuiBase: 'Dialog (base-nova) + badge-var2/3',
    usedInScreens: ['Layar 1 (Beranda)'],
    description:
      'Panel notifikasi pengingat jatuh tempo dan tunggakan PKB yang dipicu oleh ikon bel ber-badge pada header beranda.',
  },
  {
    id: 'dialog-var4',
    name: 'Citizen SSO Profile Popover',
    category: 'Dialogs',
    reuiBase: 'Popover (base-nova) + badge-var1 + btn-var3',
    usedInScreens: ['Layar 1 (Beranda)'],
    description:
      'Popover ringkas akun warga JSS yang menempel tepat di bawah tombol avatar beranda tanpa overlay blur, hanya menampilkan nama, role (Warga), dan tombol keluar sesi.',
  },
  {
    id: 'dialog-var5',
    name: 'PKB Payment Guide Dialog',
    category: 'Dialogs',
    reuiBase: 'Dialog (base-nova) + badge-var4',
    usedInScreens: ['Layar 1 (Beranda)'],
    description:
      'Modal panduan ringkas alur pembayaran PKB JSS (aturan FIFO, Samsat Lock 15 menit, QRIS BPD DIY, dan e-SKKP digital) yang dibuka dari menu cepat Panduan.',
  },
  {
    id: 'dialog-var6',
    name: 'Inline Context Info Popover',
    category: 'Dialogs',
    reuiBase: 'Popover (base-nova) + Button (ghost / icon-xs)',
    usedInScreens: ['Layar 2 (Pilih Tahun Pajak)'],
    description:
      'Tombol ikon info ringkas dengan popover kontekstual untuk menyembunyikan catatan aturan FIFO Samsat DIY agar judul section tetap bersih.',
  },
  {
    id: 'dialog-var7',
    name: 'Billing Detail Confirmation Dialog',
    category: 'Dialogs',
    reuiBase: 'Dialog (base-nova) + table-var1 + card-var5',
    usedInScreens: ['Layar 2 (Pilih Tahun Pajak — Klik Bayar)'],
    description:
      'Dialog untuk meninjau komponen dan total tagihan, lalu mengonfirmasi rincian sebelum membuat QRIS.',
  },
] as const

export type DialogVar1Intent = 'exit-jss' | 'cancel-billing' | 'expired' | 'custom'
export type DialogVar1ConfirmVariant = 'primary' | 'destructive' | 'warning'

interface IntentDefaults {
  title: string
  description: string
  confirmLabel: string
  cancelLabel: string
  confirmVariant: DialogVar1ConfirmVariant
  hideCancel: boolean
  mediaClass: string
  icon: React.ReactNode
}

const DIALOG_VAR1_DEFAULTS: Record<DialogVar1Intent, IntentDefaults> = {
  'exit-jss': {
    title: 'Kembali ke Beranda JSS?',
    description:
      'Anda akan meninggalkan layanan Pajak Kendaraan (PKB) dan kembali ke beranda utama aplikasi Jogja Smart Service.',
    confirmLabel: 'Keluar ke Beranda JSS',
    cancelLabel: 'Tetap di Layanan PKB',
    confirmVariant: 'primary',
    hideCancel: false,
    mediaClass: 'bg-[var(--brand-tint)] text-[var(--brand-primary)]',
    icon: <LogOut className="size-5" aria-hidden="true" />,
  },
  'cancel-billing': {
    title: 'Batalkan Kode Billing QRIS?',
    description:
      'Kode billing aktif akan dibatalkan dan penguncian tagihan di Samsat DIY dilepas otomatis. Anda dapat membuat kode QRIS baru kapan saja.',
    confirmLabel: 'Ya, Batalkan Billing',
    cancelLabel: 'Lanjutkan Pembayaran',
    confirmVariant: 'destructive',
    hideCancel: false,
    mediaClass: 'bg-[var(--status-danger-tint)] text-[var(--status-danger)]',
    icon: <XCircle className="size-5" aria-hidden="true" />,
  },
  expired: {
    title: 'Masa Berlaku QRIS Habis (15:00)',
    description:
      'Batas waktu pembayaran 15 menit telah berakhir. Kunci tagihan dilepas otomatis oleh Samsat DIY agar Anda dapat membuat kode QRIS baru.',
    confirmLabel: 'Buat QRIS Baru',
    cancelLabel: 'Tutup',
    confirmVariant: 'warning',
    hideCancel: true,
    mediaClass: 'bg-[var(--status-warning-tint)] text-[var(--status-warning)]',
    icon: <Clock className="size-5" aria-hidden="true" />,
  },
  custom: {
    title: 'Konfirmasi Tindakan',
    description: 'Pastikan Anda ingin melanjutkan tindakan ini.',
    confirmLabel: 'Lanjutkan',
    cancelLabel: 'Batal',
    confirmVariant: 'primary',
    hideCancel: false,
    mediaClass: 'bg-[var(--brand-tint)] text-[var(--brand-primary)]',
    icon: <LogOut className="size-5" aria-hidden="true" />,
  },
}

const CONFIRM_VARIANT_CLASSES: Record<DialogVar1ConfirmVariant, string> = {
  primary:
    'jss-gradient-cta text-white border-0 hover:opacity-95 focus-visible:ring-[var(--brand-primary)]/40',
  destructive:
    'bg-[var(--status-danger)] text-white border-0 hover:bg-[#BE123C] focus-visible:ring-[var(--status-danger)]/40',
  warning:
    'bg-[var(--status-warning)] text-white border-0 hover:bg-[#B45309] focus-visible:ring-[var(--status-warning)]/40',
}

export interface DialogVar1Props {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Elemen pemicu opsional (dirender lewat `@base-ui` `render` prop). */
  trigger?: React.ReactElement
  intent?: DialogVar1Intent
  title?: React.ReactNode
  description?: React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  confirmVariant?: DialogVar1ConfirmVariant
  hideCancel?: boolean
  isConfirmLoading?: boolean
  closeOnConfirm?: boolean
  icon?: React.ReactNode
  onConfirm?: () => void | Promise<void>
  onCancel?: () => void
  className?: string
}

/**
 * `dialog-var1` — Modal konfirmasi `@reui` `AlertDialog` untuk keluar ke JSS, batal billing, dan QRIS kedaluwarsa.
 */
export function DialogVar1({
  open,
  onOpenChange,
  trigger,
  intent = 'exit-jss',
  title,
  description,
  confirmLabel,
  cancelLabel,
  confirmVariant,
  hideCancel,
  isConfirmLoading = false,
  closeOnConfirm = true,
  icon,
  onConfirm,
  onCancel,
  className,
}: DialogVar1Props) {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const isControlled = open !== undefined
  const resolvedOpen = isControlled ? open : internalOpen

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setInternalOpen(nextOpen)
      }
      onOpenChange?.(nextOpen)
    },
    [isControlled, onOpenChange]
  )

  const defaults = DIALOG_VAR1_DEFAULTS[intent]
  const resolvedVariant = confirmVariant ?? defaults.confirmVariant
  const resolvedHideCancel = hideCancel ?? defaults.hideCancel

  const handleConfirm = async () => {
    await onConfirm?.()
    if (closeOnConfirm) {
      handleOpenChange(false)
    }
  }

  return (
    <AlertDialog open={resolvedOpen} onOpenChange={handleOpenChange}>
      {trigger ? <AlertDialogTrigger render={trigger} /> : null}
      <AlertDialogContent
        data-variant-id="dialog-var1"
        className={cn(
          'sm:max-w-md rounded-[var(--jss-radius-lg)] bg-[var(--surface-card)] p-4',
          className
        )}
      >
        <AlertDialogHeader>
          <AlertDialogMedia
            className={cn('rounded-[var(--jss-radius-md)]', defaults.mediaClass)}
          >
            {icon ?? defaults.icon}
          </AlertDialogMedia>
          <AlertDialogTitle className="text-sm sm:text-base font-bold text-[var(--ink-primary)]">
            {title ?? defaults.title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs sm:text-[13px] leading-relaxed text-[var(--ink-secondary)]">
            {description ?? defaults.description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="mt-1 bg-[var(--surface-base)] border-[var(--border-default)]">
          {!resolvedHideCancel ? (
            <AlertDialogCancel
              onClick={onCancel}
              disabled={isConfirmLoading}
              className="min-h-11 h-auto px-4 py-2.5 rounded-[var(--jss-radius-md)] font-semibold text-xs sm:text-sm border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)]"
            >
              {cancelLabel ?? defaults.cancelLabel}
            </AlertDialogCancel>
          ) : null}
          <AlertDialogAction
            type="button"
            onClick={() => void handleConfirm()}
            disabled={isConfirmLoading}
            aria-busy={isConfirmLoading || undefined}
            className={cn(
              'min-h-11 h-auto px-4 py-2.5 rounded-[var(--jss-radius-md)] font-bold text-xs sm:text-sm',
              CONFIRM_VARIANT_CLASSES[resolvedVariant]
            )}
          >
            {isConfirmLoading ? 'Memproses...' : (confirmLabel ?? defaults.confirmLabel)}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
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

/**
 * Menyusun teks ringkasan e-SKKP sah untuk dibagikan atau disalin ke clipboard (tanpa NIK plaintext).
 */
export function buildEskkpShareSummary(doc: EskkpDocumentData): string {
  return [
    'BUKTI PELUNASAN PAJAK KENDARAAN (e-SKKP SAH)',
    'Pemda D.I. Yogyakarta • Samsat DIY × Bank BPD DIY via JSS',
    `Nopol: ${doc.nopol} (${doc.merk} ${doc.tipe})`,
    `Pemilik: ${doc.nama_pemilik} (NIK ${doc.nik_masked})`,
    `Periode Pajak: ${doc.periode}`,
    `Masa Pajak Baru: ${doc.masa_pajak_baru}`,
    `Total Pelunasan Sah: ${formatRupiah(doc.total_bayar)}`,
    `NTPN BPD DIY: ${doc.ntpn}`,
    `Dokumen Resmi: ${doc.skkp_download_url}`,
  ].join('\n')
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fallback to execCommand below when Clipboard API is restricted.
    }
  }

  if (typeof window === 'undefined' || typeof window.document === 'undefined') {
    return false
  }

  const textarea = window.document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  window.document.body.appendChild(textarea)
  textarea.select()

  try {
    return window.document.execCommand('copy')
  } catch {
    return false
  } finally {
    window.document.body.removeChild(textarea)
  }
}

export interface DialogVar2Props {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Elemen pemicu opsional (dirender lewat `@base-ui` `render` prop). */
  trigger?: React.ReactElement
  document?: EskkpDocumentData
  summaryText?: string
  title?: string
  description?: string
  onCopySuccess?: (copiedText: string) => void
  onShareNative?: (copiedText: string) => void
  className?: string
}

/**
 * `dialog-var2` — Modal `Dialog` Bagikan e-SKKP dengan aksi salin ringkasan + umpan balik `Sonner` toast.
 */
export function DialogVar2({
  open,
  onOpenChange,
  trigger,
  document: docData = SAMPLE_ESKKP_DOCUMENT,
  summaryText,
  title = 'Bagikan Dokumen e-SKKP Sah',
  description = 'Salin ringkasan resmi pelunasan pajak kendaraan atau bagikan tautan verifikasi e-SKKP.',
  onCopySuccess,
  onShareNative,
  className,
}: DialogVar2Props) {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const copyTimerRef = React.useRef<number | null>(null)

  const isControlled = open !== undefined
  const resolvedOpen = isControlled ? open : internalOpen

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setInternalOpen(nextOpen)
      }
      if (!nextOpen) {
        setCopied(false)
      }
      onOpenChange?.(nextOpen)
    },
    [isControlled, onOpenChange]
  )

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const resolvedSummary = React.useMemo(
    () => summaryText ?? buildEskkpShareSummary(docData),
    [docData, summaryText]
  )

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(resolvedSummary)
    if (ok) {
      setCopied(true)
      toast.success('Ringkasan e-SKKP berhasil disalin ke papan klip', {
        description: `NTPN ${docData.ntpn} siap dibagikan.`,
        duration: 3500,
      })
      onCopySuccess?.(resolvedSummary)

      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
      }, 1800)
      return
    }

    toast.error('Tidak dapat menyalin ke papan klip', {
      description: 'Silakan salin teks ringkasan secara manual.',
      duration: 3500,
    })
  }

  const canWebShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const handleNativeShare = async () => {
    if (onShareNative) {
      onShareNative(resolvedSummary)
      return
    }
    if (!canWebShare) return

    try {
      await navigator.share({
        title: `e-SKKP Sah ${docData.nopol}`,
        text: resolvedSummary,
      })
      toast.success('Ringkasan e-SKKP siap dibagikan', { duration: 3500 })
    } catch {
      // User dismissed native share sheet; no error toast needed.
    }
  }

  return (
    <Dialog open={resolvedOpen} onOpenChange={handleOpenChange}>
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent
        data-variant-id="dialog-var2"
        className={cn(
          'sm:max-w-md rounded-[var(--jss-radius-lg)] bg-[var(--surface-card)] p-4',
          className
        )}
      >
        <DialogHeader className="pr-8">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--jss-radius-sm)] bg-[var(--status-success-tint)] text-[var(--status-success)]">
              <FileCheck2 className="size-4" aria-hidden="true" />
            </span>
            <BadgeVar4 size="sm" tabular dot>
              SAH ELEKTRONIK
            </BadgeVar4>
          </div>
          <DialogTitle className="text-sm sm:text-base font-bold text-[var(--ink-primary)] pt-1">
            {title}
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-[13px] leading-relaxed text-[var(--ink-secondary)]">
            {description}
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-default)] pb-2">
            <span className="font-tabular font-bold tracking-[0.03em] text-[var(--ink-primary)]">
              {docData.nopol}
            </span>
            <span className="font-tabular font-bold text-[var(--brand-primary)]">
              {formatRupiah(docData.total_bayar)}
            </span>
          </div>
          <dl className="space-y-1 text-[11px]">
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--ink-muted)]">Pemilik</dt>
              <dd className="font-semibold text-[var(--ink-primary)] text-right">
                {docData.nama_pemilik}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--ink-muted)]">NTPN BPD</dt>
              <dd className="font-tabular font-bold text-[var(--brand-deep)] text-right">
                {docData.ntpn}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--ink-muted)]">Masa Pajak Baru</dt>
              <dd className="font-tabular font-bold text-[#065F46] text-right">
                {docData.masa_pajak_baru}
              </dd>
            </div>
          </dl>
        </div>

        <DialogFooter className="bg-[var(--surface-base)] border-[var(--border-default)] sm:justify-between">
          <div className="flex flex-col-reverse sm:flex-row gap-2 w-full">
            <DialogClose
              render={
                <BtnVar2 className="sm:w-auto">Tutup</BtnVar2>
              }
            />
            {canWebShare || onShareNative ? (
              <BtnVar2
                tone="brand"
                leftIcon={<Share2 className="size-4" />}
                onClick={() => void handleNativeShare()}
              >
                Kirim
              </BtnVar2>
            ) : null}
            <BtnVar1
              className="flex-1"
              leftIcon={
                copied ? (
                  <Check className="size-4 text-[var(--accent-gold)]" />
                ) : (
                  <Copy className="size-4 text-[var(--accent-gold)]" />
                )
              }
              onClick={() => void handleCopy()}
            >
              {copied ? 'Ringkasan Tersalin' : 'Salin Ringkasan e-SKKP'}
            </BtnVar1>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* -------------------------------------------------------------------------- */
/* dialog-var3: Tax Notification Center Dialog                                */
/* -------------------------------------------------------------------------- */

export interface DialogVar3Props {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: React.ReactElement
  vehicles: readonly VehicleSummary[]
  onSelectVehicle?: (nopol: string) => void
  className?: string
}

/**
 * `dialog-var3` — Panel Notifikasi Tagihan Pajak Kendaraan untuk ikon bel di Header Beranda.
 */
export function DialogVar3({
  open,
  onOpenChange,
  trigger,
  vehicles,
  onSelectVehicle,
  className,
}: DialogVar3Props) {
  const unpaidVehicles = vehicles.filter((v) => v.status_tagihan !== 'LUNAS')

  const handleSelectItem = (nopol: string) => {
    onOpenChange?.(false)
    onSelectVehicle?.(nopol)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent
        data-variant-id="dialog-var3"
        className={cn(
          'max-w-md rounded-[var(--jss-radius-lg)] border-[var(--border-default)] bg-[var(--surface-card)]',
          className
        )}
      >
        <DialogHeader>
          <div className="flex items-center gap-2">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--jss-radius-sm)] bg-[var(--brand-tint)] text-[var(--brand-primary)]">
              <Bell className="size-4" aria-hidden="true" />
            </span>
            <BadgeVar4 size="sm" dot={false} className="border-[var(--border-default)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]">
              {unpaidVehicles.length} Pemberitahuan Aktif
            </BadgeVar4>
          </div>
          <DialogTitle className="pt-1 text-sm font-bold text-[var(--ink-primary)] sm:text-base">
            Notifikasi Tagihan PKB
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-[13px]">
            Pengingat otomatis jatuh tempo dan akumulasi tagihan dari database Samsat DIY.
          </DialogDescription>
        </DialogHeader>

        {unpaidVehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2.5 rounded-[var(--jss-radius-md)] border border-[var(--status-success-border)] bg-[var(--status-success-tint)] p-5 text-center">
            <CheckCircle2 className="size-6 text-[var(--status-success)]" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#065F46]">
                Semua Kewajiban Pajak Lunas
              </p>
              <p className="text-[11px] leading-relaxed text-[#064E3B]">
                Tidak ada tagihan aktif atau tunggakan PKB yang memerlukan tindak lanjut saat ini.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {unpaidVehicles.map((vehicle) => {
              const isArrears = vehicle.status_tagihan === 'MENUNGGAK_2_TAHUN'
              const yearsCount = vehicle.tagihan.periode_akumulasi.length
              const category = inferVehicleCategory(vehicle)
              const iconUrl =
                category === 'MOBIL' ? vehicleCarIconUrl : vehicleMotorcycleIconUrl

              return (
                <button
                  key={vehicle.nopol}
                  type="button"
                  onClick={() => handleSelectItem(vehicle.nopol)}
                  className="group/notif flex w-full items-start gap-3 rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] p-3 text-left transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:border-[var(--brand-primary)]/45 hover:bg-[var(--brand-tint)]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-[var(--jss-radius-sm)] bg-[var(--surface-card)] p-1.5 border border-[var(--border-default)]/80">
                    <img
                      src={iconUrl}
                      alt=""
                      width={32}
                      height={32}
                      className="size-full object-contain select-none"
                    />
                  </span>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-tabular text-xs font-extrabold tracking-[0.03em] text-[var(--brand-primary)]">
                        {vehicle.nopol}
                      </span>
                      {isArrears ? (
                        <BadgeVar2 size="sm">
                          {yearsCount > 1 ? `Menunggak ${yearsCount} Thn` : 'Menunggak'}
                        </BadgeVar2>
                      ) : (
                        <BadgeVar3 size="sm">Jatuh Tempo</BadgeVar3>
                      )}
                    </div>

                    <p className="truncate text-xs font-bold text-[var(--ink-primary)]">
                      {vehicle.merk} {vehicle.tipe}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--ink-secondary)]">
                      <span>Jatuh Tempo: {vehicle.masa_pajak}</span>
                      <span className="font-tabular font-extrabold text-[var(--ink-primary)]">
                        {formatRupiah(vehicle.tagihan.total_nominal)}
                      </span>
                    </div>
                  </div>

                  <ChevronRight
                    className="mt-2 size-4 shrink-0 text-[var(--ink-muted)] transition-transform group-hover/notif:translate-x-0.5 group-hover/notif:text-[var(--brand-primary)]"
                    aria-hidden="true"
                  />
                </button>
              )
            })}
          </div>
        )}

        <DialogFooter className="border-[var(--border-default)] bg-[var(--surface-base)]">
          <DialogClose render={<BtnVar2 className="w-full sm:w-auto">Tutup</BtnVar2>} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* -------------------------------------------------------------------------- */
/* dialog-var4: Citizen SSO Profile Dialog (Avatar Header Trigger)            */
/* -------------------------------------------------------------------------- */

export interface DialogVar4Props {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: React.ReactElement
  profile?: CitizenProfile
  roleLabel?: string
  onLogout?: () => void | Promise<void>
  logoutLabel?: string
  className?: string
}

/**
 * `dialog-var4` — Popover ringkas akun warga JSS yang menempel tepat di bawah tombol Avatar
 * pada Header Beranda tanpa overlay blur. Hanya menampilkan nama, role (`Warga`), dan tombol `Keluar Sesi`.
 */
export function DialogVar4({
  open,
  onOpenChange,
  trigger,
  profile,
  roleLabel = 'Warga',
  onLogout,
  logoutLabel = 'Keluar Sesi',
  className,
}: DialogVar4Props) {
  const displayName = profile?.nama_lengkap ?? 'Raden Mas Danang P.'

  const handleLogoutClick = async () => {
    await onLogout?.()
    onOpenChange?.(false)
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      {trigger ? <PopoverTrigger render={trigger} /> : null}
      <PopoverContent
        data-variant-id="dialog-var4"
        side="bottom"
        align="end"
        sideOffset={8}
        className={cn('w-64 space-y-3', className)}
      >
        <div className="min-w-0 space-y-1.5">
          <PopoverTitle className="truncate text-sm font-bold text-[var(--ink-primary)]">
            {displayName}
          </PopoverTitle>
          <PopoverDescription className="sr-only">
            Informasi akun dan tombol keluar sesi {displayName}
          </PopoverDescription>
          <div>
            <BadgeVar1 tone="brand" size="default">
              {roleLabel}
            </BadgeVar1>
          </div>
        </div>

        <div className="border-t border-[var(--border-default)] pt-3">
          <BtnVar3
            fullWidth
            emphasis="tint"
            leftIcon={<LogOut className="size-4" />}
            onClick={() => void handleLogoutClick()}
          >
            {logoutLabel}
          </BtnVar3>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/* -------------------------------------------------------------------------- */
/* dialog-var5: PKB Payment Guide Dialog (Menu Cepat Panduan)                 */
/* -------------------------------------------------------------------------- */

const GUIDE_STEPS = [
  {
    step: '1',
    title: 'Pilih Kendaraan & Tahun Pajak (FIFO)',
    detail:
      'Pilih kendaraan dari Beranda atau Daftar Kendaraan. Tahun tertunggak dan periode berjalan otomatis digabung berurutan sesuai aturan Samsat DIY.',
  },
  {
    step: '2',
    title: 'Tinjau Rincian & Penguncian 15 Menit',
    detail:
      'Pastikan rincian PKB, SWDKLLJ, dan denda sudah sesuai. Saat QRIS diterbitkan, tagihan dikunci sementara selama 15 menit (Samsat Lock).',
  },
  {
    step: '3',
    title: 'Bayar via Dynamic QRIS Bank BPD DIY',
    detail:
      'Pindai kode QRIS melalui Mobile Banking Bank BPD DIY atau aplikasi pembayaran berlogo QRIS tanpa biaya admin kanal JSS.',
  },
  {
    step: '4',
    title: 'Terima NTPN & Unduh e-SKKP Sah',
    detail:
      'Bukti pelunasan sah e-SKKP langsung terbit dengan Nomor NTPN dan dapat diunduh maupun dibuka kembali kapan saja di menu Riwayat.',
  },
] as const

export interface DialogVar5Props {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: React.ReactElement
  className?: string
}

/**
 * `dialog-var5` — Modal Panduan Singkat Pembayaran PKB JSS yang dibuka dari tile menu `Panduan`.
 */
export function DialogVar5({
  open,
  onOpenChange,
  trigger,
  className,
}: DialogVar5Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent
        data-variant-id="dialog-var5"
        className={cn(
          'max-w-lg rounded-[var(--jss-radius-lg)] border-[var(--border-default)] bg-[var(--surface-card)]',
          className
        )}
      >
        <DialogHeader>
          <div className="flex items-center gap-2">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--jss-radius-sm)] bg-[var(--status-success-tint)] text-[var(--status-success)]">
              <BookOpen className="size-4" aria-hidden="true" />
            </span>
            <BadgeVar4 size="sm" dot={false}>
              Bebas Biaya Admin JSS
            </BadgeVar4>
          </div>
          <DialogTitle className="pt-1 text-sm font-bold text-[var(--ink-primary)] sm:text-base">
            Panduan Bayar Pajak Kendaraan (PKB)
          </DialogTitle>
          <DialogDescription className="text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-[13px]">
            Empat langkah resmi pelunasan PKB terintegrasi antara Kominfo JSS, Samsat DIY, dan Bank BPD DIY.
          </DialogDescription>
        </DialogHeader>

        <ol className="space-y-2.5">
          {GUIDE_STEPS.map((item) => (
            <li
              key={item.step}
              className="flex items-start gap-3 rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] p-3"
            >
              <span className="font-tabular inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] text-xs font-bold text-white">
                {item.step}
              </span>
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-bold text-[var(--ink-primary)] sm:text-[13px]">
                  {item.title}
                </p>
                <p className="text-[11px] leading-relaxed text-[var(--ink-secondary)] sm:text-xs">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <DialogFooter className="border-[var(--border-default)] bg-[var(--surface-base)]">
          <DialogClose render={<BtnVar2 className="w-full sm:w-auto">Mengerti</BtnVar2>} />
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* -------------------------------------------------------------------------- */
/* dialog-var6: Inline Context Info Popover (Aturan FIFO / Keterangan Ringkas)*/
/* -------------------------------------------------------------------------- */

export interface DialogVar6Props {
  title?: string
  description: string
  ariaLabel?: string
  side?: 'top' | 'bottom' | 'left' | 'right'
  align?: 'start' | 'center' | 'end'
  trigger?: React.ReactElement
  className?: string
}

/**
 * `dialog-var6` — Tombol ikon info berbasis `@reui` `Popover` untuk menampilkan penjelasan
 * aturan Samsat DIY / keterangan tambahan tanpa memenuhi tata letak utama layar.
 */
export function DialogVar6({
  title = 'Aturan Pembayaran FIFO',
  description,
  ariaLabel = 'Informasi aturan pembayaran pajak',
  side = 'bottom',
  align = 'start',
  trigger,
  className,
}: DialogVar6Props) {
  const defaultTrigger = (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={ariaLabel}
      className="relative rounded-full text-[var(--ink-muted)] hover:bg-[var(--brand-tint)] hover:text-[var(--brand-primary)] aria-expanded:bg-[var(--brand-tint)] aria-expanded:text-[var(--brand-primary)] after:absolute after:-inset-2 after:content-['']"
    >
      <Info className="size-3.5" aria-hidden="true" />
    </Button>
  )

  return (
    <Popover>
      <PopoverTrigger render={trigger ?? defaultTrigger} />
      <PopoverContent
        data-variant-id="dialog-var6"
        side={side}
        align={align}
        sideOffset={6}
        className={cn('w-72 space-y-1 p-3.5', className)}
      >
        {title ? (
          <PopoverTitle className="text-xs font-semibold text-[var(--ink-primary)]">
            {title}
          </PopoverTitle>
        ) : null}
        <PopoverDescription className="text-xs leading-relaxed text-[var(--ink-secondary)]">
          {description}
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  )
}

/* -------------------------------------------------------------------------- */
/* dialog-var7: Billing Detail Confirmation Dialog (Pilih Tahun Pajak -> QRIS)*/
/* -------------------------------------------------------------------------- */

export interface DialogVar7Props {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: React.ReactElement
  billingDetail: BillingDetailResponse
  isSubmitting?: boolean
  loadingText?: string
  errorMessage?: string | null
  onConfirmPay?: () => void | Promise<unknown>
  className?: string
}

/**
 * `dialog-var7` — Modal Rincian Tagihan Resmi berbasis `@reui` `Dialog` (`base-nova`).
 * Dibuka saat warga menekan `Bayar` pada halaman Pilih Tahun Pajak dan memuat
 * `table-var1`, `card-var5`, dan konfirmasi rincian sebelum membuat QRIS.
 */
export function DialogVar7({
  open,
  onOpenChange,
  trigger,
  billingDetail,
  isSubmitting = false,
  loadingText = 'Mengunci Tagihan Samsat...',
  errorMessage,
  onConfirmPay,
  className,
}: DialogVar7Props) {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const [confirmedDetail, setConfirmedDetail] = React.useState<BillingDetailResponse | null>(null)
  const isControlled = open !== undefined
  const resolvedOpen = isControlled ? open : internalOpen
  const isConfirmed = confirmedDetail === billingDetail

  React.useEffect(() => {
    if (!resolvedOpen) setConfirmedDetail(null)
  }, [resolvedOpen])

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (isSubmitting && !nextOpen) return
      if (!nextOpen) setConfirmedDetail(null)
      if (!isControlled) {
        setInternalOpen(nextOpen)
      }
      onOpenChange?.(nextOpen)
    },
    [isControlled, isSubmitting, onOpenChange]
  )

  return (
    <Dialog open={resolvedOpen} onOpenChange={handleOpenChange}>
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent
        data-variant-id="dialog-var7"
        showCloseButton={!isSubmitting}
        className={cn(
          'flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden rounded-[var(--jss-radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] p-0 ring-0 sm:max-w-[30rem]',
          className
        )}
      >
        <DialogHeader className="shrink-0 gap-0 border-b border-[var(--border-default)] px-4 py-3.5 pr-12 sm:px-5 sm:py-4 sm:pr-12">
          <DialogTitle className="text-sm font-bold leading-snug text-[var(--ink-primary)] sm:text-base">
            Rincian Tagihan Resmi
          </DialogTitle>
          <DialogDescription className="sr-only">
            Rincian tagihan resmi kendaraan {billingDetail.nopol} periode {billingDetail.periode}
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
          <section aria-labelledby="modal-billing-components-heading" className="min-w-0 space-y-2.5">
            <h3
              id="modal-billing-components-heading"
              className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--ink-primary)] sm:text-sm"
            >
              Komponen Tagihan
            </h3>
            <TableVar1 detail={billingDetail} showHeader={false} showFooter={false} />
          </section>

          <CardVar5
            periode={billingDetail.periode}
            totalNominal={billingDetail.total_akumulasi}
            isAccumulated={billingDetail.is_accumulated}
            tone="blue"
            title="Total Tagihan"
            showNote={false}
            showPeriodBadge={false}
          />

          <label className="flex min-h-11 cursor-pointer items-start gap-2.5 py-1 text-[13px] font-medium leading-snug text-[var(--ink-primary)] has-[:disabled]:cursor-default">
            <input
              type="checkbox"
              name="konfirmasi-rincian-tagihan"
              checked={isConfirmed}
              disabled={isSubmitting}
              onChange={(event) => setConfirmedDetail(event.currentTarget.checked ? billingDetail : null)}
              className="mt-0.5 size-4 shrink-0 accent-[var(--brand-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]"
            />
            <span>Saya menyatakan bahwa rincian dan jumlah tagihan sudah sesuai.</span>
          </label>

          {errorMessage ? (
            <AlertVar2
              title="Gagal Menerbitkan Billing QRIS"
              description={errorMessage}
            />
          ) : null}
        </div>

        <DialogFooter className="mx-0 mb-0 shrink-0 rounded-b-[var(--jss-radius-lg)] border-t border-[var(--border-default)] bg-[var(--surface-base)] px-4 py-3.5 sm:px-5 sm:py-4">
          <BtnVar1
            fullWidth
            loading={isSubmitting}
            disabled={!isConfirmed || isSubmitting}
            loadingText={loadingText}
            onClick={() => {
              if (isConfirmed && !isSubmitting) void onConfirmPay?.()
            }}
          >
            Bayar dengan QRIS
          </BtnVar1>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
