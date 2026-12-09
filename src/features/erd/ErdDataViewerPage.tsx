import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import {
  ArrowLeft,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Code2,
  Columns3,
  Copy,
  Database,
  Download,
  FileCode,
  FolderOpen,
  Key,
  Link2,
  PanelLeft,
  Search,
  Table,
  TableProperties,
  Terminal,
  Workflow,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import pemdaEmblemUrl from '../../../assets/Pemda-DIY-Emblem.svg'
import { Badge } from '@/components/reui/badge'
import { Button } from '@/components/ui/button'
import {
  ERD_TABLES_DATA,
  ERD_TABLES_MAP,
  SCHEMA_CATEGORIES,
  type ErdColumnMeta,
  type ErdSampleCellValue,
  type InstitutionOwner,
  type TablePrefix,
} from '@/data/erdSampleData'
import type { ErdColumnTypeCategory } from '@/features/erd/erdDdlParser'

export type DataViewerSubTab = 'data' | 'columns' | 'ddl'

interface ErdDataViewerPageProps {
  initialTable?: string | null
  initialTab?: DataViewerSubTab
  openedFromCanvas?: boolean
  onNavigateHome: () => void
  onNavigateCanvas: () => void
  onSyncRoute: (tableName: string, subTab: DataViewerSubTab) => void
}

interface SortState {
  column: string | null
  direction: 'asc' | 'desc'
}

interface SelectedCellState {
  rowIndex: number
  columnName: string
  value: ErdSampleCellValue
  type: string
}

const DEFAULT_OPEN_TABS = ['ms_kendaraan_samsat', 'trx_billing_samsat', 'trx_qris_bpd'] as const

const OWNER_BADGE_VARIANT: Record<InstitutionOwner, 'info-light' | 'success-light' | 'warning-light' | 'secondary'> = {
  'KOMINFO/JSS': 'info-light',
  'SAMSAT DIY': 'success-light',
  'BPD DIY': 'warning-light',
  'SHARED/INFRA': 'secondary',
}

/**
 * High-contrast PostgreSQL 16+ syntax highlighter tuned for the dark bg-slate-900 SQL editor.
 */
function highlightSqlLine(line: string): ReactNode {
  if (!line || line.trim() === '') {
    return '\u00A0'
  }
  const trimmed = line.trim()
  if (trimmed.startsWith('--')) {
    return <span className="italic text-slate-400">{line}</span>
  }

  const tokenRegex =
    /(--.*$)|('(?:''|[^'])*')|(\b(?:CREATE|OR|REPLACE|FUNCTION|PROCEDURE|TRIGGER|VIEW|TABLE|INDEX|ON|INTO|INSERT|SELECT|FROM|WHERE|UPDATE|SET|DELETE|AND|NOT|NULL|DEFAULT|PRIMARY|KEY|FOREIGN|REFERENCES|UNIQUE|CONSTRAINT|CASCADE|RESTRICT|COALESCE|CASE|WHEN|THEN|ELSE|END|EXCLUDED|LANGUAGE|AS|BEGIN|DO|CONFLICT|ILIKE|IN|CHECK|GENERATED|ALWAYS|STORED|USING|BRIN|GIN|BTREE|COMMENT|IS|RETURNS|RETURN|BEFORE|AFTER|FOR|EACH|ROW|EXECUTE|IF|RAISE|EXCEPTION|JOIN|LEFT|GROUP|BY|ORDER|ASC|DESC|DISTINCT|OF|NEW|OLD|TRUE|FALSE|BETWEEN|EXISTS|EXTENSION)\b)|(\b(?:UUID|VARCHAR|INTEGER|BOOLEAN|TEXT|TIMESTAMPTZ|TIMESTAMP|DATE|TIME|JSONB|BYTEA|INET|DECIMAL|BIGINT|NUMERIC|plpgsql|gen_random_uuid|NOW|LENGTH|ARRAY_AGG|SUM|COUNT|MAX|jsonb_typeof)\b)|(\b\d+(?:\.\d+)?\b)|([a-zA-Z_][a-zA-Z0-9_]*)|([^\s\w]+)|(\s+)/gi

  const elements: ReactNode[] = []
  let match: RegExpExecArray | null
  let i = 0

  while ((match = tokenRegex.exec(line)) !== null) {
    const [full, comment, str, kw, dt, num, ident, punct] = match
    const key = `${i++}-${match.index}`
    if (comment) {
      elements.push(
        <span key={key} className="italic text-slate-400">
          {comment}
        </span>,
      )
    } else if (str) {
      elements.push(
        <span key={key} className="font-medium text-emerald-300">
          {str}
        </span>,
      )
    } else if (kw) {
      elements.push(
        <span key={key} className="font-bold text-sky-400">
          {kw}
        </span>,
      )
    } else if (dt) {
      elements.push(
        <span key={key} className="font-semibold text-violet-400">
          {dt}
        </span>,
      )
    } else if (num) {
      elements.push(
        <span key={key} className="font-medium text-amber-300">
          {num}
        </span>,
      )
    } else if (ident) {
      elements.push(
        <span key={key} className="font-medium text-slate-100">
          {ident}
        </span>,
      )
    } else if (punct) {
      elements.push(
        <span key={key} className="text-slate-400">
          {punct}
        </span>,
      )
    } else {
      elements.push(full)
    }
  }

  return elements.length > 0 ? elements : line
}

function TypeBadge({
  type,
  typeCategory,
  isPk,
  isFk,
  isUk,
}: {
  type: string
  typeCategory: ErdColumnTypeCategory
  isPk: boolean
  isFk: boolean
  isUk?: boolean
}) {
  if (isPk) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-100/90 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-800 shadow-2xs"
        title={`Primary Key (${type})`}
      >
        <Key className="size-2.5 text-amber-700" />
        <span>PK</span>
      </span>
    )
  }

  if (isFk) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded border border-indigo-300 bg-indigo-100/90 px-1.5 py-0.5 font-mono text-[10px] font-bold text-indigo-800 shadow-2xs"
        title={`Foreign Key (${type})`}
      >
        <Link2 className="size-2.5 text-indigo-700" />
        <span>FK</span>
      </span>
    )
  }

  if (isUk) {
    return (
      <span
        className="inline-flex items-center rounded border border-teal-300 bg-teal-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-teal-800"
        title={`Unique Key (${type})`}
      >
        UK
      </span>
    )
  }

  const categoryStyles: Record<ErdColumnTypeCategory, string> = {
    uuid: 'bg-purple-50 text-purple-700 border-purple-200',
    text: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    number: 'bg-blue-50 text-blue-700 border-blue-200',
    boolean: 'bg-rose-50 text-rose-700 border-rose-200',
    date: 'bg-amber-50 text-amber-800 border-amber-200',
    json: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    binary: 'bg-slate-100 text-slate-700 border-slate-300',
  }

  const style = categoryStyles[typeCategory]
  const shortType = type.length > 12 ? type.split('(')[0] : type

  return (
    <span
      className={`inline-flex items-center rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${style}`}
      title={type}
    >
      {shortType}
    </span>
  )
}

function serializeCellValue(value: ErdSampleCellValue): string {
  if (value === null || value === undefined) return 'NULL'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

function resolveValidTable(tableName?: string | null): string {
  if (tableName && ERD_TABLES_MAP[tableName]) return tableName
  return 'trx_billing_samsat'
}

export function ErdDataViewerPage({
  initialTable = null,
  initialTab = 'data',
  openedFromCanvas = false,
  onNavigateHome,
  onNavigateCanvas,
  onSyncRoute,
}: ErdDataViewerPageProps) {
  const resolvedInitialTable = resolveValidTable(initialTable)

  const [activeTableId, setActiveTableId] = useState<string>(resolvedInitialTable)
  const [openTabs, setOpenTabs] = useState<string[]>(() => {
    const base: string[] = [...DEFAULT_OPEN_TABS]
    if (!base.includes(resolvedInitialTable)) {
      base.push(resolvedInitialTable)
    }
    return base
  })
  const [activeSubTab, setActiveSubTab] = useState<DataViewerSubTab>(initialTab)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | TablePrefix>('ALL')
  const [gridSearchQuery, setGridSearchQuery] = useState('')
  const [sortConfig, setSortConfig] = useState<SortState>({ column: null, direction: 'asc' })
  const [selectedCell, setSelectedCell] = useState<SelectedCellState | null>(null)
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({})
  const [copiedCellKey, setCopiedCellKey] = useState<string | null>(null)
  const [activeDdlTab, setActiveDdlTab] = useState<'table' | 'companion'>('table')
  const [copiedDdl, setCopiedDdl] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const canvasToastShownRef = useRef(false)
  const copyCellTimerRef = useRef<number | null>(null)
  const copyDdlTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (copyCellTimerRef.current !== null) window.clearTimeout(copyCellTimerRef.current)
      if (copyDdlTimerRef.current !== null) window.clearTimeout(copyDdlTimerRef.current)
    }
  }, [])

  // Reset DDL sub-mode when switching tables
  useEffect(() => {
    setActiveDdlTab('table')
    setCopiedDdl(false)
  }, [activeTableId])

  // Notify when navigated directly by clicking an entity on the ERD Canvas
  useEffect(() => {
    if (openedFromCanvas && !canvasToastShownRef.current) {
      canvasToastShownRef.current = true
      toast.success(`Tabel "${resolvedInitialTable}" berhasil dibuka dari Kanvas ERD`)
      onSyncRoute(resolvedInitialTable, initialTab)
    }
  }, [openedFromCanvas, resolvedInitialTable, initialTab, onSyncRoute])

  // Sync when URL hash params change externally (e.g. browser back/forward)
  useEffect(() => {
    if (initialTable && ERD_TABLES_MAP[initialTable]) {
      setActiveTableId(initialTable)
      setOpenTabs((prev) => (prev.includes(initialTable) ? prev : [...prev, initialTable]))
      const tableMeta = ERD_TABLES_MAP[initialTable]
      setCollapsedCategories((prev) => ({ ...prev, [tableMeta.category]: false }))
      setCategoryFilter((prev) => (prev !== 'ALL' && prev !== tableMeta.category ? 'ALL' : prev))
    }
    setActiveSubTab(initialTab)
  }, [initialTable, initialTab])

  const currentTable = useMemo(() => {
    return ERD_TABLES_MAP[activeTableId] ?? ERD_TABLES_DATA[0]
  }, [activeTableId])

  const currentDdlText = useMemo(() => {
    if (activeDdlTab === 'companion' && currentTable.companionSql) {
      return currentTable.companionSql.sql
    }
    return currentTable.ddl
  }, [activeDdlTab, currentTable])

  const ddlLines = useMemo(() => currentDdlText.split(/\r?\n/), [currentDdlText])

  const filteredTables = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return ERD_TABLES_DATA.filter((table) => {
      const matchCategory = categoryFilter === 'ALL' || table.category === categoryFilter
      const matchSearch =
        !q ||
        table.tableName.toLowerCase().includes(q) ||
        table.displayName.toLowerCase().includes(q) ||
        table.description.toLowerCase().includes(q) ||
        table.owner.toLowerCase().includes(q)
      return matchCategory && matchSearch
    })
  }, [categoryFilter, searchTerm])

  const processedRows = useMemo(() => {
    let result = [...currentTable.rows]

    if (gridSearchQuery.trim()) {
      const q = gridSearchQuery.trim().toLowerCase()
      result = result.filter((row) =>
        Object.values(row).some((val) => {
          if (val === null || val === undefined) return false
          return serializeCellValue(val).toLowerCase().includes(q)
        }),
      )
    }

    if (sortConfig.column) {
      const sortCol = sortConfig.column
      result.sort((a, b) => {
        const valA = a[sortCol]
        const valB = b[sortCol]
        if (valA === valB) return 0
        if (valA === null || valA === undefined) return 1
        if (valB === null || valB === undefined) return -1
        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortConfig.direction === 'asc' ? valA - valB : valB - valA
        }
        const strA = serializeCellValue(valA)
        const strB = serializeCellValue(valB)
        return sortConfig.direction === 'asc'
          ? strA.localeCompare(strB, 'id')
          : strB.localeCompare(strA, 'id')
      })
    }

    return result
  }, [currentTable, gridSearchQuery, sortConfig])

  const handleSelectTable = (tableName: string, targetSubTab?: DataViewerSubTab) => {
    if (!ERD_TABLES_MAP[tableName]) return
    const nextTab = targetSubTab ?? activeSubTab
    setActiveTableId(tableName)
    setActiveSubTab(nextTab)
    setOpenTabs((prev) => (prev.includes(tableName) ? prev : [...prev, tableName]))
    setSelectedCell(null)
    setGridSearchQuery('')
    setSortConfig({ column: null, direction: 'asc' })
    setMobileNavOpen(false)
    onSyncRoute(tableName, nextTab)
  }

  const handleSelectSubTab = (subTab: DataViewerSubTab) => {
    setActiveSubTab(subTab)
    onSyncRoute(activeTableId, subTab)
  }

  const handleCloseTab = (e: MouseEvent, tableName: string) => {
    e.stopPropagation()
    const remaining = openTabs.filter((t) => t !== tableName)
    if (remaining.length === 0) {
      const fallback = ERD_TABLES_DATA[0].tableName
      setOpenTabs([fallback])
      setActiveTableId(fallback)
      onSyncRoute(fallback, activeSubTab)
    } else {
      setOpenTabs(remaining)
      if (activeTableId === tableName) {
        const nextActive = remaining[remaining.length - 1]
        setActiveTableId(nextActive)
        onSyncRoute(nextActive, activeSubTab)
      }
    }
  }

  const handleSortColumn = (colName: string) => {
    setSortConfig((prev) => {
      if (prev.column === colName) {
        if (prev.direction === 'asc') return { column: colName, direction: 'desc' }
        return { column: null, direction: 'asc' }
      }
      return { column: colName, direction: 'asc' }
    })
  }

  const handleCellClick = (rowIndex: number, col: ErdColumnMeta, value: ErdSampleCellValue) => {
    setSelectedCell({
      rowIndex: rowIndex + 1,
      columnName: col.name,
      value,
      type: col.type,
    })
  }

  const handleCopyCell = async (key: string, value: ErdSampleCellValue) => {
    const textToCopy = serializeCellValue(value)
    try {
      await navigator.clipboard.writeText(textToCopy)
      setCopiedCellKey(key)
      if (copyCellTimerRef.current !== null) window.clearTimeout(copyCellTimerRef.current)
      copyCellTimerRef.current = window.setTimeout(() => setCopiedCellKey(null), 1500)
      toast.success(
        `Nilai sel disalin: "${textToCopy.slice(0, 36)}${textToCopy.length > 36 ? '...' : ''}"`,
      )
    } catch {
      toast.error('Gagal menyalin nilai sel ke clipboard')
    }
  }

  const handleCopyDdl = async () => {
    try {
      await navigator.clipboard.writeText(currentDdlText)
      setCopiedDdl(true)
      toast.success('DDL SQL berhasil disalin ke clipboard')
      if (copyDdlTimerRef.current !== null) window.clearTimeout(copyDdlTimerRef.current)
      copyDdlTimerRef.current = window.setTimeout(() => setCopiedDdl(false), 2000)
    } catch {
      toast.error('Gagal menyalin DDL SQL')
    }
  }

  const handleDownloadDdl = () => {
    const filename =
      activeDdlTab === 'companion' && currentTable.companionSql
        ? currentTable.companionSql.filename
        : `${currentTable.tableName}.sql`
    const blob = new Blob([currentDdlText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    toast.success(`File ${filename} berhasil diunduh`)
  }

  const handleJumpToFkTarget = (refSpec: string) => {
    const targetTable = refSpec.split('(')[0]?.trim()
    if (targetTable && ERD_TABLES_MAP[targetTable]) {
      handleSelectTable(targetTable, 'data')
      toast.info(`Membuka tabel referensi "${targetTable}"`)
    }
  }

  const toggleCategoryCollapse = (catPrefix: TablePrefix) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [catPrefix]: !prev[catPrefix],
    }))
  }

  const renderSidebarContent = () => (
    <>
      {/* Navigator Header */}
      <div className="flex items-center justify-between border-b border-border/80 bg-muted/40 px-3 py-2.5 text-xs font-semibold text-foreground">
        <div className="flex items-center gap-1.5">
          <Database className="size-3.5 text-primary" />
          <span>Database Navigator</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-muted-foreground">
            {filteredTables.length} / {ERD_TABLES_DATA.length}
          </span>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
            aria-label="Tutup navigator tabel"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Table Search */}
      <div className="border-b border-border/80 bg-card/60 p-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari tabel atau pemilik..."
            className="min-h-11 sm:min-h-8 w-full rounded-lg border border-border bg-background py-1.5 pl-8 pr-10 sm:pr-7 text-xs text-foreground placeholder:text-muted-foreground transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] focus:border-primary focus:outline-none"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-0.5 top-1/2 inline-flex min-h-11 min-w-11 sm:min-h-6 sm:min-w-6 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground"
              aria-label="Hapus pencarian tabel"
            >
              <X className="size-3.5 sm:size-3" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap gap-1 border-b border-border/80 bg-muted/30 p-2 text-[11px]">
        {SCHEMA_CATEGORIES.map((cat) => {
          const isSelected = categoryFilter === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`inline-flex min-h-11 sm:min-h-6 cursor-pointer items-center rounded-md border px-2 py-0.5 font-mono text-[10px] transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] ${
                isSelected
                  ? 'border-primary bg-primary font-bold text-primary-foreground'
                  : 'border-border/70 bg-background text-muted-foreground hover:bg-accent hover:text-foreground'
              }`}
            >
              {cat.id === 'ALL' ? `ALL (${ERD_TABLES_DATA.length})` : `${cat.id} (${cat.count})`}
            </button>
          )
        })}
      </div>

      {/* Database Tree */}
      <div className="flex-1 divide-y divide-border/40 overflow-y-auto p-1.5 text-xs">
        <div className="flex items-center gap-1.5 px-2 py-1.5 font-mono text-[11px] text-muted-foreground">
          <FolderOpen className="size-3.5 shrink-0 text-amber-600" />
          <span className="font-semibold text-foreground">pkb_diy_db</span>
          <span>&gt; public &gt; Tables</span>
        </div>

        {SCHEMA_CATEGORIES.filter((c) => c.id !== 'ALL').map((cat) => {
          const catPrefix = cat.id as TablePrefix
          const tablesInCat = filteredTables.filter((t) => t.category === catPrefix)
          if (tablesInCat.length === 0) return null
          const isCollapsed = Boolean(collapsedCategories[catPrefix])

          return (
            <div key={cat.id} className="py-1">
              <button
                type="button"
                onClick={() => toggleCategoryCollapse(catPrefix)}
                className="flex min-h-11 sm:min-h-7 w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-left text-xs font-semibold text-foreground transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:bg-muted/70"
              >
                <div className="flex items-center gap-1.5">
                  {isCollapsed ? (
                    <ChevronRight className="size-3 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="size-3 text-muted-foreground" />
                  )}
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: cat.dotColor }}
                  />
                  <span className="font-mono text-[11px]">{cat.label}</span>
                </div>
                <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                  ({tablesInCat.length})
                </span>
              </button>

              {!isCollapsed && (
                <div className="ml-3 mt-0.5 space-y-0.5 border-l border-border/80 pl-1.5">
                  {tablesInCat.map((table) => {
                    const isSelected = activeTableId === table.tableName
                    return (
                      <button
                        key={table.tableName}
                        type="button"
                        onClick={() => handleSelectTable(table.tableName)}
                        className={`flex min-h-11 sm:min-h-7 w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-left font-mono text-xs transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] ${
                          isSelected
                            ? 'border border-primary/25 bg-primary/10 font-semibold text-primary'
                            : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                        }`}
                        title={`${table.displayName} [${table.owner}]: ${table.description}`}
                      >
                        <div className="flex min-w-0 items-center gap-1.5">
                          <Table className="size-3 shrink-0 text-muted-foreground" />
                          <span className="truncate">{table.tableName}</span>
                        </div>
                        <span className="rounded bg-muted px-1 text-[9px] tabular-nums text-muted-foreground">
                          {table.rows.length}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </>
  )

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background font-sans text-foreground select-none">
      {/* TOP HEADER: Light Minimalist Toolbar */}
      <header className="sticky top-0 z-30 flex min-h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-card/95 jss-page-px py-1.5 backdrop-blur-xl sm:h-14 sm:py-0">
        {/* Brand & Connection Pill */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={() => setMobileNavOpen((prev) => !prev)}
            className="min-h-11 min-w-11 sm:min-h-8 sm:min-w-8 shrink-0 lg:hidden"
            aria-label="Buka atau tutup navigator database"
          >
            <PanelLeft className="size-4" />
          </Button>
          <img
            src={pemdaEmblemUrl}
            alt="Lambang Pemda D.I. Yogyakarta"
            className="h-9 w-auto shrink-0 object-contain"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="flex items-center gap-1.5 truncate text-sm font-semibold tracking-tight text-foreground sm:text-base">
                <Database className="hidden size-4 shrink-0 text-primary sm:inline" />
                <span className="truncate">Viewer Data Sampel Database</span>
              </h1>
              <Badge variant="info-light" size="sm" radius="full" className="hidden sm:inline-flex">
                PostgreSQL 16+
              </Badge>
              <span className="hidden font-mono text-xs tabular-nums text-muted-foreground xl:inline">
                pkb_diy_db:5432@localhost
              </span>
            </div>
            <div className="mt-0.5 hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
              <span>{ERD_TABLES_DATA.length} Tabel Terdaftar</span>
              <span>·</span>
              <span>Kominfo JSS × Samsat DIY × Bank BPD DIY</span>
            </div>
          </div>
        </div>

        {/* View Switcher: Kanvas ERD vs DBeaver Grid */}
        <div className="flex shrink-0 items-center rounded-lg border border-border bg-muted/80 p-0.5 text-xs">
          <button
            type="button"
            onClick={onNavigateCanvas}
            className="flex min-h-11 sm:min-h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-muted-foreground transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:bg-background/50 hover:text-foreground"
            title="Kembali ke Kanvas Diagram Mermaid ERD"
          >
            <Workflow className="size-3.5" />
            <span className="hidden sm:inline">Kanvas ERD</span>
          </button>
          <span className="flex min-h-11 sm:min-h-8 items-center gap-1.5 rounded-md bg-background px-3 py-1.5 font-semibold text-foreground">
            <TableProperties className="size-3.5 text-primary" />
            <span className="hidden sm:inline">DBeaver Grid</span>
          </span>
        </div>

        {/* Right Action */}
        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onNavigateHome}
            className="min-h-11 sm:h-8 sm:min-h-8 shrink-0 border-border bg-background/80 text-xs hover:bg-accent"
            aria-label="Kembali ke beranda prototype"
          >
            <ArrowLeft className="size-3.5" />
            <span className="hidden md:inline">Kembali ke Beranda</span>
          </Button>
        </div>
      </header>

      {/* WORKSPACE BODY: Left Navigator + Right Editor */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden w-72 shrink-0 flex-col border-r border-border bg-muted/20 lg:flex">
          {renderSidebarContent()}
        </aside>

        {/* Mobile/Tablet Slide-Over Navigator */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-[1px]"
              onClick={() => setMobileNavOpen(false)}
            />
            <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-border bg-card shadow-xl">
              {renderSidebarContent()}
            </aside>
          </div>
        )}

        {/* RIGHT MAIN PANE: Tabbed Editor & DBeaver Grid */}
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background">
          {/* TOP TAB BAR: Multi-tab opened tables */}
          <div className="flex min-h-12 sm:min-h-10 shrink-0 items-center gap-1 overflow-x-auto overflow-y-hidden border-b border-border bg-muted/40 px-2 py-1 text-xs">
            {openTabs.map((tabName) => {
              const isActive = activeTableId === tabName
              return (
                <div
                  key={tabName}
                  onClick={() => handleSelectTable(tabName)}
                  className={`group flex min-h-11 sm:min-h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1 font-mono text-xs transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] ${
                    isActive
                      ? 'border-primary/35 bg-card font-semibold text-foreground'
                      : 'border-transparent bg-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                  }`}
                >
                  <Table
                    className={`size-3 ${isActive ? 'text-primary' : 'text-muted-foreground'}`}
                  />
                  <span>{tabName}</span>
                  <button
                    type="button"
                    onClick={(e) => handleCloseTab(e, tabName)}
                    className="-my-2 -mr-1.5 ml-1 inline-flex min-h-11 min-w-11 sm:my-0 sm:mr-0 sm:min-h-5 sm:min-w-5 items-center justify-center rounded p-0.5 text-muted-foreground transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:bg-muted hover:text-destructive"
                    title="Tutup tab"
                    aria-label={`Tutup tab ${tabName}`}
                  >
                    <X className="size-3.5 sm:size-2.5" />
                  </button>
                </div>
              )
            })}
          </div>

          {/* TABLE HEADER & 3 SUB-TABS */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-bold text-foreground">
                  {currentTable.tableName}
                </span>
                <Badge variant={OWNER_BADGE_VARIANT[currentTable.owner]} size="sm" radius="full">
                  {currentTable.owner}
                </Badge>
                <span className="rounded border border-border/80 bg-muted px-2 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
                  {currentTable.columns.length} kolom
                </span>
                <span className="rounded border border-border/80 bg-muted px-2 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
                  {currentTable.rows.length} sampel baris
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-muted-foreground" title={currentTable.description}>
                {currentTable.description}
              </p>
            </div>

            {/* Sub-Tabs Switcher: Data, Kolom & Kamus, DDL SQL */}
            <div className="flex w-full shrink-0 flex-nowrap items-center overflow-x-auto rounded-lg border border-border bg-muted/80 p-0.5 text-xs sm:w-auto">
              <button
                type="button"
                onClick={() => handleSelectSubTab('data')}
                className={`flex min-h-11 sm:min-h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1 font-medium transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] ${
                  activeSubTab === 'data'
                    ? 'bg-background font-semibold text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Table className="size-3.5 text-primary" />
                <span>Data ({processedRows.length})</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectSubTab('columns')}
                className={`flex min-h-11 sm:min-h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1 font-medium transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] ${
                  activeSubTab === 'columns'
                    ? 'bg-background font-semibold text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Columns3 className="size-3.5 text-primary" />
                <span>Kolom &amp; Kamus ({currentTable.columns.length})</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectSubTab('ddl')}
                className={`flex min-h-11 sm:min-h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1 font-medium transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] ${
                  activeSubTab === 'ddl'
                    ? 'bg-background font-semibold text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Code2 className="size-3.5 text-primary" />
                <span>DDL SQL</span>
                {currentTable.companionSql && (
                  <span className="ml-0.5 rounded border border-indigo-200 bg-indigo-100 px-1 py-0.5 text-[9px] font-bold text-indigo-700">
                    {currentTable.companionSql.badge}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* ================================================================= */}
          {/* SUB-TAB 1: SPREADSHEET DATA GRID                                  */}
          {/* ================================================================= */}
          {activeSubTab === 'data' && (
            <div className="flex flex-1 flex-col overflow-hidden">
              {/* Instant Search Input */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card/60 px-4 py-2 text-xs">
                <div className="relative max-w-md flex-1">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={gridSearchQuery}
                    onChange={(e) => setGridSearchQuery(e.target.value)}
                    placeholder={`Cari instan di ${currentTable.tableName}...`}
                    className="min-h-11 sm:min-h-8 w-full rounded-lg border border-border bg-background py-1 pl-8 pr-10 sm:pr-7 text-xs text-foreground placeholder:text-muted-foreground transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] focus:border-primary focus:outline-none"
                  />
                  {gridSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setGridSearchQuery('')}
                      className="absolute right-0.5 top-1/2 inline-flex min-h-11 min-w-11 sm:min-h-6 sm:min-w-6 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground"
                      title="Reset filter"
                      aria-label="Reset filter baris"
                    >
                      <X className="size-3.5 sm:size-3" />
                    </button>
                  )}
                </div>

                <div className="font-mono text-xs tabular-nums text-muted-foreground">
                  Menampilkan <span className="font-semibold text-foreground">{processedRows.length}</span>{' '}
                  dari {currentTable.rows.length} baris
                </div>
              </div>

              {/* Spreadsheet Table Grid Container */}
              <div className="flex-1 overflow-auto bg-background">
                <table className="w-full border-collapse text-left font-mono text-xs">
                  <thead className="sticky top-0 z-10 border-b border-border bg-slate-50 dark:bg-slate-900">
                    <tr>
                      <th className="sticky left-0 z-20 w-12 border-b border-r border-border bg-slate-100/95 px-2 py-2 text-center text-[10px] font-bold text-muted-foreground dark:bg-slate-800">
                        #
                      </th>
                      {currentTable.columns.map((col) => {
                        const isSorted = sortConfig.column === col.name
                        return (
                          <th
                            key={col.name}
                            onClick={() => handleSortColumn(col.name)}
                            className="cursor-pointer whitespace-nowrap border-b border-r border-border px-3 py-2 text-xs font-semibold text-foreground transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:bg-slate-100 dark:hover:bg-slate-800"
                            title={`Urutkan kolom: ${col.name} (${col.type})`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <TypeBadge
                                  type={col.type}
                                  typeCategory={col.typeCategory}
                                  isPk={col.isPk}
                                  isFk={col.isFk}
                                  isUk={col.isUk}
                                />
                                <span
                                  className={
                                    col.isPk
                                      ? 'font-bold text-amber-800 dark:text-amber-300'
                                      : 'font-semibold text-slate-800 dark:text-slate-100'
                                  }
                                >
                                  {col.name}
                                </span>
                              </div>
                              <span className="inline-flex items-center text-muted-foreground">
                                {isSorted ? (
                                  sortConfig.direction === 'asc' ? (
                                    <ChevronUp className="size-3.5 text-primary" aria-hidden="true" />
                                  ) : (
                                    <ChevronDown className="size-3.5 text-primary" aria-hidden="true" />
                                  )
                                ) : (
                                  <ArrowUpDown className="size-3 opacity-45 hover:opacity-100" aria-hidden="true" />
                                )}
                              </span>
                            </div>
                          </th>
                        )
                      })}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-border/60">
                    {processedRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={currentTable.columns.length + 1}
                          className="py-12 text-center font-sans text-muted-foreground"
                        >
                          Tidak ada baris data yang cocok dengan pencarian &ldquo;{gridSearchQuery}&rdquo;.
                        </td>
                      </tr>
                    ) : (
                      processedRows.map((row, rowIndex) => (
                        <tr
                          key={rowIndex}
                          className="group transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:bg-slate-50/80 dark:hover:bg-slate-900/50"
                        >
                          <td className="sticky left-0 z-10 border-r border-border bg-slate-50/95 px-2 py-1.5 text-center font-mono text-[11px] tabular-nums text-muted-foreground select-none group-hover:text-foreground dark:bg-slate-900/95">
                            {rowIndex + 1}
                          </td>

                          {currentTable.columns.map((col) => {
                            const value = row[col.name] ?? null
                            const isSelected =
                              selectedCell?.rowIndex === rowIndex + 1 &&
                              selectedCell?.columnName === col.name
                            const cellKey = `${rowIndex}-${col.name}`
                            const isCopied = copiedCellKey === cellKey
                            const fullText = serializeCellValue(value)

                            return (
                              <td
                                key={col.name}
                                onClick={() => handleCellClick(rowIndex, col, value)}
                                onDoubleClick={() => void handleCopyCell(cellKey, value)}
                                className={`relative cursor-cell whitespace-nowrap border-r border-border/70 px-3 py-1.5 font-mono text-xs text-slate-800 transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] dark:text-slate-200 ${
                                  isSelected
                                    ? 'bg-primary/5 font-semibold text-foreground ring-2 ring-inset ring-primary'
                                    : ''
                                }`}
                                title={
                                  col.typeCategory === 'json' && value !== null
                                    ? fullText
                                    : 'Klik untuk memilih sel · Double-click untuk menyalin'
                                }
                              >
                                {value === null || value === undefined ? (
                                  <span className="font-sans text-[11px] italic text-muted-foreground">
                                    [NULL]
                                  </span>
                                ) : col.typeCategory === 'boolean' ? (
                                  <span
                                    className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                                      value
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                        : 'border-rose-200 bg-rose-50 text-rose-700'
                                    }`}
                                  >
                                    {value ? 'true' : 'false'}
                                  </span>
                                ) : col.typeCategory === 'json' ? (
                                  <span className="text-[11px] text-cyan-700 dark:text-cyan-300">
                                    {fullText.length > 44 ? `${fullText.slice(0, 44)}...` : fullText}
                                  </span>
                                ) : col.typeCategory === 'uuid' ? (
                                  <span className="text-[11px] text-purple-700 dark:text-purple-300">
                                    {fullText}
                                  </span>
                                ) : col.typeCategory === 'binary' ? (
                                  <span className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                    {fullText}
                                  </span>
                                ) : (
                                  <span
                                    className={
                                      col.isPk
                                        ? 'font-bold text-amber-900 dark:text-amber-200'
                                        : col.typeCategory === 'number'
                                          ? 'tabular-nums'
                                          : ''
                                    }
                                  >
                                    {fullText}
                                  </span>
                                )}

                                {isCopied && (
                                  <span className="absolute right-1 top-1 rounded bg-emerald-700 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                                    Tersalin!
                                  </span>
                                )}
                              </td>
                            )
                          })}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* BOTTOM STATUS BAR */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-4 py-2 font-mono text-[11px] text-muted-foreground">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="size-2 shrink-0 rounded-full bg-emerald-500" />
                  <span className="max-w-sm truncate sm:max-w-md">
                    SELECT * FROM public.{currentTable.tableName}
                    {gridSearchQuery ? ` WHERE [${gridSearchQuery}]` : ''}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="tabular-nums">{processedRows.length} baris dimuat</span>
                  {selectedCell ? (
                    <span
                      className="max-w-md truncate rounded border border-border bg-muted px-2 py-0.5 text-foreground"
                      title={serializeCellValue(selectedCell.value)}
                    >
                      Sel [R{selectedCell.rowIndex}:C &apos;{selectedCell.columnName}&apos;] ·{' '}
                      {selectedCell.type} = {serializeCellValue(selectedCell.value).slice(0, 64)}
                      {serializeCellValue(selectedCell.value).length > 64 ? '...' : ''}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Double-click sel untuk salin nilai</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* SUB-TAB 2: KOLOM & KAMUS DATA                                     */}
          {/* ================================================================= */}
          {activeSubTab === 'columns' && (
            <div className="flex-1 overflow-auto bg-muted/10 p-4">
              <div className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/30 px-4 py-3 text-xs font-semibold text-foreground">
                  <div className="min-w-0">
                    <span>Kamus Metadata Kolom: {currentTable.tableName}</span>
                    <p className="mt-0.5 font-mono text-[11px] font-normal text-muted-foreground">
                      API Mapping: {currentTable.apiMapping}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                    {currentTable.columns.length} Total Kolom · Sumber: docs/ERD.md
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b border-border bg-muted/20 text-[11px] text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2.5">#</th>
                        <th className="px-3 py-2.5">Nama Kolom</th>
                        <th className="px-3 py-2.5">Tipe Data</th>
                        <th className="px-3 py-2.5">Kategori</th>
                        <th className="px-3 py-2.5">Not Null</th>
                        <th className="px-3 py-2.5">Kunci (Key)</th>
                        <th className="px-3 py-2.5">Referensi FK</th>
                        <th className="px-3 py-2.5">Nilai Default</th>
                        <th className="px-3 py-2.5">Sumber &amp; Keterangan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-slate-800 dark:text-slate-200">
                      {currentTable.columns.map((col, index) => (
                        <tr
                          key={col.name}
                          className="transition-colors hover:bg-muted/40"
                        >
                          <td className="px-3 py-2 tabular-nums text-muted-foreground">
                            {index + 1}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 font-bold text-foreground">
                            {col.name}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 font-semibold text-sky-700 dark:text-sky-300">
                            {col.type}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2">
                            <TypeBadge
                              type={col.type}
                              typeCategory={col.typeCategory}
                              isPk={col.isPk}
                              isFk={col.isFk}
                              isUk={col.isUk}
                            />
                          </td>
                          <td className="whitespace-nowrap px-3 py-2">
                            {!col.nullable ? (
                              <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                YES (Wajib)
                              </span>
                            ) : (
                              <span className="text-muted-foreground">NO (Opsional)</span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2">
                            <div className="flex items-center gap-1">
                              {col.isPk && (
                                <span className="rounded border border-amber-300 bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                  PRIMARY KEY
                                </span>
                              )}
                              {col.isFk && (
                                <span className="rounded border border-indigo-300 bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-800">
                                  FOREIGN KEY
                                </span>
                              )}
                              {col.isUk && (
                                <span className="rounded border border-teal-300 bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-800">
                                  UNIQUE
                                </span>
                              )}
                              {!col.isPk && !col.isFk && !col.isUk && (
                                <span className="text-muted-foreground">-</span>
                              )}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-3 py-2">
                            {col.references ? (
                              <button
                                type="button"
                                onClick={() => handleJumpToFkTarget(col.references!)}
                                className="inline-flex cursor-pointer items-center gap-1 text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300"
                                title={`Klik untuk membuka tabel ${col.references.split('(')[0]}`}
                              >
                                <Link2 className="size-3 shrink-0" />
                                <span>{col.references}</span>
                              </button>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">
                            {col.defaultValue || '-'}
                          </td>
                          <td className="min-w-56 px-3 py-2 font-sans text-xs text-muted-foreground">
                            <span
                              className={`mr-1.5 inline-block rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                                col.origin === 'API/UI'
                                  ? 'border-sky-200 bg-sky-50 text-sky-700'
                                  : 'border-slate-200 bg-slate-100 text-slate-600'
                              }`}
                            >
                              {col.origin}
                            </span>
                            <span>{col.note}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* SUB-TAB 3: DDL SQL & TRIGGER / VIEW PENDAMPING                    */}
          {/* ================================================================= */}
          {activeSubTab === 'ddl' && (
            <div className="flex flex-1 flex-col overflow-hidden bg-slate-950 text-slate-100">
              {/* Header Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/95 px-4 py-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  {currentTable.companionSql ? (
                    <div className="inline-flex flex-wrap rounded-lg border border-slate-700 bg-slate-800 p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setActiveDdlTab('table')}
                        className={`flex min-h-11 sm:min-h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] ${
                          activeDdlTab === 'table'
                            ? 'bg-slate-700 font-semibold text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Table className="size-3.5 text-sky-400" />
                        <span>DDL Tabel ({currentTable.tableName})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveDdlTab('companion')}
                        className={`flex min-h-11 sm:min-h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] ${
                          activeDdlTab === 'companion'
                            ? 'bg-indigo-600 font-semibold text-white'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Workflow className="size-3.5 text-indigo-200" />
                        <span>{currentTable.companionSql.label}</span>
                      </button>
                    </div>
                  ) : (
                    <span className="font-mono text-xs font-semibold text-slate-300">
                      public.{currentTable.tableName}
                    </span>
                  )}

                  <span className="rounded border border-slate-700 bg-slate-800/80 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                    PostgreSQL 16+ Dialect
                  </span>
                </div>

                {/* Copy & Download Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyDdl()}
                    className="inline-flex min-h-11 sm:min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:bg-slate-700 hover:text-white"
                    title="Salin SQL ke Clipboard"
                  >
                    {copiedDdl ? (
                      <>
                        <Check className="size-3.5 text-emerald-400" />
                        <span className="font-semibold text-emerald-300">Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5 text-slate-400" />
                        <span>Salin SQL</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadDdl}
                    className="inline-flex min-h-11 sm:min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:bg-slate-700 hover:text-white"
                    title="Unduh file .sql"
                  >
                    <Download className="size-3.5 text-slate-400" />
                    <span>Unduh .sql</span>
                  </button>
                </div>
              </div>

              {/* Code Editor Container */}
              <div className="flex-1 overflow-auto p-4 font-mono text-xs selection:bg-sky-900 selection:text-white">
                <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                  {/* Window Bar */}
                  <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-4 py-2 text-[11px] text-slate-400">
                    <div className="flex items-center gap-2">
                      <div className="mr-2 flex items-center gap-1.5">
                        <span className="inline-block size-2.5 rounded-full bg-rose-500/80" />
                        <span className="inline-block size-2.5 rounded-full bg-amber-500/80" />
                        <span className="inline-block size-2.5 rounded-full bg-emerald-500/80" />
                      </div>
                      <FileCode className="size-3.5 text-sky-400" />
                      <span className="font-semibold text-slate-200">
                        {activeDdlTab === 'companion' && currentTable.companionSql
                          ? currentTable.companionSql.filename
                          : `${currentTable.tableName}.sql`}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-[10px] text-slate-400">
                      <span className="tabular-nums">{ddlLines.length} baris</span>
                      <span>UTF-8</span>
                      <span>PostgreSQL PL/pgSQL</span>
                    </div>
                  </div>

                  {/* Code Body */}
                  <div className="overflow-x-auto p-3 select-text">
                    <table className="w-full border-collapse">
                      <tbody>
                        {ddlLines.map((line, idx) => (
                          <tr key={idx} className="transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:bg-slate-800/60">
                            <td className="w-12 select-none border-r border-slate-800/80 pr-4 text-right align-top font-mono text-[11px] tabular-nums text-slate-400">
                              {idx + 1}
                            </td>
                            <td className="whitespace-pre pl-4 align-top font-mono text-xs text-slate-100">
                              {highlightSqlLine(line)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Footer Notes */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 font-sans text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Terminal className="size-3.5 shrink-0 text-sky-400" />
                    <span>
                      Diekstrak langsung dari <code className="text-slate-200">docs/ERD.md</code>{' '}
                      (PostgreSQL 16+ siap eksekusi di psql, DBeaver, pgAdmin, atau migration runner).
                    </span>
                  </span>
                  {activeDdlTab === 'companion' && currentTable.companionSql && (
                    <span className="font-medium text-indigo-300">
                      {currentTable.companionSql.footerNote}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default ErdDataViewerPage
