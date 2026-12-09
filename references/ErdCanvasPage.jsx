import { useCallback, useEffect, useId, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import mermaid from "mermaid"
import {
  ArrowLeft,
  FileCode2,
  Filter,
  Minus,
  Plus,
  RefreshCcw,
  TableProperties,
  Workflow,
} from "lucide-react"
import erdDocument from "../../../ERD.md?raw"
import { Badge } from "@/components/reui/badge"
import { Button } from "@/components/ui/button"
import { ERD_TABLES_DATA } from "@/data/erdSampleData"
import logoPemkot from "@/assets/logo-pemkot-jogja.png"

const MERMAID_SOURCE = erdDocument.match(/```mermaid\s*([\s\S]*?)\s*```/)?.[1]?.trim() ?? ""

// ERD.md remains the schema source of truth. These swimlanes only control the
// prototype rendering order and mirror the process sequence in Blueprint.md.
const PROTOTYPE_SWIMLANES = [
  {
    id: "stage_system_rbac",
    title: "01. PONDASI MASTER & RBAC",
    entities: [
      "ref_role",
      "ms_pengguna",
      "ms_profil_pegawai",
      "ms_ambang_batas_evaluasi",
      "sys_menu",
      "sys_izin_role",
      "sys_role_pengguna",
    ],
  },
  {
    id: "stage_period",
    title: "02. INISIASI PERIODE & SINKRONISASI SIMPEG",
    entities: [
      "ref_status_periode",
      "trx_periode_survei",
      "trx_target_eselon_periode",
      "trx_dokumen_sk_periode",
      "trx_berkas_unggahan",
      "trx_pegawai_periode_survei",
      "log_sinkronisasi_simpeg",
    ],
  },
  {
    id: "stage_team",
    title: "03. PEMBENTUKAN TIM SURVEI",
    entities: [
      "trx_anggota_tim_survei",
    ],
  },
  {
    id: "stage_instrument",
    title: "04. INSTRUMEN SOAL & SKALA LIKERT",
    entities: [
      "ref_kategori_hubungan",
      "ref_nilai_dasar_berakhlak",
      "cfg_dimensi",
      "trx_dimensi_periode",
      "trx_pertanyaan",
      "trx_opsi_jawaban_pertanyaan",
      "trx_target_hubungan_pertanyaan",
    ],
  },
  {
    id: "stage_mapping",
    title: "05. MATRIKS, SELEKSI SASARAN & ROSTER",
    entities: [
      "cfg_aturan_matriks_jabatan",
      "trx_sasaran_evaluasi_survei",
      "trx_penugasan_survei",
    ],
  },
  {
    id: "stage_response_reporting",
    title: "06. RESPONS, AGREGASI NILAI & AUDIT",
    entities: [
      "trx_respon_survei",
      "trx_detail_respon_survei",
      "trx_nilai_resmi_survei",
      "trx_skor_dimensi_survei",
      "log_aktivitas_audit",
    ],
  },
]

const PROTOTYPE_ENTITY_ORDER = PROTOTYPE_SWIMLANES.flatMap((lane) => lane.entities)

const PROTOTYPE_SWIMLANE_STYLES = [
  { border: "#818cf8", background: "rgba(224, 231, 255, 0.88)", text: "#3730a3" },
  { border: "#38bdf8", background: "rgba(224, 242, 254, 0.88)", text: "#075985" },
  { border: "#4ade80", background: "rgba(220, 252, 231, 0.88)", text: "#166534" },
  { border: "#c084fc", background: "rgba(243, 232, 255, 0.88)", text: "#6b21a8" },
  { border: "#f59e0b", background: "rgba(254, 243, 199, 0.88)", text: "#92400e" },
  { border: "#f87171", background: "rgba(254, 226, 226, 0.88)", text: "#991b1b" },
]

const orderEntitiesForPrototype = (source) => {
  const entityPattern = /^\s{4}([a-z][\w]*)\s*\{[\s\S]*?^\s{4}\}/gm
  const matches = [...source.matchAll(entityPattern)]
  if (!matches.length) return source

  const entityBlocks = new Map(matches.map((match) => [match[1], match[0].trim()]))
  const hasCompleteOrder = PROTOTYPE_ENTITY_ORDER.every((name) => entityBlocks.has(name))
  if (!hasCompleteOrder || entityBlocks.size !== PROTOTYPE_ENTITY_ORDER.length) return source

  const header = source.slice(0, matches[0].index).trimEnd()
  const tailStart = matches[matches.length - 1].index + matches[matches.length - 1][0].length
  const relationships = source.slice(tailStart).trimStart()
  const swimlanes = PROTOTYPE_SWIMLANES.map((lane) => [
    `subgraph ${lane.id}["${lane.title}"]`,
    "    direction TB",
    ...lane.entities.map((name) => entityBlocks.get(name)),
    "end",
  ].join("\n")).join("\n\n")

  return [header, "direction LR", swimlanes, relationships].filter(Boolean).join("\n\n")
}

const PROTOTYPE_MERMAID_SOURCE = orderEntitiesForPrototype(MERMAID_SOURCE)
const MIN_ZOOM = 0.10
const MAX_ZOOM = 3.0
const PAN_PADDING = 32
export const SVG_VIEWBOX_PADDING = 320

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)
const countEntities = (source) => (source.match(/^\s{4}[a-z][\w]*\s*\{$/gm) ?? []).length

const PREFIX_CATEGORIES = [
  { id: "ALL", prefix: "", label: "Semua Tabel", count: 29, colorClass: "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700" },
  { id: "ref_", prefix: "ref_", label: "Reference", count: 4, colorClass: "bg-slate-100 text-slate-700 border-slate-400 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600", dotColor: "#94a3b8" },
  { id: "ms_", prefix: "ms_", label: "Master Data", count: 2, colorClass: "bg-sky-50 text-sky-700 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800", dotColor: "#38bdf8" },
  { id: "sys_", prefix: "sys_", label: "System & RBAC", count: 3, colorClass: "bg-indigo-50 text-indigo-700 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800", dotColor: "#818cf8" },
  { id: "cfg_", prefix: "cfg_", label: "Configuration", count: 2, colorClass: "bg-purple-50 text-purple-700 border-purple-300 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800", dotColor: "#c084fc" },
  { id: "trx_", prefix: "trx_", label: "Transactions", count: 16, colorClass: "bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800", dotColor: "#4ade80" },
  { id: "log_", prefix: "log_", label: "Audit Logs", count: 2, colorClass: "bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800", dotColor: "#fcd34d" },
]

const ALL_TABLE_NAMES = ERD_TABLES_DATA.map((t) => t.tableName).sort((a, b) => b.length - a.length)

const resolveTableName = (element) => {
  if (!element) return null

  // 1. Check data-table-name attribute if set
  const withDataAttr = element.closest?.("[data-table-name]")
  if (withDataAttr) {
    const val = withDataAttr.getAttribute("data-table-name")
    if (val && ALL_TABLE_NAMES.includes(val)) return val
  }

  // 2. Check closest element matching [id*="entity-"]
  const entityEl = element.closest?.('[id*="entity-"]')
  if (entityEl) {
    const dataName = entityEl.getAttribute("data-table-name")
    if (dataName && ALL_TABLE_NAMES.includes(dataName)) return dataName

    const id = entityEl.id || ""
    const matchedById = ALL_TABLE_NAMES.find((name) =>
      id.includes(`entity-${name}-`) ||
      id.endsWith(`entity-${name}`) ||
      id.includes(`-${name}-`) ||
      id.endsWith(`-${name}`)
    )
    if (matchedById) return matchedById

    const textEls = entityEl.querySelectorAll(".label.name, .nodeLabel p, text, p")
    for (const tEl of textEls) {
      const txt = tEl.textContent?.trim()
      if (txt && ALL_TABLE_NAMES.includes(txt)) return txt
    }
  }

  // 3. Check closest .node element
  const nodeEl = element.closest?.(".node")
  if (nodeEl) {
    const id = nodeEl.id || ""
    const matchedById = ALL_TABLE_NAMES.find((name) => id.includes(name))
    if (matchedById) return matchedById

    const textEls = nodeEl.querySelectorAll(".label.name, .nodeLabel p, text, p")
    for (const tEl of textEls) {
      const txt = tEl.textContent?.trim()
      if (txt && ALL_TABLE_NAMES.includes(txt)) return txt
    }
  }

  // 4. Traverse up to 8 parent levels for table name match
  let curr = element
  let depth = 0
  while (curr && depth < 8) {
    if (curr.id) {
      const found = ALL_TABLE_NAMES.find((name) => curr.id.includes(name))
      if (found) return found
    }
    const txt = curr.textContent?.trim()
    if (txt && ALL_TABLE_NAMES.includes(txt)) return txt
    curr = curr.parentElement
    depth++
  }

  return null
}

export function ErdCanvasPage() {
  const navigate = useNavigate()
  const canvasRef = useRef(null)
  const diagramSizeRef = useRef({ width: 0, height: 0 })
  const dragRef = useRef({ active: false, pointerX: 0, pointerY: 0, panX: 0, panY: 0 })
  const isDraggingRef = useRef(false)
  const clickTargetRef = useRef(null)
  const lastNavigatedRef = useRef(0)
  const diagramId = `erd-diagram-${useId().replace(/:/g, "")}`
  const [svgMarkup, setSvgMarkup] = useState("")
  const [renderError, setRenderError] = useState("")
  const [transform, setTransform] = useState({ scale: 0.65, x: 0, y: 0 })
  const transformRef = useRef(transform)
  useEffect(() => {
    transformRef.current = transform
  }, [transform])

  const navigateToTable = useCallback((tableName) => {
    if (!tableName) return
    const now = Date.now()
    if (now - lastNavigatedRef.current < 400) return
    lastNavigatedRef.current = now
    navigate(`/erd/data?table=${tableName}&tab=data`, {
      state: { fromCanvas: true },
    })
  }, [navigate])

  const [activeCategory, setActiveCategory] = useState("ALL")
  const [activeSwimlane, setActiveSwimlane] = useState(null)
  const [isSmooth, setIsSmooth] = useState(false)

  const fitDiagram = useCallback(() => {
    setActiveSwimlane(null)
    const canvas = canvasRef.current
    if (!canvas) return

    const { width, height } = diagramSizeRef.current
    if (!width || !height) {
      setTransform({ scale: 0.65, x: 0, y: 0 })
      return
    }

    const canvasRect = canvas.getBoundingClientRect()
    const availableWidth = Math.max(canvasRect.width - 96, 320)
    const availableHeight = Math.max(canvasRect.height - 96, 240)
    const fittedScale = clamp(Math.min(availableWidth / width, availableHeight / height), MIN_ZOOM, 1)
    setIsSmooth(true)
    setTransform({ scale: fittedScale, x: 0, y: 0 })
    setTimeout(() => setIsSmooth(false), 550)
  }, [])

  const constrainTransform = useCallback((nextTransform) => {
    const canvas = canvasRef.current
    const { width, height } = diagramSizeRef.current
    if (!canvas || !width || !height) return nextTransform

    const canvasRect = canvas.getBoundingClientRect()
    const scaledWidth = width * nextTransform.scale
    const scaledHeight = height * nextTransform.scale
    // Berikan ruang pan yang cukup agar swimlane di ujung diagram dapat terpusat persis di tengah canvas
    const horizontalRange = Math.max((scaledWidth + canvasRect.width) / 2 + PAN_PADDING * 2, scaledWidth)
    const verticalRange = Math.max((scaledHeight + canvasRect.height) / 2 + PAN_PADDING * 2, scaledHeight)

    return {
      ...nextTransform,
      x: clamp(nextTransform.x, -horizontalRange, horizontalRange),
      y: clamp(nextTransform.y, -verticalRange, verticalRange),
    }
  }, [])

  const focusSwimlane = useCallback((laneId) => {
    setActiveSwimlane(laneId)
    const canvas = canvasRef.current
    if (!canvas) return

    // Temukan elemen cluster swimlane di dalam SVG
    const targetCluster =
      canvas.querySelector(`[id*="${laneId}"]`) ||
      canvas.querySelector(`[id*="${laneId.replace("stage_", "")}"]`)

    if (!targetCluster) return

    const rectEl = targetCluster.querySelector("rect") || targetCluster
    const canvasRect = canvas.getBoundingClientRect()
    const targetRect = rectEl.getBoundingClientRect()

    const currentScale = transformRef.current.scale || 0.65
    const originalWidth = targetRect.width / currentScale
    const originalHeight = targetRect.height / currentScale

    // Skala optimal agar swimlane pas dan nyaman di layar (dengan padding 160px)
    const availableWidth = Math.max(canvasRect.width - 160, 320)
    const availableHeight = Math.max(canvasRect.height - 160, 240)
    const targetScale = clamp(
      Math.min(availableWidth / originalWidth, availableHeight / originalHeight),
      0.35,
      1.15
    )

    // Pusat canvas di layar
    const canvasCenterX = canvasRect.left + canvasRect.width / 2
    const canvasCenterY = canvasRect.top + canvasRect.height / 2

    // Pusat target di layar saat ini
    const targetCenterX = targetRect.left + targetRect.width / 2
    const targetCenterY = targetRect.top + targetRect.height / 2

    // Posisi relatif pusat target terhadap pusat diagram (tanpa scale)
    const relX = targetCenterX - canvasCenterX
    const relY = targetCenterY - canvasCenterY
    const targetOffsetFromDiagramCenter_X = (relX - transformRef.current.x) / currentScale
    const targetOffsetFromDiagramCenter_Y = (relY - transformRef.current.y) / currentScale

    // Hitung pan offset (x, y) baru agar target persis berada di tengah canvas pada targetScale
    const newX = -(targetOffsetFromDiagramCenter_X * targetScale)
    const newY = -(targetOffsetFromDiagramCenter_Y * targetScale)

    setIsSmooth(true)
    setTransform(constrainTransform({
      scale: targetScale,
      x: Math.round(newX),
      y: Math.round(newY),
    }))
    setTimeout(() => setIsSmooth(false), 550)
  }, [constrainTransform])

  useEffect(() => {
    let cancelled = false

    const renderDiagram = async () => {
      if (!MERMAID_SOURCE) {
        setRenderError("Blok Mermaid tidak ditemukan di ERD.md.")
        return
      }

      try {
        const styles = getComputedStyle(document.documentElement)
        const token = (name) => styles.getPropertyValue(name).trim()

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: "base",
          layout: "elk",
          er: {
            nodeSpacing: 48,
            rankSpacing: 80,
          },
          themeVariables: {
            fontFamily: "Inter, -apple-system, sans-serif",
            fontSize: "12px",
          },
          themeCSS: `
            .entityBox,
            .node rect,
            .node polygon { fill: ${token("--card")}; stroke: ${token("--border")}; }
            .relationshipLine { stroke: ${token("--muted-foreground")}; stroke-width: 1.2px; }
            .relationshipLabelBox,
            .edgeLabel .label rect { fill: ${token("--card")}; background: ${token("--card")}; }
            .entityLabel,
            .relationshipLabel,
            .edgeLabel .label,
            .edgeLabel .label text,
            .label,
            .nodeLabel { fill: ${token("--card-foreground")}; color: ${token("--card-foreground")}; font-weight: 500; }
            .divider path { stroke: ${token("--border")}; }
            .marker { fill: none; stroke: ${token("--muted-foreground")}; }

            /* Horizontal process swimlanes: visual-only grouping for the prototype. */
            [id*="stage_system_rbac"] > rect { fill: rgba(224, 231, 255, 0.32) !important; stroke: #818cf8 !important; stroke-width: 1.5px !important; stroke-dasharray: 8 5 !important; }
            [id*="stage_period"] > rect { fill: rgba(224, 242, 254, 0.32) !important; stroke: #38bdf8 !important; stroke-width: 1.5px !important; stroke-dasharray: 8 5 !important; }
            [id*="stage_team"] > rect { fill: rgba(220, 252, 231, 0.32) !important; stroke: #4ade80 !important; stroke-width: 1.5px !important; stroke-dasharray: 8 5 !important; }
            [id*="stage_instrument"] > rect { fill: rgba(243, 232, 255, 0.32) !important; stroke: #c084fc !important; stroke-width: 1.5px !important; stroke-dasharray: 8 5 !important; }
            [id*="stage_mapping"] > rect { fill: rgba(254, 243, 199, 0.32) !important; stroke: #f59e0b !important; stroke-width: 1.5px !important; stroke-dasharray: 8 5 !important; }
            [id*="stage_response_reporting"] > rect { fill: rgba(254, 226, 226, 0.32) !important; stroke: #f87171 !important; stroke-width: 1.5px !important; stroke-dasharray: 8 5 !important; }
            .cluster-label .nodeLabel p, .cluster-label text { font-weight: 800 !important; font-size: 13px !important; letter-spacing: 0.03em; }

            /* Anti-clipping / Anti-truncation */
            foreignObject { overflow: visible !important; }
            .nodeLabel p { white-space: nowrap !important; font-size: 11px !important; line-height: 1.2 !important; }

            /* ============================================================ */
            /* PEWARNAAN PASTEL PER KATEGORI 6 PREFIKS TABEL                */
            /* ============================================================ */

            /* 1. ref_* (Reference / Lookup): Pastel Slate / Blue-Gray */
            [id*="entity-ref_"] .outer-path path:first-child { fill: #f1f5f9 !important; }
            [id*="entity-ref_"] .outer-path path:last-child { stroke: #94a3b8 !important; stroke-width: 2.2px !important; }
            [id*="entity-ref_"] .row-rect-odd path { fill: #ffffff !important; }
            [id*="entity-ref_"] .row-rect-even path { fill: #f8fafc !important; }
            [id*="entity-ref_"] .label.name .nodeLabel p { color: #334155 !important; font-weight: 700 !important; }

            /* 2. ms_* (Master Data): Pastel Sky Blue */
            [id*="entity-ms_"] .outer-path path:first-child { fill: #e0f2fe !important; }
            [id*="entity-ms_"] .outer-path path:last-child { stroke: #38bdf8 !important; stroke-width: 2.2px !important; }
            [id*="entity-ms_"] .row-rect-odd path { fill: #ffffff !important; }
            [id*="entity-ms_"] .row-rect-even path { fill: #f0f9ff !important; }
            [id*="entity-ms_"] .label.name .nodeLabel p { color: #0369a1 !important; font-weight: 700 !important; }

            /* 3. sys_* (System Core & RBAC): Pastel Soft Indigo */
            [id*="entity-sys_"] .outer-path path:first-child { fill: #e0e7ff !important; }
            [id*="entity-sys_"] .outer-path path:last-child { stroke: #818cf8 !important; stroke-width: 2.2px !important; }
            [id*="entity-sys_"] .row-rect-odd path { fill: #ffffff !important; }
            [id*="entity-sys_"] .row-rect-even path { fill: #eef2ff !important; }
            [id*="entity-sys_"] .label.name .nodeLabel p { color: #4338ca !important; font-weight: 700 !important; }

            /* 4. cfg_* (Business Configuration): Pastel Soft Violet */
            [id*="entity-cfg_"] .outer-path path:first-child { fill: #f3e8ff !important; }
            [id*="entity-cfg_"] .outer-path path:last-child { stroke: #c084fc !important; stroke-width: 2.2px !important; }
            [id*="entity-cfg_"] .row-rect-odd path { fill: #ffffff !important; }
            [id*="entity-cfg_"] .row-rect-even path { fill: #faf5ff !important; }
            [id*="entity-cfg_"] .label.name .nodeLabel p { color: #7e22ce !important; font-weight: 700 !important; }

            /* 5. trx_* (Transactions & Workflows): Pastel Mint Emerald */
            [id*="entity-trx_"] .outer-path path:first-child { fill: #dcfce7 !important; }
            [id*="entity-trx_"] .outer-path path:last-child { stroke: #4ade80 !important; stroke-width: 2.2px !important; }
            [id*="entity-trx_"] .row-rect-odd path { fill: #ffffff !important; }
            [id*="entity-trx_"] .row-rect-even path { fill: #f0fdf4 !important; }
            [id*="entity-trx_"] .label.name .nodeLabel p { color: #15803d !important; font-weight: 700 !important; }

            /* 6. log_* (Audit & System Logs): Pastel Warm Amber */
            [id*="entity-log_"] .outer-path path:first-child { fill: #fef3c7 !important; }
            [id*="entity-log_"] .outer-path path:last-child { stroke: #fcd34d !important; stroke-width: 2.2px !important; }
            [id*="entity-log_"] .row-rect-odd path { fill: #ffffff !important; }
            [id*="entity-log_"] .row-rect-even path { fill: #fffbeb !important; }
            [id*="entity-log_"] .label.name .nodeLabel p { color: #b45309 !important; font-weight: 700 !important; }

            /* Penyesuaian Dark Mode Translucent Pastel */
            .dark [id*="entity-ref_"] .outer-path path:first-child { fill: rgba(148, 163, 184, 0.22) !important; }
            .dark [id*="entity-ref_"] .row-rect-even path { fill: rgba(148, 163, 184, 0.08) !important; }

            .dark [id*="entity-ms_"] .outer-path path:first-child { fill: rgba(14, 165, 233, 0.22) !important; }
            .dark [id*="entity-ms_"] .row-rect-even path { fill: rgba(14, 165, 233, 0.08) !important; }

            .dark [id*="entity-sys_"] .outer-path path:first-child { fill: rgba(99, 102, 241, 0.22) !important; }
            .dark [id*="entity-sys_"] .row-rect-even path { fill: rgba(99, 102, 241, 0.08) !important; }

            .dark [id*="entity-cfg_"] .outer-path path:first-child { fill: rgba(168, 85, 247, 0.22) !important; }
            .dark [id*="entity-cfg_"] .row-rect-even path { fill: rgba(168, 85, 247, 0.08) !important; }

            .dark [id*="entity-trx_"] .outer-path path:first-child { fill: rgba(34, 197, 94, 0.22) !important; }
            .dark [id*="entity-trx_"] .row-rect-even path { fill: rgba(34, 197, 94, 0.08) !important; }

            .dark [id*="entity-log_"] .outer-path path:first-child { fill: rgba(245, 158, 11, 0.22) !important; }
            .dark [id*="entity-log_"] .row-rect-even path { fill: rgba(245, 158, 11, 0.08) !important; }
          `,
        })

        const { svg } = await mermaid.render(diagramId, PROTOTYPE_MERMAID_SOURCE)
        if (cancelled) return
        const viewBoxMatch = svg.match(/viewBox="([-\d.]+)\s+([-\d.]+)\s+([\d.]+)\s+([\d.]+)"/)
        const viewBoxWidth = viewBoxMatch?.[3]
        const viewBoxHeight = viewBoxMatch?.[4]
        const expandedViewBox = viewBoxMatch
          ? {
              minX: Number.parseFloat(viewBoxMatch[1]) - SVG_VIEWBOX_PADDING,
              minY: Number.parseFloat(viewBoxMatch[2]) - SVG_VIEWBOX_PADDING,
              width: Number.parseFloat(viewBoxMatch[3]) + SVG_VIEWBOX_PADDING * 2,
              height: Number.parseFloat(viewBoxMatch[4]) + SVG_VIEWBOX_PADDING * 2,
            }
          : null
        diagramSizeRef.current = {
          width: expandedViewBox?.width ?? Number.parseFloat(viewBoxWidth),
          height: expandedViewBox?.height ?? Number.parseFloat(viewBoxHeight),
        }
        const normalizedSvg = expandedViewBox
          ? svg
              .replace('width="100%"', `width="${expandedViewBox.width}"`)
              .replace(/viewBox="[^"]+"/, `viewBox="${expandedViewBox.minX} ${expandedViewBox.minY} ${expandedViewBox.width} ${expandedViewBox.height}"`)
          : svg
        setSvgMarkup(normalizedSvg)
        setRenderError("")
      } catch (error) {
        if (cancelled) return
        setRenderError(error instanceof Error ? error.message : "Diagram Mermaid gagal dirender.")
      }
    }

    renderDiagram()
    return () => {
      cancelled = true
    }
  }, [diagramId])

  useEffect(() => {
    if (!svgMarkup) return undefined
    const params = new URLSearchParams(window.location.search)
    const initialLane = params.get("lane")
    const timer = setTimeout(() => {
      if (initialLane) {
        focusSwimlane(initialLane)
      } else {
        fitDiagram()
      }
    }, 120)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [svgMarkup])

  // Annotate entity elements with data-table-name and title tooltip
  useEffect(() => {
    if (!svgMarkup || !canvasRef.current) return
    const container = canvasRef.current
    const entityEls = container.querySelectorAll('[id*="entity-"]')
    entityEls.forEach((el) => {
      const tableName = resolveTableName(el)
      if (tableName) {
        el.setAttribute("data-table-name", tableName)
        el.setAttribute("title", `Klik untuk membuka data tabel "${tableName}" di DBeaver Grid`)
      }
    })
  }, [svgMarkup])

  const handlePointerDown = (event) => {
    if (event.button !== 0) return
    setIsSmooth(false)
    event.currentTarget.setPointerCapture(event.pointerId)
    isDraggingRef.current = false
    clickTargetRef.current = event.target
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      pointerX: event.clientX,
      pointerY: event.clientY,
      panX: transform.x,
      panY: transform.y,
    }
  }

  const handlePointerMove = (event) => {
    if (!dragRef.current.active) return
    const drag = dragRef.current
    const dist = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY)
    if (dist > 6) {
      isDraggingRef.current = true
    }
    setTransform((current) => constrainTransform({
      ...current,
      x: drag.panX + event.clientX - drag.pointerX,
      y: drag.panY + event.clientY - drag.pointerY,
    }))
  }

  const handlePointerUp = (event) => {
    if (!dragRef.current.active) return
    const wasDragging = isDraggingRef.current
    const initialTarget = clickTargetRef.current
    dragRef.current.active = false
    isDraggingRef.current = false
    clickTargetRef.current = null
    event.currentTarget.releasePointerCapture?.(event.pointerId)

    if (!wasDragging) {
      const clickedElement = initialTarget || event.target
      const tableName = resolveTableName(clickedElement)
      if (tableName) {
        navigateToTable(tableName)
      }
    }
  }

  const handleCanvasClick = (event) => {
    if (isDraggingRef.current) return
    const tableName = resolveTableName(event.target)
    if (tableName) {
      navigateToTable(tableName)
    }
  }

  const zoomAtPoint = (nextScale, pointX = 0, pointY = 0) => {
    setIsSmooth(true)
    setTransform((current) => {
      const scale = clamp(nextScale, MIN_ZOOM, MAX_ZOOM)
      if (scale === current.scale) return current

      const anchorX = (pointX - current.x) / current.scale
      const anchorY = (pointY - current.y) / current.scale

      return constrainTransform({
        scale,
        x: pointX - anchorX * scale,
        y: pointY - anchorY * scale,
      })
    })
    setTimeout(() => setIsSmooth(false), 300)
  }

  const handleWheel = (event) => {
    event.preventDefault()
    setIsSmooth(false)
    const rect = event.currentTarget.getBoundingClientRect()
    const pointX = event.clientX - (rect.left + rect.width / 2)
    const pointY = event.clientY - (rect.top + rect.height / 2)
    const zoomFactor = event.deltaY < 0 ? 1.1 : 0.9
    setTransform((current) => {
      const scale = clamp(current.scale * zoomFactor, MIN_ZOOM, MAX_ZOOM)
      if (scale === current.scale) return current

      const anchorX = (pointX - current.x) / current.scale
      const anchorY = (pointY - current.y) / current.scale

      return constrainTransform({
        scale,
        x: pointX - anchorX * scale,
        y: pointY - anchorY * scale,
      })
    })
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground font-sans">
      {/* Top Navbar Toolbar: Brand, Summary & Controls */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-4 border-b border-border bg-card/95 px-4 py-3 sm:px-6 backdrop-blur-xl">
        <div className="flex min-w-0 items-center gap-3">
          <img src={logoPemkot} alt="Logo Pemkot Yogyakarta" className="h-10 w-auto shrink-0 object-contain" />
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold tracking-tight text-foreground sm:text-lg">
              Canvas ERD Survei 360° ASN
            </h1>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="info-light" size="sm" radius="full">{countEntities(MERMAID_SOURCE)} Tabel</Badge>
              <Badge variant="outline" size="sm" radius="full">6 Prefiks Terstandar</Badge>
              <span className="hidden sm:inline">PostgreSQL 16+ · Clean Architecture</span>
            </div>
          </div>
        </div>

        {/* View Switcher: Kanvas ERD vs DBeaver Data Viewer */}
        <div className="flex items-center rounded-lg bg-muted/80 p-0.5 border border-border text-xs">
          <span className="flex items-center gap-1.5 rounded-md bg-background px-3 py-1.5 font-semibold text-foreground shadow-xs">
            <Workflow className="size-3.5 text-primary" />
            <span>Kanvas ERD</span>
          </span>
          <Link
            to="/erd/data"
            className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground hover:bg-background/50 transition-colors"
            title="Buka Viewer Data Sampel DBeaver"
          >
            <TableProperties className="size-3.5" />
            <span className="hidden sm:inline">DBeaver Grid</span>
          </Link>
        </div>

        <div className="flex items-center gap-1.5">
          <Button type="button" variant="outline" size="icon-sm" onClick={() => zoomAtPoint(transform.scale * 0.9)} title="Perkecil diagram" aria-label="Perkecil diagram">
            <Minus />
          </Button>
          <span className="min-w-14 text-center text-xs font-medium tabular-nums text-muted-foreground">{Math.round(transform.scale * 100)}%</span>
          <Button type="button" variant="outline" size="icon-sm" onClick={() => zoomAtPoint(transform.scale * 1.1)} title="Perbesar diagram" aria-label="Perbesar diagram">
            <Plus />
          </Button>
          <Button type="button" variant="outline" size="icon-sm" onClick={fitDiagram} title="Sesuaikan ke kanvas" aria-label="Sesuaikan ke kanvas">
            <RefreshCcw />
          </Button>
          <Button variant="outline" size="sm" asChild className="shrink-0 bg-background/80 hover:bg-accent">
            <Link to="/" aria-label="Kembali ke portal utama">
              <ArrowLeft className="size-4" />
              <span className="hidden sm:inline">Kembali ke Portal</span>
            </Link>
          </Button>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col">

        {/* Interactive Pastel Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-border/80 bg-muted/40 px-4 py-2 text-xs sm:px-6">
          <div className="flex items-center gap-1.5 text-muted-foreground font-medium mr-1">
            <Filter className="size-3.5" />
            <span>Filter Kategori:</span>
          </div>
          {PREFIX_CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all ${
                  isSelected
                    ? "ring-2 ring-primary ring-offset-1 shadow-xs font-semibold scale-105"
                    : "opacity-75 hover:opacity-100"
                } ${cat.colorClass}`}
              >
                {cat.dotColor && (
                  <span
                    className="size-2 rounded-full inline-block shrink-0 shadow-xs"
                    style={{ backgroundColor: cat.dotColor }}
                  />
                )}
                <span>{cat.label}</span>
                <span className="rounded-full bg-black/5 dark:bg-white/10 px-1.5 py-0.2 text-[10px] tabular-nums font-bold">
                  {cat.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Interactive Swimlane Buttons Navigator */}
        <div className="flex flex-wrap items-center gap-2 border-b border-border/70 bg-card/75 px-4 py-2 text-xs sm:px-6 backdrop-blur-xs">
          <div className="flex items-center gap-1.5 text-muted-foreground font-medium mr-1 shrink-0">
            <Workflow className="size-3.5 text-primary" />
            <span>Fokus Swimlane:</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {PROTOTYPE_SWIMLANES.map((lane, index) => {
              const style = PROTOTYPE_SWIMLANE_STYLES[index]
              const isSelected = activeSwimlane === lane.id
              return (
                <button
                  key={lane.id}
                  type="button"
                  onClick={() => focusSwimlane(lane.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold leading-tight transition-all duration-200 hover:shadow-xs hover:scale-[1.02] active:scale-95 ${
                    isSelected
                      ? "ring-2 ring-primary ring-offset-1 shadow-xs font-bold scale-[1.03]"
                      : "opacity-85 hover:opacity-100"
                  }`}
                  style={{
                    borderColor: style.border,
                    backgroundColor: style.background,
                    color: style.text,
                  }}
                  title={`Klik untuk mengarahkan layar ke swimlane: ${lane.title}`}
                >
                  <span className="size-1.5 rounded-full shrink-0" style={{ backgroundColor: style.border }} />
                  <span>{lane.title}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Dynamic Focus Style when Category or Swimlane is Filtered */}
        <style>
          {`
            /* Anti-clipping & Typography */
            #${diagramId} foreignObject { overflow: visible !important; }
            #${diagramId} .nodeLabel p {
              white-space: nowrap !important;
              font-size: 11px !important;
              line-height: 1.2 !important;
            }

            /* Header Pastel Colors (Guaranteed in DOM) */
            #${diagramId} [id*="entity-ref_"] .outer-path path:first-child { fill: #f1f5f9 !important; }
            #${diagramId} [id*="entity-ref_"] .outer-path path:last-child { stroke: #94a3b8 !important; stroke-width: 2.2px !important; }
            #${diagramId} [id*="entity-ms_"] .outer-path path:first-child { fill: #e0f2fe !important; }
            #${diagramId} [id*="entity-ms_"] .outer-path path:last-child { stroke: #38bdf8 !important; stroke-width: 2.2px !important; }
            #${diagramId} [id*="entity-sys_"] .outer-path path:first-child { fill: #e0e7ff !important; }
            #${diagramId} [id*="entity-sys_"] .outer-path path:last-child { stroke: #818cf8 !important; stroke-width: 2.2px !important; }
            #${diagramId} [id*="entity-cfg_"] .outer-path path:first-child { fill: #f3e8ff !important; }
            #${diagramId} [id*="entity-cfg_"] .outer-path path:last-child { stroke: #c084fc !important; stroke-width: 2.2px !important; }
            #${diagramId} [id*="entity-trx_"] .outer-path path:first-child { fill: #dcfce7 !important; }
            #${diagramId} [id*="entity-trx_"] .outer-path path:last-child { stroke: #4ade80 !important; stroke-width: 2.2px !important; }
            #${diagramId} [id*="entity-log_"] .outer-path path:first-child { fill: #fef3c7 !important; }
            #${diagramId} [id*="entity-log_"] .outer-path path:last-child { stroke: #fcd34d !important; stroke-width: 2.2px !important; }

            /* Row Backgrounds */
            #${diagramId} .row-rect-odd path { fill: #ffffff !important; }
            #${diagramId} [id*="entity-ref_"] .row-rect-even path { fill: #f8fafc !important; }
            #${diagramId} [id*="entity-ms_"] .row-rect-even path { fill: #f0f9ff !important; }
            #${diagramId} [id*="entity-sys_"] .row-rect-even path { fill: #eef2ff !important; }
            #${diagramId} [id*="entity-cfg_"] .row-rect-even path { fill: #faf5ff !important; }
            #${diagramId} [id*="entity-trx_"] .row-rect-even path { fill: #f0fdf4 !important; }
            #${diagramId} [id*="entity-log_"] .row-rect-even path { fill: #fffbeb !important; }

            /* Header Title Text Color */
            #${diagramId} [id*="entity-ref_"] .label.name .nodeLabel p { color: #334155 !important; font-weight: 700 !important; font-size: 13px !important; }
            #${diagramId} [id*="entity-ms_"] .label.name .nodeLabel p { color: #0369a1 !important; font-weight: 700 !important; font-size: 13px !important; }
            #${diagramId} [id*="entity-sys_"] .label.name .nodeLabel p { color: #4338ca !important; font-weight: 700 !important; font-size: 13px !important; }
            #${diagramId} [id*="entity-cfg_"] .label.name .nodeLabel p { color: #7e22ce !important; font-weight: 700 !important; font-size: 13px !important; }
            #${diagramId} [id*="entity-trx_"] .label.name .nodeLabel p { color: #15803d !important; font-weight: 700 !important; font-size: 13px !important; }
            #${diagramId} [id*="entity-log_"] .label.name .nodeLabel p { color: #b45309 !important; font-weight: 700 !important; font-size: 13px !important; }

            /* Clickable Table Hover & Cursor Pointer */
            #${diagramId} [id*="entity-"],
            #${diagramId} [data-table-name] {
              cursor: pointer !important;
              transition: filter 0.18s cubic-bezier(0.16, 1, 0.3, 1), transform 0.18s cubic-bezier(0.16, 1, 0.3, 1) !important;
            }
            #${diagramId} [id*="entity-"] *,
            #${diagramId} [data-table-name] * {
              cursor: pointer !important;
            }
            #${diagramId} [id*="entity-"]:hover,
            #${diagramId} [data-table-name]:hover {
              filter: drop-shadow(0 6px 16px rgba(0,0,0,0.22)) brightness(1.03) !important;
            }
            .dark #${diagramId} [id*="entity-"]:hover,
            .dark #${diagramId} [data-table-name]:hover {
              filter: drop-shadow(0 6px 18px rgba(255,255,255,0.18)) brightness(1.12) !important;
            }
          ` + (activeSwimlane
            ? `
              #${diagramId} [id*="${activeSwimlane}"] > rect {
                stroke-width: 3.5px !important;
                stroke-dasharray: none !important;
                filter: drop-shadow(0 0 16px rgba(0,0,0,0.18)) !important;
              }
            `
            : "") + (activeCategory !== "ALL"
            ? `
              #${diagramId} .node:not([id*="entity-${activeCategory}"]) {
                opacity: 0.15 !important;
                filter: grayscale(80%) !important;
                transition: all 0.3s ease !important;
              }
              #${diagramId} [id*="entity-${activeCategory}"] {
                opacity: 1 !important;
                filter: drop-shadow(0 4px 12px rgba(0,0,0,0.15)) !important;
                transition: all 0.3s ease !important;
              }
              #${diagramId} .relationshipLine {
                opacity: 0.25 !important;
                transition: all 0.3s ease !important;
              }
            `
            : `
              #${diagramId} .node {
                transition: all 0.3s ease !important;
              }
            `)}
        </style>

        {/* Canvas Area */}
        <section
          ref={canvasRef}
          className="relative min-h-[28rem] flex-1 overflow-hidden overscroll-none bg-muted/30 touch-none select-none cursor-grab active:cursor-grabbing"
          style={{ backgroundImage: "radial-gradient(var(--border) 1px, transparent 1px)", backgroundSize: "24px 24px" }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={handleCanvasClick}
          onWheel={handleWheel}
        >
          <div className="absolute left-4 top-4 z-10 flex items-center gap-2 rounded-xl border border-border bg-card/90 px-3 py-2 text-xs text-muted-foreground shadow-xs backdrop-blur-md">
            <FileCode2 className="size-3.5 text-primary" />
            <span>Geser untuk pan · Scroll untuk zoom · Klik tabel untuk buka DBeaver Grid · Klik swimlane untuk fokus</span>
          </div>

          {renderError ? (
            <div className="flex h-full min-h-[28rem] items-center justify-center p-6">
              <div className="max-w-lg rounded-2xl border border-destructive/25 bg-destructive/10 p-5 text-sm text-destructive">
                <p className="font-semibold">Diagram tidak dapat ditampilkan.</p>
                <p className="mt-1 break-words text-xs">{renderError}</p>
              </div>
            </div>
          ) : (
            <div
              className="absolute origin-center [&>svg]:!block [&>svg]:!max-w-none [&>svg]:h-auto"
              style={{
                left: `calc(50% + ${transform.x}px)`,
                top: `calc(50% + ${transform.y}px)`,
                transform: `translate(-50%, -50%) scale(${transform.scale})`,
                transition: isSmooth ? "left 0.45s cubic-bezier(0.16, 1, 0.3, 1), top 0.45s cubic-bezier(0.16, 1, 0.3, 1), transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)" : "none",
              }}
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          )}
        </section>
      </main>
    </div>
  )
}
