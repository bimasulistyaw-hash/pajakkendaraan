import * as React from 'react'
import { CheckCircle2, Info, ShieldAlert } from 'lucide-react'
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from '@/components/reui/alert'
import { cn } from '@/lib/utils'
import type { DsVariantMeta } from './ButtonVariants'

export type AlertVariantId = 'alert-var1' | 'alert-var2' | 'alert-var3'

export const ALERT_VARIANT_META: readonly DsVariantMeta<AlertVariantId>[] = [
  {
    id: 'alert-var1',
    name: 'Info Sinkronisasi Database Samsat DIY',
    category: 'Alerts',
    reuiBase: '@reui/alert (info)',
    usedInScreens: ['Layar 1'],
    description:
      'Banner informasi sinergi JSS dengan Database Samsat DIY berdasarkan NIK SSO terverifikasi.',
  },
  {
    id: 'alert-var2',
    name: 'Warning Perlindungan Samsat Lock 15 Menit',
    category: 'Alerts',
    reuiBase: '@reui/alert (warning)',
    usedInScreens: ['Layar 3'],
    description:
      'Peringatan penguncian tagihan sementara selama 15 menit untuk mencegah pembayaran ganda lintas kanal.',
  },
  {
    id: 'alert-var3',
    name: 'Success Seluruh Kewajiban Pajak Lunas',
    category: 'Alerts',
    reuiBase: '@reui/alert (success)',
    usedInScreens: ['Layar 2'],
    description:
      'Konfirmasi bahwa seluruh kewajiban pajak kendaraan pada sesi saat ini telah dilunasi dan arsip e-SKKP siap diakses.',
  },
] as const

export interface DsAlertProps
  extends Omit<React.ComponentProps<typeof Alert>, 'variant' | 'title'> {
  title?: React.ReactNode
  description?: React.ReactNode
  icon?: React.ReactNode
  action?: React.ReactNode
  hideIcon?: boolean
}

/**
 * `alert-var1` — Banner info sinkronisasi otomatis dengan Database Samsat DIY.
 */
export function AlertVar1({
  title = 'Sinkronisasi Langsung Database Samsat DIY',
  description = 'Data kepemilikan kendaraan otomatis terhubung dengan Database Samsat DIY melalui NIK SSO JSS Anda.',
  icon,
  action,
  hideIcon = false,
  children,
  className,
  ...props
}: DsAlertProps) {
  return (
    <Alert
      variant="info"
      data-variant-id="alert-var1"
      className={cn(
        'rounded-[var(--jss-radius-md)] border-[color-mix(in_srgb,var(--brand-primary)_22%,transparent)]',
        'bg-[var(--brand-tint)] px-3.5 py-3 text-[var(--brand-deep)] [&>svg]:text-[var(--brand-primary)]',
        className
      )}
      {...props}
    >
      {!hideIcon ? (
        icon ?? <Info className="size-4 shrink-0" aria-hidden="true" />
      ) : null}
      {title ? (
        <AlertTitle className="line-clamp-none text-xs font-semibold text-[var(--brand-deep)] sm:text-[13px]">
          {title}
        </AlertTitle>
      ) : null}
      <AlertDescription className="text-xs leading-relaxed text-[#1E3A5F]">
        {children ?? description}
      </AlertDescription>
      {action ? <AlertAction>{action}</AlertAction> : null}
    </Alert>
  )
}

/**
 * `alert-var2` — Banner peringatan perlindungan tagihan terkunci (*Samsat Lock* 15 menit).
 */
export function AlertVar2({
  title = 'Perlindungan Samsat Lock (15 Menit)',
  description = 'Setelah lanjut bayar, status tagihan otomatis dikunci sementara selama 15 menit untuk mencegah pembayaran ganda.',
  icon,
  action,
  hideIcon = false,
  children,
  className,
  ...props
}: DsAlertProps) {
  return (
    <Alert
      variant="warning"
      data-variant-id="alert-var2"
      className={cn(
        'rounded-[var(--jss-radius-md)] border-[var(--status-warning-border)]',
        'bg-[var(--status-warning-tint)] px-3.5 py-3 text-[#78350F] [&>svg]:text-[var(--status-warning)]',
        className
      )}
      {...props}
    >
      {!hideIcon ? (
        icon ?? <ShieldAlert className="size-4 shrink-0" aria-hidden="true" />
      ) : null}
      {title ? (
        <AlertTitle className="line-clamp-none text-xs font-semibold text-[#78350F] sm:text-[13px]">
          {title}
        </AlertTitle>
      ) : null}
      <AlertDescription className="text-xs leading-relaxed text-[#713F12]">
        {children ?? description}
      </AlertDescription>
      {action ? <AlertAction>{action}</AlertAction> : null}
    </Alert>
  )
}

/**
 * `alert-var3` — Banner sukses seluruh kewajiban pajak kendaraan telah lunas.
 */
export function AlertVar3({
  title = 'Seluruh Kewajiban Pajak Kendaraan Ini Telah Lunas',
  description = 'Tidak ada tagihan aktif saat ini. Anda dapat melihat dan mengunduh arsip dokumen e-SKKP sah pada daftar Riwayat Pembayaran.',
  icon,
  action,
  hideIcon = false,
  children,
  className,
  ...props
}: DsAlertProps) {
  return (
    <Alert
      variant="success"
      data-variant-id="alert-var3"
      className={cn(
        'rounded-[var(--jss-radius-md)] border-[var(--status-success-border)]',
        'bg-[var(--status-success-tint)] px-3.5 py-3 text-[#065F46] [&>svg]:text-[var(--status-success)]',
        className
      )}
      {...props}
    >
      {!hideIcon ? (
        icon ?? <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
      ) : null}
      {title ? (
        <AlertTitle className="line-clamp-none text-xs font-semibold text-[#065F46] sm:text-[13px]">
          {title}
        </AlertTitle>
      ) : null}
      <AlertDescription className="text-xs leading-relaxed text-[#064E3B]">
        {children ?? description}
      </AlertDescription>
      {action ? <AlertAction>{action}</AlertAction> : null}
    </Alert>
  )
}
