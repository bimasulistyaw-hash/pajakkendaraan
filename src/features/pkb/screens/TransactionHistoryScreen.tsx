import { useMemo, useState } from 'react'
import { Calendar, RefreshCw, Search } from 'lucide-react'
import {
  AlertVar2,
  BtnVar2,
  CardVar4,
  InputVar1,
  InputVar2,
  PaginationVar1,
  type YearFilterOption,
} from '@/components/ds'
import { Frame, FramePanel } from '@/components/reui/frame'
import { normalizeNopol } from '@/lib/utils'
import { usePkbSession } from '@/state/usePkbSession'

const HISTORY_PAGE_SIZE = 10

/**
 * Layar Menu Cepat 1 — Riwayat Transaksi Lunas Lintas Kendaraan (`#/history`).
 * Menampilkan pencarian nomor kendaraan (`input-var1`), filter tahun (`input-var2`),
 * daftar kartu ringkas (`card-var4` mode `compact`), dan navigasi halaman
 * (`pagination-var1` berbasis `@reui/c-pagination-2`, maksimal 10 kartu per halaman).
 */
export function TransactionHistoryScreen() {
  const {
    paidTransactions,
    isLoadingPaidHistory,
    lastError,
    loadAllPaidHistory,
    openEskkpDocument,
    returnHome,
  } = usePkbSession()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedYear, setSelectedYear] = useState<string>('ALL')
  const [currentPage, setCurrentPage] = useState<number>(1)

  const yearOptions = useMemo<YearFilterOption[]>(() => {
    const years = Array.from(
      new Set(paidTransactions.map((entry) => entry.history.tahun)),
    ).sort((a, b) => b - a)

    return [
      { label: 'Semua Tahun', value: 'ALL' },
      ...years.map((year) => ({ label: String(year), value: String(year) })),
    ]
  }, [paidTransactions])

  const normalizedQuery = normalizeNopol(searchQuery)
  const filteredTransactions = useMemo(() => {
    const rawLower = searchQuery.trim().toLowerCase()
    return paidTransactions.filter((entry) => {
      if (selectedYear !== 'ALL') {
        const matchesYear =
          String(entry.history.tahun) === selectedYear ||
          (entry.history.periode ?? '').includes(selectedYear)
        if (!matchesYear) return false
      }

      if (!normalizedQuery) return true
      const nopolMatch = normalizeNopol(entry.nopol).includes(normalizedQuery)
      const vehicleMatch = `${entry.merk} ${entry.tipe}`
        .toLowerCase()
        .includes(rawLower)
      const periodText =
        `${entry.history.tahun} ${entry.history.periode ?? ''} ${entry.history.ntpn}`.toLowerCase()
      return nopolMatch || vehicleMatch || periodText.includes(rawLower)
    })
  }, [normalizedQuery, paidTransactions, searchQuery, selectedYear])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / HISTORY_PAGE_SIZE),
  )
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const paginatedTransactions = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * HISTORY_PAGE_SIZE
    return filteredTransactions.slice(startIndex, startIndex + HISTORY_PAGE_SIZE)
  }, [filteredTransactions, safeCurrentPage])

  const handleSearchChange = (nextValue: string) => {
    setSearchQuery(nextValue)
    setCurrentPage(1)
  }

  const handleYearChange = (nextYear: string) => {
    setSelectedYear(nextYear)
    setCurrentPage(1)
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedYear('ALL')
    setCurrentPage(1)
  }

  const showSkeleton = isLoadingPaidHistory && paidTransactions.length === 0
  const hasNoTransactions = !showSkeleton && paidTransactions.length === 0
  const isFilterEmpty =
    !showSkeleton && paidTransactions.length > 0 && filteredTransactions.length === 0

  return (
    <div className="min-w-0 space-y-6">
      {/* 1. Pencarian Nomor Kendaraan & Filter Tahun (@reui/c-select-13) */}
      <section aria-label="Pencarian dan filter tahun transaksi" className="min-w-0">
        <div className="flex min-w-0 flex-col gap-2 min-[375px]:flex-row min-[375px]:items-center sm:gap-2.5">
          <InputVar1
            value={searchQuery}
            onValueChange={handleSearchChange}
            placeholder="Cari No Kendaraan…"
            containerClassName="flex-1"
          />
          <InputVar2
            value={selectedYear}
            onValueChange={handleYearChange}
            options={yearOptions}
            className="w-full min-[375px]:w-[138px] sm:w-[156px] shrink-0"
          />
        </div>
      </section>

      {lastError ? (
        <AlertVar2
          title="Kendala Memuat Riwayat Transaksi"
          description={lastError}
          action={
            <BtnVar2
              tone="neutral"
              leftIcon={<RefreshCw className="size-4" />}
              loading={isLoadingPaidHistory}
              onClick={() => void loadAllPaidHistory()}
              className="px-3 text-xs"
            >
              Muat Ulang
            </BtnVar2>
          }
        />
      ) : null}

      {/* 2. Daftar Kartu Ringkas Riwayat Transaksi & Pagination */}
      <section
        aria-label="Daftar riwayat transaksi lunas"
        aria-busy={isLoadingPaidHistory}
        className="min-w-0 space-y-4"
      >
        {showSkeleton ? (
          <div
            aria-label="Memuat arsip transaksi lunas dari Samsat DIY"
            className="space-y-3"
          >
            {[0, 1, 2].map((slot) => (
              <div
                key={slot}
                className="h-[118px] animate-pulse rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-subtle)]"
              />
            ))}
          </div>
        ) : hasNoTransactions ? (
          <Frame spacing="sm">
            <FramePanel className="flex min-w-0 flex-col items-center justify-center gap-3 py-8 text-center">
              <div className="flex size-11 items-center justify-center rounded-full bg-[var(--brand-tint)] text-[var(--brand-primary)]">
                <Calendar className="size-5" aria-hidden="true" />
              </div>
              <div className="max-w-sm space-y-1">
                <p className="text-sm font-bold text-[var(--ink-primary)]">
                  Belum Ada Riwayat Transaksi
                </p>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  Belum terdapat catatan pembayaran pajak kendaraan yang tercatat lunas.
                </p>
              </div>
              <BtnVar2 tone="brand" onClick={returnHome}>
                Kembali ke Beranda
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
                  Transaksi Tidak Ditemukan
                </p>
                <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  Tidak ada riwayat pembayaran yang cocok dengan filter
                  {searchQuery.trim() ? (
                    <>
                      {' '}
                      <span className="font-tabular font-semibold text-[var(--ink-primary)]">
                        &ldquo;{searchQuery.trim()}&rdquo;
                      </span>
                    </>
                  ) : null}
                  {selectedYear !== 'ALL' ? (
                    <>
                      {' '}
                      tahun{' '}
                      <span className="font-tabular font-semibold text-[var(--ink-primary)]">
                        {selectedYear}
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
            <div className="space-y-3">
              {paginatedTransactions.map((entry) => (
                <CardVar4
                  key={`${entry.nopol}-${entry.history.ntpn}-${entry.history.tahun}`}
                  compact
                  nopol={entry.nopol}
                  vehicleName={`${entry.merk} ${entry.tipe}`}
                  jenis={entry.jenis}
                  item={entry.history}
                  onOpenEskkp={(item) =>
                    openEskkpDocument({
                      nopol: entry.nopol,
                      history: item,
                      fromRoute: 'history',
                    })
                  }
                />
              ))}
            </div>

            <PaginationVar1
              currentPage={safeCurrentPage}
              totalPages={totalPages}
              onPageChange={(nextPage) => setCurrentPage(nextPage)}
            />
          </>
        )}
      </section>
    </div>
  )
}

export default TransactionHistoryScreen
