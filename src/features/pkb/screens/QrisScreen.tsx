import { useCallback, useState } from 'react'
import {
  ArrowRight,
  Clock,
  Loader2,
  RefreshCw,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  AlertVar1,
  BtnVar2,
  BtnVar3,
  CardVar6,
  DialogVar1,
} from '@/components/ds'
import { cn, formatCountdown } from '@/lib/utils'
import { usePkbSession, useQrisCountdown } from '@/state/usePkbSession'

interface QrisCountdownLeafProps {
  expiresAtMs: number | null
  isExpired: boolean
}

/**
 * Leaf component terisolasi untuk hitung mundur 1 detik QRIS.
 * Hanya elemen timer ini yang me-render ulang setiap detik sehingga
 * QRCodeSVG dan pohon `QrisScreen` tetap stabil tanpa re-render periodik.
 */
function QrisCountdownLeaf({ expiresAtMs, isExpired }: QrisCountdownLeafProps) {
  const secondsLeft = useQrisCountdown(expiresAtMs)
  const isUrgent = isExpired || (expiresAtMs !== null && secondsLeft <= 60)
  const formattedTime = isExpired ? '00:00' : formatCountdown(secondsLeft)

  return (
    <span
      aria-live="polite"
      aria-atomic="true"
      className={cn(
        'inline-flex items-center justify-end gap-1.5 font-tabular text-sm font-bold',
        isUrgent ? 'text-[#BE123C]' : 'text-[#92400E]',
      )}
    >
      <Clock className="size-3.5 shrink-0" aria-hidden="true" />
      <span>{formattedTime}</span>
    </span>
  )
}

/**
 * Layar 4 — Dynamic QRIS BPD DIY & Timer 15 Menit (T-4.4).
 * Menampilkan kartu pembayaran `card-var6` mode QRIS dengan countdown leaf terisolasi,
 * aksi Cek Status (`Sonner`), Batalkan (`dialog-var1`), deteksi otomatis `EXPIRED`,
 * dan satu pemicu simulasi halus untuk demo pembayaran bank.
 */
export function QrisScreen() {
  const {
    activeBilling,
    transactionStatus,
    qrisExpiresAtMs,
    isCheckingStatus,
    isCancellingBilling,
    isSimulatingPayment,
    checkPaymentStatus,
    cancelActiveBilling,
    acknowledgeExpired,
    simulatePaymentSuccess,
    returnHome,
  } = usePkbSession()

  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)

  const isExpired = transactionStatus === 'EXPIRED'
  const isActionLocked =
    isExpired || isCancellingBilling || isSimulatingPayment

  const handleCheckStatus = useCallback(async () => {
    const response = await checkPaymentStatus()
    if (!response) {
      toast.error('Gagal memeriksa status pembayaran', {
        description: 'Silakan coba beberapa saat lagi.',
        duration: 3500,
      })
      return
    }

    if (response.status === 'SETTLED') {
      toast.success('Pembayaran telah terkonfirmasi lunas', {
        description: response.message ?? 'Dana diterima oleh Bank BPD DIY.',
        duration: 3500,
      })
      return
    }

    if (response.status === 'EXPIRED') {
      toast.warning('Masa berlaku QRIS telah berakhir', {
        description:
          response.message ??
          'Kunci tagihan telah dilepas otomatis oleh Samsat DIY.',
        duration: 3500,
      })
      return
    }

    toast.info('Status BPD DIY: Menunggu pembayaran masuk', {
      description:
        response.message ??
        'Pindai kode QRIS melalui Mobile Banking BPD DIY atau e-Wallet Anda.',
      duration: 3500,
    })
  }, [checkPaymentStatus])

  const handleConfirmCancel = useCallback(async () => {
    const response = await cancelActiveBilling()
    if (response) {
      toast.info('Kode billing QRIS dibatalkan', {
        description:
          'Penguncian tagihan di Samsat DIY telah dilepas. Anda dapat membuat QRIS baru kapan saja.',
        duration: 3500,
      })
    } else {
      toast.error('Gagal membatalkan kode billing', {
        description: 'Silakan coba kembali dalam beberapa saat.',
        duration: 3500,
      })
    }
  }, [cancelActiveBilling])

  const handleExpiredOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen && isExpired) {
        acknowledgeExpired()
      }
    },
    [acknowledgeExpired, isExpired],
  )

  const handleSimulatePayment = useCallback(async () => {
    const payload = await simulatePaymentSuccess()
    if (!payload) {
      toast.error('Simulasi settlement belum dapat dijalankan', {
        description: 'Pastikan kode billing QRIS masih berstatus aktif.',
        duration: 3500,
      })
    }
  }, [simulatePaymentSuccess])

  if (!activeBilling) {
    return (
      <div className="w-full min-w-0 space-y-4">
        <AlertVar1
          title="Belum Ada Kode QRIS Aktif"
          description="Pilih kendaraan dan konfirmasi rincian tagihan terlebih dahulu untuk menerbitkan kode Dynamic QRIS Bank BPD DIY."
        />
        <BtnVar2 fullWidth tone="brand" onClick={returnHome}>
          Kembali ke Daftar Kendaraan
        </BtnVar2>
      </div>
    )
  }

  return (
    <div className="w-full min-w-0 space-y-4">
      <h2 className="text-center text-sm font-semibold tracking-[-0.01em] text-[var(--ink-primary)] sm:text-[15px]">
        Pindai Kode QRIS untuk Membayar
      </h2>

      <CardVar6
        mode="qris"
        qrString={activeBilling.qr_string}
        totalNominal={activeBilling.total_nominal}
        billingSamsatId={activeBilling.billing_samsat_id}
        merchantName={activeBilling.merchant_display ?? 'SAMSAT PROVINSI DIY'}
        nmid={activeBilling.nmid ?? 'ID1020039281920'}
        nopol={activeBilling.nopol}
        periodeLabel={activeBilling.periode}
        isExpired={isExpired}
        countdownSlot={
          <QrisCountdownLeaf
            expiresAtMs={qrisExpiresAtMs}
            isExpired={isExpired}
          />
        }
      />

      {/* Aksi Utama Warga: Cek Status & Batalkan Billing */}
      <div className="grid grid-cols-2 gap-2.5">
        <BtnVar2
          fullWidth
          tone="neutral"
          leftIcon={<RefreshCw className="size-4" />}
          loading={isCheckingStatus}
          loadingText="Memeriksa..."
          disabled={isActionLocked}
          onClick={() => void handleCheckStatus()}
        >
          Cek Status
        </BtnVar2>

        <BtnVar3
          fullWidth
          emphasis="tint"
          leftIcon={<XCircle className="size-4" />}
          loading={isCancellingBilling}
          loadingText="Membatalkan..."
          disabled={isActionLocked}
          onClick={() => setCancelDialogOpen(true)}
        >
          Batalkan
        </BtnVar3>
      </div>

      {/* Satu pemicu simulasi halus di bawah tombol warga untuk kebutuhan demo prototipe */}
      <div className="flex justify-center pt-1">
        <button
          type="button"
          disabled={isActionLocked}
          aria-busy={isSimulatingPayment || undefined}
          onClick={() => void handleSimulatePayment()}
          className={cn(
            'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--jss-radius-sm)] px-3 text-xs font-medium text-[var(--ink-muted)]',
            'transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
            'hover:text-[var(--brand-primary)] disabled:pointer-events-none disabled:opacity-50',
          )}
        >
          {isSimulatingPayment ? (
            <>
              <Loader2 className="size-3.5 shrink-0 animate-spin" aria-hidden="true" />
              <span>Memproses settlement Bank BPD DIY...</span>
            </>
          ) : (
            <>
              <span>Simulasi: Selesaikan Pembayaran Bank</span>
              <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
            </>
          )}
        </button>
      </div>

      {/* Konfirmasi Pembatalan Billing (CANCELLED) */}
      <DialogVar1
        open={cancelDialogOpen}
        onOpenChange={setCancelDialogOpen}
        intent="cancel-billing"
        isConfirmLoading={isCancellingBilling}
        onConfirm={handleConfirmCancel}
      />

      {/* Notifikasi Otomatis Saat Timer 15:00 Habis (EXPIRED) */}
      <DialogVar1
        open={isExpired}
        onOpenChange={handleExpiredOpenChange}
        intent="expired"
        closeOnConfirm={false}
        onConfirm={acknowledgeExpired}
      />
    </div>
  )
}

export default QrisScreen
