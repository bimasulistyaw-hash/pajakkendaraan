import * as React from 'react'
import {
  ArrowLeft,
  Monitor,
  RotateCcw,
  Search,
  Smartphone,
  X,
} from 'lucide-react'
import { BRAND_ASSETS, pemdaEmblemUrl } from '@/assets/brand'
import { BadgeVar1, BtnVar2 } from '@/components/ds'
import { cn } from '@/lib/utils'
import { FoundationTokensSection } from './FoundationTokensSection'
import {
  DESIGN_SYSTEM_FILTER_TABS,
  DESIGN_SYSTEM_VARIANTS,
  DESIGN_SYSTEM_VARIANT_CATEGORIES,
  filterDesignSystemVariants,
  getVariantCountsByTab,
  type DesignSystemFilterTab,
  type DesignSystemVariantCategory,
} from './registry'
import {
  VariantShowcaseCard,
  type PreviewWidthMode,
} from './VariantShowcaseCard'

export interface DesignSystemScreenProps {
  onNavigateHome?: () => void
}

const FOUNDATION_SEARCH_KEYWORDS = [
  'foundation',
  'fondasi',
  'token',
  'warna',
  'color',
  'swatch',
  'brand',
  'surface',
  'ink',
  'status',
  'tipografi',
  'typography',
  'font',
  'inter',
  'sans',
  'single-font',
  'tabular',
  'tabular-nums',
  'tnum',
  'cv05',
  'mono',
  'radius',
  'spasi',
  'spacing',
  'shadow',
  'elevasi',
  'pemda',
  'bpd',
  'svg',
  'logo',
  'emblem',
] as const

function matchesFoundationQuery(query: string): boolean {
  const normalized = query.trim().toLowerCase()
  if (!normalized) return true
  return FOUNDATION_SEARCH_KEYWORDS.some((keyword) =>
    keyword.includes(normalized) || normalized.includes(keyword)
  )
}

export function DesignSystemScreen({
  onNavigateHome,
}: DesignSystemScreenProps) {
  const [searchQuery, setSearchQuery] = React.useState('')
  const [activeTab, setActiveTab] =
    React.useState<DesignSystemFilterTab>('Semua')
  const [globalPreviewMode, setGlobalPreviewMode] =
    React.useState<PreviewWidthMode>('fluid')

  const searchInputId = React.useId()

  const handleNavigateHome = React.useCallback(() => {
    if (onNavigateHome) {
      onNavigateHome()
      return
    }
    window.location.hash = '#/'
  }, [onNavigateHome])

  const handleResetFilters = React.useCallback(() => {
    setSearchQuery('')
    setActiveTab('Semua')
  }, [])

  const tabCounts = React.useMemo(
    () => getVariantCountsByTab(DESIGN_SYSTEM_VARIANTS),
    []
  )

  const filteredVariants = React.useMemo(
    () =>
      filterDesignSystemVariants(
        DESIGN_SYSTEM_VARIANTS,
        searchQuery,
        activeTab
      ),
    [searchQuery, activeTab]
  )

  const hasSearchQuery = searchQuery.trim().length > 0

  const showFoundations =
    activeTab === 'Foundations' ||
    (activeTab === 'Semua' && (!hasSearchQuery || matchesFoundationQuery(searchQuery)))

  const showVariantsSection = activeTab !== 'Foundations'

  const groupedCategories = React.useMemo(() => {
    const categoriesToShow: readonly DesignSystemVariantCategory[] =
      activeTab === 'Semua'
        ? DESIGN_SYSTEM_VARIANT_CATEGORIES
        : activeTab === 'Foundations'
          ? []
          : [activeTab]

    return categoriesToShow
      .map((category) => ({
        category,
        items: filteredVariants.filter((variant) => variant.category === category),
      }))
      .filter((group) => group.items.length > 0)
  }, [activeTab, filteredVariants])

  const isCompletelyEmpty = !showFoundations && filteredVariants.length === 0

  return (
    <div className="min-h-screen bg-[var(--surface-base)] text-[var(--ink-primary)]">
      {/* Dev-Only Top Header */}
      <header className="z-20 border-b border-[var(--border-default)] bg-[var(--surface-card)] sm:sticky sm:top-0">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 jss-page-px py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-[var(--jss-radius-md)] jss-gradient-header p-1.5">
              <img
                src={pemdaEmblemUrl}
                alt={BRAND_ASSETS.pemdaDiy.alt}
                width={BRAND_ASSETS.pemdaDiy.width}
                height={BRAND_ASSETS.pemdaDiy.height}
                loading="lazy"
                decoding="async"
                className="h-7 w-auto object-contain select-none"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-bold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-lg">
                  JSS PKB Design System &amp; Variant Registry
                </h1>
                <BadgeVar1 tone="brand" size="default" mono>
                  {DESIGN_SYSTEM_VARIANTS.length} Varian Terdaftar
                </BadgeVar1>
                <BadgeVar1 tone="gold" size="default" mono>
                  #/design-system
                </BadgeVar1>
              </div>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                Katalog komponen dev-only berbasis <span className="font-tabular font-semibold">@reui (base-nova)</span> &amp;{' '}
                <span className="font-tabular font-semibold">src/components/ds/</span>.
              </p>
            </div>
          </div>

          <BtnVar2
            tone="neutral"
            leftIcon={<ArrowLeft className="size-4" />}
            onClick={handleNavigateHome}
            className="shrink-0"
          >
            Kembali ke Prototype PKB
          </BtnVar2>
        </div>

        {/* Search, Global Preview Width Toggle & Category Filter Bar */}
        <div className="border-t border-[var(--border-default)] bg-[var(--surface-base)]/80">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 jss-page-px py-3">
            <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between">
              {/* Search by Variant ID or Name */}
              <div className="relative min-w-0 flex-1 md:max-w-md">
                <label htmlFor={searchInputId} className="sr-only">
                  Cari Variant ID atau nama komponen
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                <input
                  id={searchInputId}
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Cari Variant ID atau nama (mis. card-var1, btn-var1, table-var2, alert)..."
                  className="min-h-11 w-full rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] py-2 pr-10 pl-10 text-xs font-medium text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--brand-primary)] focus:outline-none sm:min-h-10 sm:text-[13px]"
                />
                {hasSearchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus kata kunci pencarian"
                    className="absolute top-1/2 right-0.5 inline-flex size-11 sm:size-9 -translate-y-1/2 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              {/* Global Preview Width Toggle */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                  Pratinjau Global:
                </span>
                <div
                  role="group"
                  aria-label="Mode lebar pratinjau global"
                  className="inline-flex items-center rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setGlobalPreviewMode('mobile')}
                    aria-pressed={globalPreviewMode === 'mobile'}
                    className={cn(
                      'inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
                      globalPreviewMode === 'mobile'
                        ? 'bg-[var(--brand-tint)] text-[var(--brand-deep)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    )}
                  >
                    <Smartphone className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Mobile 390px</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGlobalPreviewMode('fluid')}
                    aria-pressed={globalPreviewMode === 'fluid'}
                    className={cn(
                      'inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-xs font-semibold transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
                      globalPreviewMode === 'fluid'
                        ? 'bg-[var(--brand-tint)] text-[var(--brand-deep)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    )}
                  >
                    <Monitor className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Full Width</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Category Filter Chips */}
            <nav
              aria-label="Filter kategori Design System"
              className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0"
            >
              {DESIGN_SYSTEM_FILTER_TABS.map((tab) => {
                const isActive = activeTab === tab
                const count = tabCounts[tab]
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    aria-pressed={isActive}
                    className={cn(
                      'inline-flex min-h-11 sm:min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
                      isActive
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                        : 'border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                    )}
                  >
                    <span>{tab}</span>
                    <span
                      className={cn(
                        'font-tabular rounded-full px-1.5 py-0.25 text-[10px] font-bold',
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-[var(--surface-subtle)] text-[var(--ink-secondary)]'
                      )}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl space-y-10 jss-page-px jss-page-py">
        {showFoundations ? <FoundationTokensSection /> : null}

        {showVariantsSection && groupedCategories.length > 0 ? (
          <div className="min-w-0 space-y-10">
            {groupedCategories.map(({ category, items }) => (
              <section
                key={category}
                aria-labelledby={`ds-cat-${category}`}
                className="min-w-0 space-y-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[var(--border-default)] pb-2.5">
                  <h2
                    id={`ds-cat-${category}`}
                    className="text-base font-bold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-lg"
                  >
                    {category}
                  </h2>
                  <span className="font-tabular text-xs font-semibold text-[var(--ink-muted)]">
                    {items.length} varian aktif
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5">
                  {items.map((variant) => (
                    <VariantShowcaseCard
                      key={variant.id}
                      variant={variant}
                      globalPreviewMode={globalPreviewMode}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : null}

        {/* Empty-Search Recovery State */}
        {isCompletelyEmpty ? (
          <section
            aria-live="polite"
            className="mx-auto flex max-w-lg flex-col items-center rounded-[var(--jss-radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] px-6 py-10 text-center"
          >
            <span className="inline-flex size-12 items-center justify-center rounded-[var(--jss-radius-md)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)]">
              <Search className="size-5" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-base font-bold text-[var(--ink-primary)]">
              Varian tidak ditemukan
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              Tidak ada komponen atau token yang cocok dengan kata kunci{' '}
              <span className="font-tabular font-semibold text-[var(--ink-primary)]">
                &ldquo;{searchQuery.trim()}&rdquo;
              </span>{' '}
              pada kategori <span className="font-semibold text-[var(--ink-primary)]">{activeTab}</span>.
            </p>
            <div className="mt-5">
              <BtnVar2
                tone="brand"
                leftIcon={<RotateCcw className="size-4" />}
                onClick={handleResetFilters}
              >
                Reset Filter
              </BtnVar2>
            </div>
          </section>
        ) : null}

        {/* Dev Protocol Footer */}
        <footer className="border-t border-[var(--border-default)] pt-5 pb-4 text-xs text-[var(--ink-muted)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p>
              Aturan DS-First: seluruh perubahan tampilan komponen layar warga wajib dilakukan di{' '}
              <span className="font-tabular font-semibold text-[var(--ink-secondary)]">
                src/components/ds/
              </span>{' '}
              agar front-office dan{' '}
              <span className="font-tabular font-semibold text-[var(--ink-secondary)]">
                #/design-system
              </span>{' '}
              tetap sinkron.
            </p>
            <span className="font-tabular text-[11px] text-[var(--ink-muted)]">
              JSS Civic-Fintech · base-nova Free OSS
            </span>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default DesignSystemScreen
