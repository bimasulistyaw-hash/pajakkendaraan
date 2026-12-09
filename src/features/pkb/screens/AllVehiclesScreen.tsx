import { useMemo, useState } from 'react'
import { Car, RefreshCw, Search } from 'lucide-react'
import {
  AlertVar2,
  BtnVar2,
  CardVar9,
  InputVar1,
  InputVar2,
  PaginationVar1,
  type SelectFilterOption,
} from '@/components/ds'
import { Frame, FramePanel } from '@/components/reui/frame'
import { inferVehicleCategory, normalizeNopol } from '@/lib/utils'
import { usePkbSession } from '@/state/usePkbSession'

const FLEET_PAGE_SIZE = 10

const VEHICLE_CATEGORY_OPTIONS: readonly SelectFilterOption[] = [
  { label: 'Semua Jenis', value: 'ALL' },
  { label: 'Roda 2', value: 'MOTOR' },
  { label: 'Roda 4', value: 'MOBIL' },
]

/**
 * Layar Menu Cepat 2 — Daftar Kendaraan (`#/daftar-kendaraan`).
 * Diselaraskan dengan referensi Figma (`node-id=10:1202`):
 * kolom pencarian nomor kendaraan (`input-var1`), filter jenis kendaraan Roda 2 / Roda 4
 * (`input-var2`), daftar kartu akordeon `card-var9` (maksimal 10 kartu per halaman),
 * dan navigasi halaman (`pagination-var1` berbasis `@reui/c-pagination-2`).
 */
export function AllVehiclesScreen() {
  const {
    citizenProfile,
    vehicles,
    isLoadingVehicles,
    lastError,
    refreshVehicles,
  } = usePkbSession()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [expandedNopol, setExpandedNopol] = useState<string | null | undefined>(
    undefined,
  )

  const resolvedExpandedNopol =
    expandedNopol === undefined
      ? (vehicles[1]?.nopol ?? vehicles[0]?.nopol ?? null)
      : expandedNopol

  const normalizedQuery = normalizeNopol(searchQuery)
  const filteredVehicles = useMemo(() => {
    const rawLower = searchQuery.trim().toLowerCase()
    return vehicles.filter((vehicle) => {
      if (selectedCategory !== 'ALL') {
        if (inferVehicleCategory(vehicle) !== selectedCategory) {
          return false
        }
      }

      if (!normalizedQuery) return true
      const nopolMatch = normalizeNopol(vehicle.nopol).includes(normalizedQuery)
      const labelMatch = `${vehicle.merk} ${vehicle.tipe}`
        .toLowerCase()
        .includes(rawLower)
      return nopolMatch || labelMatch
    })
  }, [normalizedQuery, searchQuery, selectedCategory, vehicles])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredVehicles.length / FLEET_PAGE_SIZE),
  )
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedVehicles = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * FLEET_PAGE_SIZE
    return filteredVehicles.slice(startIndex, startIndex + FLEET_PAGE_SIZE)
  }, [filteredVehicles, safeCurrentPage])

  const handleSearchChange = (nextValue: string) => {
    setSearchQuery(nextValue)
    setCurrentPage(1)
  }

  const handleCategoryChange = (nextCategory: string) => {
    setSelectedCategory(nextCategory)
    setCurrentPage(1)
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedCategory('ALL')
    setCurrentPage(1)
  }

  const showSkeleton = isLoadingVehicles && vehicles.length === 0
  const showEmpty = !isLoadingVehicles && vehicles.length === 0
  const isFilterEmpty =
    !showSkeleton && vehicles.length > 0 && filteredVehicles.length === 0

  const selectedCategoryLabel =
    selectedCategory === 'MOTOR'
      ? 'Roda 2'
      : selectedCategory === 'MOBIL'
        ? 'Roda 4'
        : ''

  return (
    <div className="min-w-0 space-y-6">
      {/* 1. Pencarian Nomor Kendaraan & Filter Roda 2 / Roda 4 (@reui/c-select-13) */}
      <section aria-label="Pencarian dan filter jenis kendaraan" className="min-w-0">
        <div className="flex min-w-0 flex-col gap-2 min-[375px]:flex-row min-[375px]:items-center sm:gap-2.5">
          <InputVar1
            value={searchQuery}
            onValueChange={handleSearchChange}
            placeholder="Cari No Kendaraan…"
            containerClassName="flex-1"
          />
          <InputVar2
            value={selectedCategory}
            onValueChange={handleCategoryChange}
            options={VEHICLE_CATEGORY_OPTIONS}
            label="Filter jenis kendaraan"
            placeholder="Semua Jenis"
            className="w-full min-[375px]:w-[138px] sm:w-[156px] shrink-0"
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

      {/* 2. Daftar Kartu Akordeon Kendaraan (card-var9) & Pagination */}
      <section
        aria-label="Daftar kendaraan terdaftar di Samsat DIY"
        aria-busy={isLoadingVehicles}
        className="min-w-0 space-y-4"
      >
        {showSkeleton ? (
          <div
            aria-label="Memuat daftar kendaraan dari Samsat DIY"
            className="space-y-2.5"
          >
            {[0, 1, 2].map((slot) => (
              <div
                key={slot}
                className="h-[74px] animate-pulse rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-subtle)]"
              />
            ))}
          </div>
        ) : showEmpty ? (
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
        ) : isFilterEmpty ? (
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
                  Tidak ada kendaraan terdaftar yang cocok dengan filter
                  {searchQuery.trim() ? (
                    <>
                      {' '}
                      <span className="font-tabular font-semibold text-[var(--ink-primary)]">
                        &ldquo;{searchQuery.trim()}&rdquo;
                      </span>
                    </>
                  ) : null}
                  {selectedCategoryLabel ? (
                    <>
                      {' '}
                      kategori{' '}
                      <span className="font-semibold text-[var(--ink-primary)]">
                        {selectedCategoryLabel}
                      </span>
                    </>
                  ) : null}
                  .
                </p>
              </div>
              <BtnVar2 tone="brand" onClick={handleResetFilters}>
                Reset Filter
              </BtnVar2>
            </FramePanel>
          </Frame>
        ) : (
          <>
            <div className="space-y-2.5">
              {paginatedVehicles.map((vehicle) => {
                const isExpanded = resolvedExpandedNopol === vehicle.nopol
                return (
                  <CardVar9
                    key={vehicle.nopol}
                    vehicle={vehicle}
                    expanded={isExpanded}
                    onExpandedChange={(nextExpanded) =>
                      setExpandedNopol(nextExpanded ? vehicle.nopol : null)
                    }
                  />
                )
              })}
            </div>

            <PaginationVar1
              currentPage={safeCurrentPage}
              totalPages={totalPages}
              onPageChange={(nextPage) => setCurrentPage(nextPage)}
              ariaLabel="Navigasi halaman daftar kendaraan"
            />
          </>
        )}
      </section>
    </div>
  )
}

export default AllVehiclesScreen
