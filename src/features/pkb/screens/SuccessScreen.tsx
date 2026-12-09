import { useMemo } from 'react'
import { CheckCircle2, FileCheck2, Home } from 'lucide-react'
import {
  AlertVar1,
  BadgeVar4,
  BadgeVar5,
  BtnVar1,
  BtnVar2,
} from '@/components/ds'
import { Frame, FramePanel } from '@/components/reui/frame'
import { formatRupiah, normalizeNopol } from '@/lib/utils'
import { usePkbSession } from '@/state/usePkbSession'

/**
 * Layar 5 — Pembayaran Sukses & Ringkasan Settlement NTPN (T-4.5).
 * Menampilkan konfirmasi pelunasan sah dari Samsat DIY & Bank BPD DIY,
 * ringkasan tabular-nums, serta CTA menuju dokumen e-SKKP atau Beranda.
 */
export function SuccessScreen() {
  const {
    settlement,
    vehicles,
    openEskkpDocument,
    returnHome,
  } = usePkbSession()

  const matchedVehicle = useMemo(() => {
    if (!settlement) return null
    const targetKey = normalizeNopol(settlement.nopol)
    return vehicles.find((item) => normalizeNopol(item.nopol) === targetKey) ?? null
  }, [settlement, vehicles])

  if (!settlement) {
    return (
      <div className="w-full min-w-0 space-y-4">
        <AlertVar1
          title="Belum Ada Transaksi Selesai"
          description="Ringkasan pelunasan dan NTPN Bank BPD DIY akan tampil di sini setelah pembayaran QRIS berhasil disahkan."
        />
        <BtnVar2 fullWidth tone="brand" onClick={returnHome}>
          Kembali ke Beranda
        </BtnVar2>
      </div>
    )
  }

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* Momen Puncak Konfirmasi Pelunasan */}
      <section
        aria-labelledby="pkb-success-heading"
        className="flex flex-col items-center pt-2 text-center"
      >
        <div className="mb-3.5 inline-flex size-16 items-center justify-center rounded-2xl border border-[var(--status-success-border)] bg-[var(--status-success-tint)] text-[var(--status-success)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:zoom-in-95 duration-200">
          <CheckCircle2 className="size-8" aria-hidden="true" />
        </div>

        <h2
          id="pkb-success-heading"
          className="text-lg font-extrabold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-xl"
        >
          Pembayaran Berhasil!
        </h2>
        <p className="mt-1 max-w-md text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-[13px]">
          Pembayaran pajak telah disahkan Samsat DIY dan ter-settle melalui Bank
          BPD DIY.
        </p>

        <div className="mt-3">
          <BadgeVar4 size="default" dot mono>
            SETTLED · LUNAS SAH
          </BadgeVar4>
        </div>
      </section>

      {/* Ringkasan Resmi Settlement */}
      <Frame variant="default" spacing="default">
        <FramePanel>
          <dl className="divide-y divide-[var(--border-default)]/75 text-xs sm:text-[13px]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <dt className="font-medium text-[var(--ink-secondary)]">
                Nomor NTPN BPD
              </dt>
              <dd className="break-all text-right font-tabular font-bold text-[var(--brand-deep)]">
                {settlement.ntpn}
              </dd>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 py-3">
              <dt className="font-medium text-[var(--ink-secondary)]">
                Kendaraan
              </dt>
              <dd className="min-w-0 text-right">
                <BadgeVar5 size="sm">{settlement.nopol}</BadgeVar5>
                {matchedVehicle ? (
                  <span className="mt-1 block truncate text-[11px] font-medium text-[var(--ink-secondary)]">
                    {matchedVehicle.merk} {matchedVehicle.tipe}
                  </span>
                ) : null}
              </dd>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 py-3">
              <dt className="font-medium text-[var(--ink-secondary)]">
                Periode Pajak
              </dt>
              <dd className="text-right font-tabular font-bold text-[var(--ink-primary)]">
                Tahun {settlement.periode}
              </dd>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 py-3">
              <dt className="font-medium text-[var(--ink-secondary)]">
                Masa Pajak Baru
              </dt>
              <dd className="text-right font-tabular font-extrabold text-[#065F46]">
                {settlement.masa_pajak_baru}
              </dd>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 py-3">
              <dt className="font-medium text-[var(--ink-secondary)]">
                Total Dibayar
              </dt>
              <dd className="text-right font-tabular text-base font-extrabold text-[var(--brand-primary)]">
                {formatRupiah(settlement.total_bayar)}
              </dd>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
              <dt className="font-medium text-[var(--ink-secondary)]">
                Metode Bayar
              </dt>
              <dd className="text-right font-semibold text-[var(--ink-primary)]">
                QRIS Dinamis BPD DIY
              </dd>
            </div>
          </dl>
        </FramePanel>
      </Frame>

      {/* Tombol Aksi Utama & Kembali ke Beranda */}
      <div className="space-y-2.5 pt-1">
        <BtnVar1
          fullWidth
          leftIcon={<FileCheck2 className="size-4 text-[var(--accent-gold)]" />}
          onClick={() => openEskkpDocument()}
        >
          Buka Dokumen e-SKKP Sah
        </BtnVar1>

        <BtnVar2
          fullWidth
          tone="neutral"
          leftIcon={<Home className="size-4" />}
          onClick={returnHome}
        >
          Kembali ke Beranda
        </BtnVar2>
      </div>
    </div>
  )
}

export default SuccessScreen
