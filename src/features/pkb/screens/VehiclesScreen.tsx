import { useCallback, useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  Car,
  History,
  ReceiptText,
  RefreshCw,
  Search,
} from 'lucide-react'
import {
  AlertVar2,
  BtnVar2,
  CardVar1,
  CardVar7,
  CardVar8,
  EmptyVar1,
  InputVar1,
} from '@/components/ds'
import { Frame, FramePanel } from '@/components/reui/frame'
import { normalizeNopol } from '@/lib/utils'
import { usePkbSession } from '@/state/usePkbSession'

/**
 * Layar 1 — Beranda / Homepage Layanan PKB JSS (`#/vehicles`).
 * Diselaraskan mobile-first terhadap referensi Figma (`47:366`) dengan token Design System:
 * kolom pencarian nopol (`input-var1`), banner promo maskot (`card-var8`),
 * 4 menu cepat (`card-var7`: Tagihan, Riwayat, Kendaraan, Panduan), dan daftar
 * `Tagihan akan datang` (`card-var1` mode ringkas Figma).
 */
export function VehiclesScreen() {
  const {
    citizenProfile,
    vehicles,
    isHomepageEmptySimulated,
    isLoadingVehicles,
    isLoadingTaxYears,
    lastError,
    selectVehicle,
    refreshVehicles,
    openTransactionHistory,
    openAllVehicles,
  } = usePkbSession()

  const [searchQuery, setSearchQuery] = useState('')
  const upcomingSectionRef = useRef<HTMLElement | null>(null)

  const upcomingVehicles = useMemo(
    () => vehicles.filter((vehicle) => vehicle.status_tagihan !== 'LUNAS'),
    [vehicles],
  )

  const effectiveUpcomingVehicles = useMemo(
    () => (isHomepageEmptySimulated ? [] : upcomingVehicles),
    [isHomepageEmptySimulated, upcomingVehicles],
  )

  const normalizedQuery = normalizeNopol(searchQuery)
  const filteredUpcomingVehicles = useMemo(() => {
    if (!normalizedQuery) return effectiveUpcomingVehicles
    const rawLower = searchQuery.trim().toLowerCase()
    return effectiveUpcomingVehicles.filter((vehicle) => {
      const nopolMatch = normalizeNopol(vehicle.nopol).includes(normalizedQuery)
      const labelMatch = `${vehicle.merk} ${vehicle.tipe}`
        .toLowerCase()
        .includes(rawLower)
      return nopolMatch || labelMatch
    })
  }, [effectiveUpcomingVehicles, normalizedQuery, searchQuery])

  const handleJumpToBills = useCallback(() => {
    setSearchQuery('')
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    upcomingSectionRef.current?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    })
  }, [])

  const showSkeleton = isLoadingVehicles && vehicles.length === 0
  const hasNoVehicles = !isLoadingVehicles && vehicles.length === 0
  const allVehiclesPaid =
    !isLoadingVehicles &&
    (isHomepageEmptySimulated ||
      (vehicles.length > 0 && upcomingVehicles.length === 0))
  const isSearchEmpty =
    !showSkeleton &&
    effectiveUpcomingVehicles.length > 0 &&
    filteredUpcomingVehicles.length === 0

  return (
    <div className="@container/vehicles min-w-0 space-y-5 sm:space-y-6">
      {/* 1. Banner Promo Layanan + Maskot 3D (card-var8) */}
      <section aria-label="Informasi layanan pajak kendaraan" className="min-w-0">
        <CardVar8 />
      </section>

      {/* 2. Pencarian Cepat Nomor Kendaraan (input-var1) */}
      <section aria-label="Pencarian nomor kendaraan" className="min-w-0">
        <InputVar1
          value={searchQuery}
          onValueChange={setSearchQuery}
          placeholder="Cari No Kendaraan…"
        />
      </section>

      {/* 3. 4 Menu Cepat (card-var7) */}
      <section aria-label="Menu layanan utama" className="min-w-0">
        <div className="@container/quick-menu grid min-w-0 grid-cols-4 gap-2 sm:gap-3.5">
          <CardVar7
            tone="brand"
            title="Tagihan"
            subtitle="Cek antrean aktif"
            icon={<ReceiptText className="size-[22px] stroke-[1.9]" />}
            onClick={handleJumpToBills}
          />
          <CardVar7
            tone="brand"
            title="Riwayat"
            subtitle="Arsip e-SKKP sah"
            icon={<History className="size-[22px] stroke-[1.9]" />}
            onClick={() => void openTransactionHistory()}
          />
          <CardVar7
            tone="brand"
            title="Kendaraan"
            subtitle="Semua objek DIY"
            icon={<Car className="size-[22px] stroke-[1.9]" />}
            onClick={openAllVehicles}
          />
          <CardVar7
            tone="success"
            title="Panduan"
            subtitle="Tata cara & FIFO"
            icon={<BookOpen className="size-[22px] stroke-[1.9]" />}
            onClick={() => {}}
          />
        </div>
      </section>

      {lastError ? (
        <AlertVar2
          title="Kendala Sinkronisasi Layanan Samsat"
          description={lastError}
          action={
            <BtnVar2
              tone="neutral"
              leftIcon={<RefreshCw className="size-4" />}
              loading={isLoadingVehicles}
              onClick={() => void refreshVehicles()}
              className="px-3 text-xs"
            >
              Muat Ulang
            </BtnVar2>
          }
        />
      ) : null}

      {/* 3. Daftar Tagihan Akan Datang */}
      <section
        id="upcoming-bills-section"
        ref={upcomingSectionRef}
        aria-labelledby="upcoming-bills-heading"
        aria-busy={isLoadingVehicles || isLoadingTaxYears}
        className="min-w-0 scroll-mt-4 space-y-3"
      >
        <div className="flex flex-wrap items-baseline gap-1.5">
          <h2
            id="upcoming-bills-heading"
            className="text-[13px] font-semibold tracking-[-0.01em] text-[var(--ink-primary)] sm:text-sm"
          >
            Tagihan akan datang
          </h2>
          <span className="font-tabular text-[11px] font-medium text-[var(--ink-muted)] sm:text-xs">
            ({filteredUpcomingVehicles.length} tagihan)
          </span>
        </div>

        {showSkeleton ? (
          <div
            aria-label="Memuat daftar tagihan kendaraan dari Samsat DIY"
            className="grid grid-cols-1 gap-3 @[42rem]/vehicles:grid-cols-2 @[42rem]/vehicles:gap-4"
          >
            {[0, 1].map((slot) => (
              <div
                key={slot}
                className="h-32 animate-pulse rounded-[var(--jss-radius-lg)] border border-[var(--border-default)] bg-[var(--surface-subtle)]"
              />
            ))}
          </div>
        ) : hasNoVehicles ? (
          <Frame spacing="sm">
            <FramePanel className="flex min-w-0 flex-col items-center justify-center gap-3 py-8 text-center">
              <div className="flex size-11 items-center justify-center rounded-full bg-[var(--brand-tint)] text-[var(--brand-primary)]">
                <Car className="size-5" aria-hidden="true" />
              </div>
              <div className="max-w-sm space-y-1">
                <p className="text-sm font-bold text-[var(--ink-primary)]">
                  Belum Ada Kendaraan Terdaftar
                </p>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  Tidak ditemukan data objek kendaraan aktif pada NIK tersamar{' '}
                  <span className="font-tabular font-semibold text-[var(--ink-primary)]">
                    {citizenProfile.nik_masked}
                  </span>
                  .
                </p>
              </div>
              <BtnVar2
                tone="brand"
                leftIcon={<RefreshCw className="size-4" />}
                loading={isLoadingVehicles}
                onClick={() => void refreshVehicles()}
              >
                Sinkronkan Ulang Samsat
              </BtnVar2>
            </FramePanel>
          </Frame>
        ) : allVehiclesPaid ? (
          <EmptyVar1
            title="Tidak Ada Tagihan Pajak Aktif"
            description="Tidak ada kewajiban PKB yang jatuh tempo saat ini. Anda dapat mengecek riwayat transaksi lunas beserta e-SKKP atau melihat daftar seluruh kendaraan terdaftar."
            actions={
              <>
                <BtnVar2
                  tone="brand"
                  onClick={() => void openTransactionHistory()}
                >
                  Buka Riwayat Transaksi
                </BtnVar2>
                <BtnVar2 tone="neutral" onClick={openAllVehicles}>
                  Lihat Daftar Kendaraan
                </BtnVar2>
              </>
            }
          />
        ) : isSearchEmpty ? (
          <Frame spacing="sm">
            <FramePanel
              aria-live="polite"
              className="flex min-w-0 flex-col items-center justify-center gap-3 py-7 text-center"
            >
              <div className="flex size-11 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
                <Search className="size-5" aria-hidden="true" />
              </div>
              <div className="max-w-sm space-y-1">
                <p className="text-sm font-bold text-[var(--ink-primary)]">
                  Kendaraan Tidak Ditemukan
                </p>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  Tidak ada tagihan aktif yang cocok dengan pencarian{' '}
                  <span className="font-tabular font-semibold text-[var(--ink-primary)]">
                    &ldquo;{searchQuery.trim()}&rdquo;
                  </span>
                  .
                </p>
              </div>
              <BtnVar2
                tone="brand"
                onClick={() => setSearchQuery('')}
              >
                Reset Pencarian
              </BtnVar2>
            </FramePanel>
          </Frame>
        ) : (
          <div className="grid min-w-0 grid-cols-1 gap-3 @[42rem]/vehicles:grid-cols-2 @[42rem]/vehicles:gap-4">
            {filteredUpcomingVehicles.map((vehicle) => (
              <CardVar1
                key={vehicle.nopol}
                compact
                vehicle={vehicle}
                disabled={isLoadingTaxYears}
                onSelect={(nopol) =>
                  void selectVehicle(nopol, { fromRoute: 'vehicles' })
                }
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default VehiclesScreen
