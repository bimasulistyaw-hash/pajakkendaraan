import { useMemo, useState, useEffect } from "react"
import { Link, useLocation, useSearchParams } from "react-router-dom"
import {
  ArrowLeft,
  ArrowUpDown,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Columns3,
  Copy,
  Database,
  Download,
  FileCode,
  Key,
  Link2,
  Search,
  Table,
  TableProperties,
  Workflow,
  X,
} from "lucide-react"
import { Badge } from "@/components/reui/badge"
import { Button } from "@/components/ui/button"
import { ERD_TABLES_DATA, SCHEMA_CATEGORIES } from "@/data/erdSampleData"
import logoPemkot from "@/assets/logo-pemkot-jogja.png"

// Helper to tokenize and syntax-highlight SQL code lines
function highlightSqlLine(line) {
  if (!line || line.trim() === "") {
    return "\u00A0"
  }
  const trimmed = line.trim()
  if (trimmed.startsWith("--")) {
    return <span className="text-slate-400 italic">{line}</span>
  }

  const tokenRegex =
    /(--.*$)|('(?:''|[^'])*')|(\b(?:CREATE|OR|REPLACE|PROCEDURE|TABLE|INDEX|ON|INTO|INSERT|SELECT|FROM|WHERE|UPDATE|SET|DELETE|AND|NOT|NULL|DEFAULT|PRIMARY|KEY|FOREIGN|REFERENCES|UNIQUE|CONSTRAINT|CASCADE|RESTRICT|COALESCE|CASE|WHEN|THEN|ELSE|END|EXCLUDED|LANGUAGE|AS|BEGIN|DO|CONFLICT|ILIKE|IN)\b)|(\b(?:UUID|VARCHAR|INTEGER|BOOLEAN|TEXT|TIMESTAMPTZ|DATE|JSONB|DECIMAL|BIGINT|NUMERIC|plpgsql|gen_random_uuid|NOW)\b)|([a-zA-Z_][a-zA-Z0-9_]*)|([^\s\w]+)|(\s+)/gi

  const elements = []
  let match
  let i = 0

  while ((match = tokenRegex.exec(line)) !== null) {
    const [full, comment, str, kw, dt, ident, punct] = match
    const key = `${i++}-${match.index}`
    if (comment) {
      elements.push(
        <span key={key} className="text-slate-400 italic">
          {comment}
        </span>
      )
    } else if (str) {
      elements.push(
        <span key={key} className="text-emerald-700 font-medium">
          {str}
        </span>
      )
    } else if (kw) {
      elements.push(
        <span key={key} className="text-blue-700 font-bold">
          {kw}
        </span>
      )
    } else if (dt) {
      elements.push(
        <span key={key} className="text-purple-700 font-semibold">
          {dt}
        </span>
      )
    } else if (ident) {
      elements.push(
        <span key={key} className="text-slate-900 font-medium">
          {ident}
        </span>
      )
    } else if (punct) {
      elements.push(
        <span key={key} className="text-slate-600">
          {punct}
        </span>
      )
    } else {
      elements.push(full)
    }
  }

  return elements.length > 0 ? elements : line
}

// Helper to render type badges in clean light DBeaver style
function TypeBadge({ type, typeCategory, isPk, isFk }) {
  if (isPk) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded bg-amber-100/90 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 font-mono border border-amber-300 shadow-2xs"
        title="Primary Key"
      >
        <Key className="size-2.5 text-amber-700" />
        <span>PK</span>
      </span>
    )
  }
  if (isFk) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded bg-indigo-100/90 px-1.5 py-0.5 text-[10px] font-bold text-indigo-800 font-mono border border-indigo-300 shadow-2xs"
        title="Foreign Key"
      >
        <Link2 className="size-2.5 text-indigo-700" />
        <span>FK</span>
      </span>
    )
  }

  const categoryStyles = {
    uuid: "bg-purple-50 text-purple-700 border-purple-200",
    text: "bg-emerald-50 text-emerald-700 border-emerald-200",
    number: "bg-blue-50 text-blue-700 border-blue-200",
    boolean: "bg-rose-50 text-rose-700 border-rose-200",
    date: "bg-amber-50 text-amber-800 border-amber-200",
    json: "bg-cyan-50 text-cyan-700 border-cyan-200",
  }

  const style = categoryStyles[typeCategory] || "bg-slate-100 text-slate-700 border-slate-200"
  const shortType = type.length > 12 ? type.split("(")[0] : type

  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold font-mono border ${style}`}
      title={type}
    >
      {shortType}
    </span>
  )
}

export function ErdDataViewerPage() {
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialTable = searchParams.get("table") || "trx_periode_survei"
  const initialSubTab = searchParams.get("tab") || "data"

  const [activeTableId, setActiveTableId] = useState(initialTable)
  const [openTabs, setOpenTabs] = useState(() => {
    const defaultTabs = ["trx_periode_survei", "trx_sasaran_evaluasi_survei", "trx_pertanyaan"]
    if (!defaultTabs.includes(initialTable)) {
      return [...defaultTabs, initialTable]
    }
    return defaultTabs
  })
  const [activeSubTab, setActiveSubTab] = useState(initialSubTab) // 'data' or 'columns'
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("ALL")
  const [gridSearchQuery, setGridSearchQuery] = useState("")
  const [sortConfig, setSortConfig] = useState({ column: null, direction: "asc" })
  const [selectedCell, setSelectedCell] = useState(null)
  const [collapsedCategories, setCollapsedCategories] = useState({})
  const [copiedCellKey, setCopiedCellKey] = useState(null)
  const [toastMessage, setToastMessage] = useState(null)
  const [activeDdlTab, setActiveDdlTab] = useState("table") // 'table' | 'procedure'
  const [copiedDdl, setCopiedDdl] = useState(false)

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  // Reset activeDdlTab when switching tables
  useEffect(() => {
    setActiveDdlTab("table")
    setCopiedDdl(false)
  }, [activeTableId])

  // Handle toast notification if navigated from ERD Canvas
  useEffect(() => {
    if (location.state?.fromCanvas && searchParams.get("table")) {
      showToast(`Tabel "${searchParams.get("table")}" berhasil dibuka dari Kanvas ERD`)
      window.history.replaceState({}, document.title)
    }
  }, [location.state, searchParams])

  // Sync state if URL changes
  useEffect(() => {
    const tableParam = searchParams.get("table")
    const tabParam = searchParams.get("tab")
    if (tableParam) {
      if (tableParam !== activeTableId) {
        setActiveTableId(tableParam)
        if (!openTabs.includes(tableParam)) {
          setOpenTabs((prev) => [...prev, tableParam])
        }
      }
      const tableData = ERD_TABLES_DATA.find((t) => t.tableName === tableParam)
      if (tableData?.category) {
        setCollapsedCategories((prev) => ({ ...prev, [tableData.category]: false }))
        setCategoryFilter((prev) => (prev !== "ALL" && prev !== tableData.category ? "ALL" : prev))
      }
    }
    if (tabParam && tabParam !== activeSubTab) {
      setActiveSubTab(tabParam)
    }
  }, [searchParams])

  // Active table metadata & data
  const currentTable = useMemo(() => {
    return ERD_TABLES_DATA.find((t) => t.tableName === activeTableId) || ERD_TABLES_DATA[0]
  }, [activeTableId])

  const currentDdlText = useMemo(() => {
    if (activeDdlTab === "procedure" && currentTable.procedureDdl) {
      return currentTable.procedureDdl
    }
    return currentTable.ddl || "-- DDL belum tersedia untuk tabel ini"
  }, [activeDdlTab, currentTable])

  const formattedDdlText = useMemo(() => {
    let text = currentDdlText || ""
    if (text.includes("\\r\\n")) text = text.replace(/\\r\\n/g, "\n")
    if (text.includes("\\n")) text = text.replace(/\\n/g, "\n")
    return text
  }, [currentDdlText])

  const ddlLines = useMemo(() => {
    return formattedDdlText.split(/\r?\n/)
  }, [formattedDdlText])

  const handleCopyDdl = async () => {
    try {
      await navigator.clipboard.writeText(formattedDdlText)
      setCopiedDdl(true)
      showToast("DDL SQL berhasil disalin ke clipboard")
      setTimeout(() => setCopiedDdl(false), 2000)
    } catch {
      showToast("Gagal menyalin DDL")
    }
  }

  const handleDownloadDdl = () => {
    const filename =
      activeDdlTab === "procedure"
        ? `sp_populate_roster_${currentTable.tableName}.sql`
        : `${currentTable.tableName}.sql`
    const blob = new Blob([formattedDdlText], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    showToast(`File ${filename} berhasil diunduh`)
  }

  // Handle open tab
  const handleSelectTable = (tableName) => {
    setActiveTableId(tableName)
    setSearchParams({ table: tableName, tab: activeSubTab }, { replace: true })
    if (!openTabs.includes(tableName)) {
      setOpenTabs((prev) => [...prev, tableName])
    }
    setSelectedCell(null)
    setGridSearchQuery("")
    setSortConfig({ column: null, direction: "asc" })
  }

  const handleSelectSubTab = (subTab) => {
    setActiveSubTab(subTab)
    setSearchParams({ table: activeTableId, tab: subTab }, { replace: true })
  }

  // Handle close tab
  const handleCloseTab = (e, tableName) => {
    e.stopPropagation()
    const remaining = openTabs.filter((t) => t !== tableName)
    if (remaining.length === 0) {
      const fallback = ERD_TABLES_DATA[0].tableName
      setOpenTabs([fallback])
      setActiveTableId(fallback)
      setSearchParams({ table: fallback, tab: activeSubTab }, { replace: true })
    } else {
      setOpenTabs(remaining)
      if (activeTableId === tableName) {
        const nextActive = remaining[remaining.length - 1]
        setActiveTableId(nextActive)
        setSearchParams({ table: nextActive, tab: activeSubTab }, { replace: true })
      }
    }
  }

  // Toggle category in sidebar
  const toggleCategoryCollapse = (catPrefix) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [catPrefix]: !prev[catPrefix],
    }))
  }

  // Filtered sidebar table list
  const filteredTables = useMemo(() => {
    return ERD_TABLES_DATA.filter((table) => {
      const matchCategory = categoryFilter === "ALL" || table.category === categoryFilter
      const matchSearch =
        table.tableName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        table.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        table.description.toLowerCase().includes(searchTerm.toLowerCase())
      return matchCategory && matchSearch
    })
  }, [categoryFilter, searchTerm])

  // Rows for current active table with live instant filter & sorting
  const processedRows = useMemo(() => {
    if (!currentTable || !currentTable.rows) return []
    let result = [...currentTable.rows]

    // Live instant search across all columns
    if (gridSearchQuery.trim()) {
      const q = gridSearchQuery.toLowerCase()
      result = result.filter((row) => {
        return Object.entries(row).some(([_, val]) => {
          if (val === null || val === undefined) return false
          return String(val).toLowerCase().includes(q)
        })
      })
    }

    // Apply sorting
    if (sortConfig.column) {
      result.sort((a, b) => {
        const valA = a[sortConfig.column]
        const valB = b[sortConfig.column]
        if (valA === valB) return 0
        if (valA === null || valA === undefined) return 1
        if (valB === null || valB === undefined) return -1
        if (typeof valA === "number" && typeof valB === "number") {
          return sortConfig.direction === "asc" ? valA - valB : valB - valA
        }
        return sortConfig.direction === "asc"
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA))
      })
    }

    return result
  }, [currentTable, gridSearchQuery, sortConfig])

  // Handle column header sort click
  const handleSortColumn = (colName) => {
    setSortConfig((prev) => {
      if (prev.column === colName) {
        if (prev.direction === "asc") return { column: colName, direction: "desc" }
        return { column: null, direction: "asc" }
      }
      return { column: colName, direction: "asc" }
    })
  }

  // Handle cell click
  const handleCellClick = (rowIndex, colName, value, type) => {
    setSelectedCell({
      rowIndex: rowIndex + 1,
      columnName: colName,
      value: value,
      type: type,
    })
  }

  // Copy cell value on double click
  const handleCopyCell = (key, value) => {
    const textToCopy = typeof value === "object" ? JSON.stringify(value) : String(value ?? "NULL")
    navigator.clipboard.writeText(textToCopy)
    setCopiedCellKey(key)
    setTimeout(() => setCopiedCellKey(null), 1500)
    showToast(`Nilai sel disalin: "${textToCopy.slice(0, 32)}${textToCopy.length > 32 ? "..." : ""}"`)
  }

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background text-foreground font-sans select-none">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-12 right-6 z-50 flex items-center gap-2 rounded-xl border border-emerald-300 bg-white/95 px-4 py-2.5 text-xs font-semibold text-emerald-800 shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP HEADER: Light Minimalist Toolbar */}
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-border bg-card/95 px-4 sm:px-6 backdrop-blur-xl">
        {/* Brand & Connection Pill */}
        <div className="flex min-w-0 items-center gap-3">
          <img src={logoPemkot} alt="Logo Pemkot Yogyakarta" className="h-9 w-auto shrink-0 object-contain" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base font-semibold tracking-tight text-foreground flex items-center gap-1.5">
                <Database className="size-4 text-primary" />
                <span>Viewer Data Sampel Database</span>
              </h1>
              <Badge variant="info-light" size="sm" radius="full" className="hidden sm:inline-flex">
                PostgreSQL 16.2
              </Badge>
              <span className="hidden md:inline text-xs text-muted-foreground font-mono">
                survey360_db:5432@localhost
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
              <span>{ERD_TABLES_DATA.length} Tabel Terdaftar</span>
              <span>·</span>
              <span>Clean Architecture</span>
            </div>
          </div>
        </div>

        {/* View Switcher: Kanvas ERD vs DBeaver Grid (Centered) */}
        <div className="flex items-center rounded-lg bg-muted/80 p-0.5 border border-border text-xs">
          <Link
            to="/erd"
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground hover:bg-background/50 transition-colors"
            title="Kembali ke Kanvas Diagram Mermaid ERD"
          >
            <Workflow className="size-3.5" />
            <span className="hidden sm:inline">Kanvas ERD</span>
          </Link>
          <span className="flex items-center gap-1.5 rounded-md bg-background px-3 py-1.5 font-semibold text-foreground shadow-xs">
            <TableProperties className="size-3.5 text-primary" />
            <span>DBeaver Grid</span>
          </span>
        </div>

        {/* Right Action: Kembali ke Portal */}
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild className="h-8 text-xs border-border bg-background/80 hover:bg-accent shrink-0">
            <Link to="/" aria-label="Kembali ke portal utama">
              <ArrowLeft className="size-3.5 mr-1" />
              <span className="hidden sm:inline">Kembali ke Portal</span>
            </Link>
          </Button>
        </div>
      </header>

      {/* WORKSPACE BODY: Left Navigator + Right Editor */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* =================================================================== */}
        {/* LEFT SIDEBAR: Database Navigator                                  */}
        {/* =================================================================== */}
        <aside className="flex w-72 shrink-0 flex-col border-r border-border bg-muted/20">
          {/* Navigator Header */}
          <div className="flex items-center justify-between border-b border-border/80 bg-muted/40 px-3 py-2.5 text-xs font-semibold text-foreground">
            <div className="flex items-center gap-1.5">
              <Database className="size-3.5 text-primary" />
              <span>Database Navigator</span>
            </div>
            <span className="rounded-md bg-background px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground border border-border">
              {filteredTables.length} / {ERD_TABLES_DATA.length}
            </span>
          </div>

          {/* Table Search */}
          <div className="p-2 border-b border-border/80 bg-card/60">
            <div className="relative">
              <Search className="absolute left-2.5 top-2 size-3.5 text-muted-foreground" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari tabel database..."
                className="w-full rounded-lg border border-border bg-background pl-8 pr-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2 top-2 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-1 p-2 border-b border-border/80 bg-muted/30 text-[11px]">
            {SCHEMA_CATEGORIES.map((cat) => {
              const isSelected = categoryFilter === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`rounded-md px-2 py-0.5 transition-all font-mono text-[10px] border ${
                    isSelected
                      ? "bg-primary text-primary-foreground font-bold border-primary shadow-2xs"
                      : "bg-background text-muted-foreground border-border/70 hover:bg-accent hover:text-foreground"
                  }`}
                >
                  {cat.id === "ALL" ? `ALL (${ERD_TABLES_DATA.length})` : `${cat.id} (${cat.count})`}
                </button>
              )
            })}
          </div>

          {/* Database Tree */}
          <div className="flex-1 overflow-y-auto p-1.5 text-xs divide-y divide-border/40">
            {/* Root schema hierarchy */}
            <div className="px-2 py-1.5 text-[11px] font-mono text-muted-foreground flex items-center gap-1.5">
              <span>📁</span>
              <span className="font-semibold text-foreground">survey360_db</span>
              <span>&gt; public &gt; Tables</span>
            </div>

            {/* Render categories with collapsible groups */}
            {SCHEMA_CATEGORIES.filter((c) => c.id !== "ALL").map((cat) => {
              const tablesInCat = filteredTables.filter((t) => t.category === cat.id)
              if (tablesInCat.length === 0) return null
              const isCollapsed = collapsedCategories[cat.id]

              return (
                <div key={cat.id} className="py-1">
                  <button
                    type="button"
                    onClick={() => toggleCategoryCollapse(cat.id)}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1 text-left text-xs font-semibold text-foreground hover:bg-muted/70 transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      {isCollapsed ? (
                        <ChevronRight className="size-3 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="size-3 text-muted-foreground" />
                      )}
                      <span className="size-2 rounded-full" style={{ backgroundColor: cat.dotColor }} />
                      <span className="font-mono text-[11px]">{cat.label}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground font-mono">({tablesInCat.length})</span>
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
                            className={`flex w-full items-center justify-between rounded-md px-2 py-1 text-left text-xs font-mono transition-colors ${
                              isSelected
                                ? "bg-primary/10 text-primary font-semibold border border-primary/20 shadow-2xs"
                                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                            }`}
                            title={`${table.displayName}: ${table.description}`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <Table className="size-3 shrink-0 text-muted-foreground" />
                              <span className="truncate">{table.tableName}</span>
                            </div>
                            <span className="rounded bg-muted px-1 text-[9px] text-muted-foreground tabular-nums">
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
        </aside>

        {/* =================================================================== */}
        {/* RIGHT MAIN PANE: Tabbed Editor & DBeaver Grid                       */}
        {/* =================================================================== */}
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-background">
          {/* TOP TAB BAR: Multi-tab opened tables (DBeaver style) */}
          <div className="flex h-9 shrink-0 items-center overflow-x-auto border-b border-border bg-muted/40 px-2 gap-1 text-xs">
            {openTabs.map((tabName) => {
              const isActive = activeTableId === tabName
              return (
                <div
                  key={tabName}
                  onClick={() => setActiveTableId(tabName)}
                  className={`group flex items-center gap-1.5 rounded-t-md px-3 py-1.5 font-mono text-xs cursor-pointer border-t-2 transition-all ${
                    isActive
                      ? "bg-card border-primary text-foreground font-semibold shadow-2xs"
                      : "bg-transparent border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  }`}
                >
                  <Table className="size-3 text-muted-foreground" />
                  <span>{tabName}</span>
                  <button
                    type="button"
                    onClick={(e) => handleCloseTab(e, tabName)}
                    className="ml-1 rounded p-0.5 opacity-60 hover:opacity-100 hover:bg-muted text-muted-foreground hover:text-destructive"
                    title="Tutup tab"
                  >
                    <X className="size-2.5" />
                  </button>
                </div>
              )
            })}
          </div>

          {/* TABLE HEADER & SUB-TABS (Only Data & Kolom/Kamus) */}
          <div className="flex flex-wrap items-center justify-between border-b border-border bg-card px-4 py-2.5 gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-foreground">{currentTable.tableName}</span>
                <span className="rounded bg-muted px-2 py-0.5 text-[11px] font-mono text-muted-foreground border border-border/80">
                  {currentTable.columns.length} kolom
                </span>
                <span className="rounded bg-muted px-2 py-0.5 text-[11px] font-mono text-muted-foreground border border-border/80">
                  {currentTable.rows.length} sampel baris
                </span>
              </div>
              <p className="truncate text-xs text-muted-foreground mt-0.5">{currentTable.description}</p>
            </div>

            {/* Sub-Tabs Switcher: 3 options (Data, Kolom/Kamus, DDL SQL) */}
            <div className="flex items-center rounded-lg bg-muted/80 p-0.5 text-xs border border-border">
              <button
                type="button"
                onClick={() => handleSelectSubTab("data")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-all ${
                  activeSubTab === "data"
                    ? "bg-background text-foreground font-semibold shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Table className="size-3.5 text-primary" />
                <span>Data ({processedRows.length})</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectSubTab("columns")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-all ${
                  activeSubTab === "columns"
                    ? "bg-background text-foreground font-semibold shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Columns3 className="size-3.5 text-primary" />
                <span>Kolom &amp; Kamus ({currentTable.columns.length})</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectSubTab("ddl")}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-all ${
                  activeSubTab === "ddl"
                    ? "bg-background text-foreground font-semibold shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Code2 className="size-3.5 text-primary" />
                <span>DDL SQL</span>
                {currentTable.procedureDdl && (
                  <span className="ml-0.5 rounded bg-indigo-100 px-1 py-0.2 text-[9px] font-bold text-indigo-700 border border-indigo-200">
                    +SP
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* ================================================================= */}
          {/* SUB-TAB 1: SPREADSHEET DATA GRID (LIGHT MINIMALIST)                */}
          {/* ================================================================= */}
          {activeSubTab === "data" && (
            <div className="flex flex-1 flex-col overflow-hidden">
              {/* Minimalist Instant Search Input (No extra action buttons) */}
              <div className="flex items-center justify-between border-b border-border bg-card/60 px-4 py-2 text-xs">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-2.5 top-2 size-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    value={gridSearchQuery}
                    onChange={(e) => setGridSearchQuery(e.target.value)}
                    placeholder={`Cari instan di ${currentTable.tableName}...`}
                    className="w-full rounded-lg border border-border bg-background pl-8 pr-7 py-1 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors"
                  />
                  {gridSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setGridSearchQuery("")}
                      className="absolute right-2 top-2 text-muted-foreground hover:text-foreground"
                      title="Reset filter"
                    >
                      <X className="size-3" />
                    </button>
                  )}
                </div>

                <div className="text-xs text-muted-foreground font-mono">
                  Menampilkan <span className="font-semibold text-foreground">{processedRows.length}</span> dari {currentTable.rows.length} baris
                </div>
              </div>

              {/* SPREADSHEET TABLE GRID CONTAINER */}
              <div className="flex-1 overflow-auto bg-background">
                <table className="w-full border-collapse text-left font-mono text-xs">
                  {/* Grid Column Headers */}
                  <thead className="sticky top-0 z-10 bg-slate-50 border-b border-border shadow-2xs">
                    <tr>
                      {/* Row Index Column Header */}
                      <th className="sticky left-0 z-20 w-12 border-r border-b border-border bg-slate-100/90 px-2 py-2 text-center text-[10px] font-bold text-muted-foreground">
                        #
                      </th>
                      {currentTable.columns.map((col) => {
                        const isSorted = sortConfig.column === col.name
                        return (
                          <th
                            key={col.name}
                            onClick={() => handleSortColumn(col.name)}
                            className="border-r border-b border-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-slate-100 cursor-pointer transition-colors"
                            title={`Urutkan kolom: ${col.name} (${col.type})`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <TypeBadge
                                  type={col.type}
                                  typeCategory={col.typeCategory}
                                  isPk={col.isPk}
                                  isFk={col.isFk}
                                />
                                <span className={col.isPk ? "font-bold text-amber-800" : "font-semibold text-slate-800"}>
                                  {col.name}
                                </span>
                              </div>
                              <span className="text-muted-foreground">
                                {isSorted ? (
                                  <span className="text-primary font-bold">
                                    {sortConfig.direction === "asc" ? "▲" : "▼"}
                                  </span>
                                ) : (
                                  <ArrowUpDown className="size-3 opacity-30 hover:opacity-100" />
                                )}
                              </span>
                            </div>
                          </th>
                        )
                      })}
                    </tr>
                  </thead>

                  {/* Grid Data Rows */}
                  <tbody className="divide-y divide-border/60">
                    {processedRows.length === 0 ? (
                      <tr>
                        <td colSpan={currentTable.columns.length + 1} className="py-12 text-center text-muted-foreground">
                          Tidak ada baris data yang cocok dengan pencarian "{gridSearchQuery}".
                        </td>
                      </tr>
                    ) : (
                      processedRows.map((row, rowIndex) => {
                        return (
                          <tr
                            key={rowIndex}
                            className="hover:bg-slate-50/80 transition-colors group"
                          >
                            {/* Row Index Number Cell */}
                            <td className="sticky left-0 z-10 border-r border-border bg-slate-50/95 px-2 py-1.5 text-center text-[11px] text-muted-foreground font-mono select-none group-hover:text-foreground">
                              {rowIndex + 1}
                            </td>

                            {/* Data Cells */}
                            {currentTable.columns.map((col) => {
                              const value = row[col.name]
                              const isSelected =
                                selectedCell?.rowIndex === rowIndex + 1 &&
                                selectedCell?.columnName === col.name
                              const cellKey = `${rowIndex}-${col.name}`
                              const isCopied = copiedCellKey === cellKey

                              return (
                                <td
                                  key={col.name}
                                  onClick={() => handleCellClick(rowIndex, col.name, value, col.type)}
                                  onDoubleClick={() => handleCopyCell(cellKey, value)}
                                  className={`relative border-r border-border/70 px-3 py-1.5 text-xs text-slate-800 font-mono whitespace-nowrap cursor-cell transition-all ${
                                    isSelected
                                      ? "ring-2 ring-primary ring-inset bg-primary/5 text-foreground font-semibold"
                                      : ""
                                  }`}
                                  title="Klik untuk memilih sel, Double-click untuk menyalin"
                                >
                                  {/* Render NULL */}
                                  {value === null || value === undefined ? (
                                    <span className="italic text-slate-400 text-[11px] font-sans">[NULL]</span>
                                  ) : col.typeCategory === "boolean" ? (
                                    /* Render Boolean */
                                    <span
                                      className={`inline-block rounded px-1.5 py-0.2 text-[10px] font-bold border ${
                                        value
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                          : "bg-rose-50 text-rose-700 border-rose-200"
                                      }`}
                                    >
                                      {value ? "true" : "false"}
                                    </span>
                                  ) : col.typeCategory === "json" ? (
                                    /* Render JSON preview */
                                    <span className="text-cyan-700 text-[11px]" title={JSON.stringify(value)}>
                                      {typeof value === "object"
                                        ? JSON.stringify(value).slice(0, 36) + "..."
                                        : String(value)}
                                    </span>
                                  ) : col.typeCategory === "uuid" ? (
                                    /* Render UUID */
                                    <span className="text-purple-700 text-[11px]">
                                      {String(value)}
                                    </span>
                                  ) : (
                                    /* Render standard text/number/date */
                                    <span className={col.isPk ? "font-bold text-amber-900" : ""}>
                                      {String(value)}
                                    </span>
                                  )}

                                  {/* Copy indicator */}
                                  {isCopied && (
                                    <span className="absolute right-1 top-1 rounded bg-emerald-600 px-1 text-[9px] text-white shadow-xs">
                                      Copied
                                    </span>
                                  )}
                                </td>
                              )
                            })}
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* BOTTOM STATUS BAR: Light Minimalist Status Bar */}
              <div className="flex flex-wrap items-center justify-between border-t border-border bg-card px-4 py-2 text-[11px] font-mono text-muted-foreground gap-2">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  <span className="truncate max-w-sm sm:max-w-md">
                    SELECT * FROM public.{currentTable.tableName}
                    {gridSearchQuery ? ` WHERE [${gridSearchQuery}]` : ""}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span>{processedRows.length} baris dimuat</span>
                  {selectedCell ? (
                    <span className="rounded bg-muted px-2 py-0.5 text-foreground border border-border">
                      Sel [R{selectedCell.rowIndex}:C '{selectedCell.columnName}'] · Tipe: {selectedCell.type}
                    </span>
                  ) : (
                    <span className="text-slate-400">Double-click sel untuk salin nilai</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* SUB-TAB 2: COLUMNS & DATA DICTIONARY (LIGHT MINIMALIST)           */}
          {/* ================================================================= */}
          {activeSubTab === "columns" && (
            <div className="flex-1 overflow-auto p-4 bg-muted/10">
              <div className="rounded-xl border border-border bg-card shadow-xs overflow-hidden">
                <div className="border-b border-border bg-muted/30 px-4 py-3 text-xs font-semibold text-foreground flex items-center justify-between">
                  <span>Kamus Metadata Kolom: {currentTable.tableName}</span>
                  <span className="font-mono text-muted-foreground text-[11px]">{currentTable.columns.length} Total Kolom</span>
                </div>

                <table className="w-full text-left text-xs font-mono">
                  <thead className="border-b border-border bg-muted/20 text-muted-foreground text-[11px]">
                    <tr>
                      <th className="px-3 py-2.5">#</th>
                      <th className="px-3 py-2.5">Nama Kolom</th>
                      <th className="px-3 py-2.5">Tipe Data</th>
                      <th className="px-3 py-2.5">Kategori</th>
                      <th className="px-3 py-2.5">Not Null</th>
                      <th className="px-3 py-2.5">Kunci (Key)</th>
                      <th className="px-3 py-2.5">Referensi FK</th>
                      <th className="px-3 py-2.5">Nilai Default</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-slate-800">
                    {currentTable.columns.map((col, index) => (
                      <tr key={col.name} className="hover:bg-muted/40 transition-colors">
                        <td className="px-3 py-2 text-muted-foreground">{index + 1}</td>
                        <td className="px-3 py-2 font-bold text-foreground">{col.name}</td>
                        <td className="px-3 py-2 text-sky-700 font-semibold">{col.type}</td>
                        <td className="px-3 py-2">
                          <TypeBadge type={col.type} typeCategory={col.typeCategory} isPk={col.isPk} isFk={col.isFk} />
                        </td>
                        <td className="px-3 py-2">
                          {!col.nullable ? (
                            <span className="text-emerald-700 font-bold">YES (Wajib)</span>
                          ) : (
                            <span className="text-muted-foreground">NO (Opsional)</span>
                          )}
                        </td>
                        <td className="px-3 py-2">
                          {col.isPk ? (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-300">
                              PRIMARY KEY
                            </span>
                          ) : col.isFk ? (
                            <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-800 border border-indigo-300">
                              FOREIGN KEY
                            </span>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-indigo-700">{col.references || "-"}</td>
                        <td className="px-3 py-2 text-muted-foreground">{col.defaultValue || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* SUB-TAB 3: DDL SQL & STORED PROCEDURE (LIGHT/DARK MINIMALIST)    */}
          {/* ================================================================= */}
          {activeSubTab === "ddl" && (
            <div className="flex flex-1 flex-col overflow-hidden bg-slate-950 text-slate-100">
              {/* Header Action Bar */}
              <div className="flex flex-wrap items-center justify-between border-b border-slate-800 bg-slate-900/95 px-4 py-2.5 gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  {currentTable.procedureDdl ? (
                    <div className="inline-flex rounded-lg bg-slate-800 p-0.5 text-xs border border-slate-700">
                      <button
                        type="button"
                        onClick={() => setActiveDdlTab("table")}
                        className={`flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-all ${
                          activeDdlTab === "table"
                            ? "bg-slate-700 text-white font-semibold shadow-2xs"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Table className="size-3.5 text-sky-400" />
                        <span>DDL Tabel ({currentTable.tableName})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveDdlTab("procedure")}
                        className={`flex items-center gap-1.5 rounded-md px-3 py-1 font-medium transition-all ${
                          activeDdlTab === "procedure"
                            ? "bg-indigo-600 text-white font-semibold shadow-2xs"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Workflow className="size-3.5 text-indigo-200" />
                        <span>Stored Procedure (sp_populate_roster_periode)</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-300">
                        public.{currentTable.tableName}
                      </span>
                    </div>
                  )}

                  <span className="rounded bg-slate-800/80 px-2 py-0.5 text-[10px] font-mono text-slate-400 border border-slate-700">
                    PostgreSQL 16 Dialect
                  </span>
                </div>

                {/* Copy & Download Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyDdl}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
                    title="Salin SQL ke Clipboard"
                  >
                    {copiedDdl ? (
                      <>
                        <Check className="size-3.5 text-emerald-400" />
                        <span className="text-emerald-300 font-semibold">Tersalin!</span>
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
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition-colors"
                    title="Unduh file .sql"
                  >
                    <Download className="size-3.5 text-slate-400" />
                    <span>Unduh .sql</span>
                  </button>
                </div>
              </div>

              {/* Code Editor Container */}
              <div className="flex-1 overflow-auto p-4 font-mono text-xs selection:bg-sky-900 selection:text-white">
                <div className="rounded-xl border border-slate-800 bg-slate-900 shadow-xl overflow-hidden">
                  {/* Window Bar */}
                  <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-4 py-2 text-[11px] text-slate-400">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5 mr-2">
                        <span className="size-2.5 rounded-full bg-rose-500/80 inline-block" />
                        <span className="size-2.5 rounded-full bg-amber-500/80 inline-block" />
                        <span className="size-2.5 rounded-full bg-emerald-500/80 inline-block" />
                      </div>
                      <FileCode className="size-3.5 text-sky-400" />
                      <span className="font-semibold text-slate-200">
                        {activeDdlTab === "procedure"
                          ? `sp_populate_roster_${currentTable.tableName}.sql`
                          : `${currentTable.tableName}.sql`}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-slate-400 font-mono">
                      <span>{ddlLines.length} baris</span>
                      <span>UTF-8</span>
                      <span>PostgreSQL PL/pgSQL</span>
                    </div>
                  </div>

                  {/* Code Body */}
                  <div className="p-3 overflow-x-auto">
                    <table className="w-full border-collapse">
                      <tbody>
                        {ddlLines.map((line, idx) => (
                          <tr key={idx} className="hover:bg-slate-800/60 transition-colors">
                            <td className="w-12 select-none pr-4 text-right font-mono text-[11px] text-slate-600 align-top border-r border-slate-800/80">
                              {idx + 1}
                            </td>
                            <td className="whitespace-pre pl-4 font-mono text-xs text-slate-200 align-top">
                              {highlightSqlLine(line)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Footer notes */}
                <div className="mt-3 flex flex-wrap items-center justify-between text-[11px] text-slate-400 px-1 gap-2">
                  <span>
                    💡 DDL ini siap dieksekusi langsung pada PostgreSQL 16 (psql, DBeaver, pgAdmin, atau migration runner).
                  </span>
                  {activeDdlTab === "procedure" && (
                    <span className="text-indigo-300 font-medium">
                      Stored procedure mengklasifikasikan kolom <code className="text-amber-300">sumber</code> (Eselon/JF/Koordinator) secara otomatis.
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
