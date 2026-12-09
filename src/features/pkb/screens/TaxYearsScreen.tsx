import { ArrowRight, ReceiptText } from 'lucide-react'
import {
  AlertVar2,
  AlertVar3,
  BtnVar1,
  BtnVar2,
  CardVar10,
  CardVar3,
  CardVar5,
  DialogVar6,
  DialogVar7,
} from '@/components/ds'
import { usePkbSession } from '@/state/usePkbSession'

/**
 * Layar 2 — Daftar Tahun Pajak & Penegakan FIFO (`#/years/:nopol`).
 * Menampilkan kartu ringkasan kendaraan (`card-var10`), header seksi dengan info popover FIFO
 * (`dialog-var6`), daftar tahun pajak belum terbayar secara berurutan (`card-var3`), ringkasan
 * total akumulasi (`card-var5`), tombol CTA `Bayar` (`btn-var1`), serta modal ReUI Rincian
 * Tagihan Resmi (`dialog-var7`) sebelum penerbitan QRIS Bank BPD DIY.
 */
export function TaxYearsScreen() {
  const {
    selectedVehicle,
    taxYears,
    billingDetail,
    transactionStatus,
    isLoadingTaxYears,
    isLoadingDetail,
    isCreatingBilling,
    lastError,
    proceedToBillingDetail,
    createBillingAndQris,
    goBackToYears,
    openTransactionHistory,
    returnHome,
  } = usePkbSession()

  if (isLoadingTaxYears && !taxYears) {
    return (
      <div
        aria-busy="true"
        aria-label="Memuat daftar tahun pajak dari Samsat DIY"
        className="min-w-0 space-y-5"
      >
        <div className="h-36 animate-pulse rounded-[var(--jss-radius-lg)] border border-[var(--border-default)] bg-[var(--surface-subtle)]" />
        <div className="space-y-3">
          <div className="h-5 w-48 animate-pulse rounded bg-[var(--surface-subtle)]" />
          <div className="h-44 animate-pulse rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-subtle)]" />
          <div className="h-44 animate-pulse rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-subtle)]" />
          <div className="h-20 animate-pulse rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-subtle)]" />
        </div>
      </div>
    )
  }

  if (!taxYears) {
    return (
      <div className="min-w-0 space-y-4">
        <AlertVar2
          title="Data Tahun Pajak Belum Tersedia"
          description={
            lastError ??
            'Silakan pilih kendaraan terlebih dahulu dari daftar kendaraan terdaftar.'
          }
        />
        <BtnVar2 fullWidth tone="brand" onClick={returnHome}>
          Kembali ke Beranda
        </BtnVar2>
      </div>
    )
  }

  const unpaidYears = [...taxYears.unpaid_years].sort((a, b) => a.tahun - b.tahun)
  const hasUnpaid = unpaidYears.length > 0
  const isAccumulated = unpaidYears.length > 1
  const periodeLabel = hasUnpaid
    ? isAccumulated
      ? `${unpaidYears[0].tahun} - ${unpaidYears[unpaidYears.length - 1].tahun}`
      : String(unpaidYears[0].tahun)
    : ''

  const fifoInfoDescription = isAccumulated
    ? 'Sesuai aturan Samsat DIY, tahun tertunggak dan periode berjalan dibayarkan berurutan dalam satu transaksi QRIS.'
    : hasUnpaid
      ? 'Periode pajak berjalan siap diproses menuju rincian tagihan resmi Samsat DIY.'
      : 'Tidak ada tagihan aktif tersisa pada kendaraan ini.'

  const isBillingModalOpen = Boolean(
    billingDetail &&
      (transactionStatus === 'DETAIL_CONFIRMED' ||
        transactionStatus === 'INITIATED' ||
        transactionStatus === 'BILLING_LOCKED')
  )
  const isPayLocked =
    isCreatingBilling ||
    transactionStatus === 'INITIATED' ||
    transactionStatus === 'BILLING_LOCKED'
  const modalLoadingText =
    transactionStatus === 'BILLING_LOCKED'
      ? 'Menerbitkan QRIS BPD DIY...'
      : 'Mengunci Tagihan Samsat...'

  return (
    <div className="min-w-0 space-y-5">
      {/* 1. Kartu Ringkasan Kendaraan Hero Biru JSS (card-var10) */}
      {selectedVehicle ? (
        <section aria-label="Identitas kendaraan terpilih" className="min-w-0">
          <CardVar10 vehicle={selectedVehicle} />
        </section>
      ) : null}

      {lastError && !isBillingModalOpen ? (
        <AlertVar2 title="Gagal Memuat Rincian Tagihan" description={lastError} />
      ) : null}

      {/* 2. Daftar Tagihan Tahun Pajak Belum Terbayar (FIFO) */}
      <section aria-labelledby="unpaid-years-heading" className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <h2
              id="unpaid-years-heading"
              className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--ink-primary)] sm:text-sm"
            >
              Tagihan Belum Terbayar
            </h2>
            <DialogVar6
              title="Ketentuan Pembayaran Samsat DIY"
              description={fifoInfoDescription}
              ariaLabel="Informasi aturan pembayaran Tagihan Belum Terbayar"
            />
          </div>

          {hasUnpaid ? (
            <span className="font-tabular text-[11px] font-medium text-[var(--ink-muted)] sm:text-xs">
              ({unpaidYears.length} periode)
            </span>
          ) : null}
        </div>

        {hasUnpaid ? (
          <div className="space-y-3">
            {unpaidYears.map((item) => (
              <CardVar3 key={item.tahun} item={item} />
            ))}

            <CardVar5
              periode={periodeLabel}
              totalNominal={taxYears.total_akumulasi}
              isAccumulated={isAccumulated}
              yearsCount={unpaidYears.length}
              tone="blue"
              showNote={false}
              showPeriodBadge={false}
            />

            <BtnVar1
              fullWidth
              loading={isLoadingDetail}
              disabled={isLoadingDetail}
              loadingText="Menyiapkan Rincian..."
              rightIcon={<ArrowRight className="size-4" />}
              onClick={() => void proceedToBillingDetail(taxYears.nopol)}
            >
              Bayar
            </BtnVar1>
          </div>
        ) : (
          <div className="space-y-3">
            <AlertVar3
              title="Seluruh kewajiban pajak kendaraan ini telah lunas"
              description="Tidak ada tagihan aktif saat ini. Anda dapat melihat riwayat pelunasan dan mengunduh dokumen sah e-SKKP pada menu Riwayat Transaksi."
            />
            <BtnVar2
              fullWidth
              tone="brand"
              leftIcon={<ReceiptText className="size-4" />}
              onClick={() => void openTransactionHistory()}
            >
              Buka Riwayat Transaksi
            </BtnVar2>
          </div>
        )}
      </section>

      {/* 3. Modal Resmi ReUI: Rincian Tagihan Resmi sebelum QRIS (dialog-var7) */}
      {billingDetail ? (
        <DialogVar7
          open={isBillingModalOpen}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) {
              goBackToYears()
            }
          }}
          billingDetail={billingDetail}
          vehicle={selectedVehicle}
          isSubmitting={isPayLocked}
          loadingText={modalLoadingText}
          errorMessage={lastError}
          onConfirmPay={() => void createBillingAndQris()}
        />
      ) : null}
    </div>
  )
}

export default TaxYearsScreen
