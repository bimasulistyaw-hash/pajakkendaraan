import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import mermaid from 'mermaid'
import {
  ArrowLeft,
  FileCode2,
  Filter,
  Minus,
  Plus,
  RefreshCcw,
  TableProperties,
  Workflow,
} from 'lucide-react'
import erdDocument from '../../../docs/ERD.md?raw'
import pemdaEmblemUrl from '../../../assets/Pemda-DIY-Emblem.svg'
import { Badge } from '@/components/reui/badge'
import { Button } from '@/components/ui/button'
import {
  ERD_TABLES_DATA,
  ERD_TABLES_MAP,
  PREFIX_CATEGORIES,
  PROTOTYPE_SWIMLANE_STYLES,
  PROTOTYPE_SWIMLANES,
  type PrefixCategoryDefinition,
  type SwimlaneId,
} from '@/data/erdSampleData'

interface ErdCanvasPageProps {
  onNavigateHome: () => void
  onOpenDataViewer: (tableName?: string, fromCanvas?: boolean) => void
}

interface TransformState {
  scale: number
  x: number
  y: number
}

interface DragState {
  active: boolean
  startX: number
  startY: number
  pointerX: number
  pointerY: number
  panX: number
  panY: number
}

const MERMAID_SOURCE = erdDocument.match(/```mermaid\s*([\s\S]*?)\s*```/)?.[1]?.trim() ?? ''
const PROTOTYPE_ENTITY_ORDER = PROTOTYPE_SWIMLANES.flatMap((lane) => lane.entities)
const MIN_ZOOM = 0.1
const MAX_ZOOM = 3.0
const PAN_PADDING = 32
const SVG_VIEWBOX_PADDING = 320

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

function countEntities(source: string): number {
  return (source.match(/^\s{4}[a-z][\w]*\s*\{$/gm) ?? []).length
}

function orderEntitiesForPrototype(source: string): string {
  const entityPattern = /^\s{4}([a-z][\w]*)\s*\{[\s\S]*?^\s{4}\}/gm
  const matches = [...source.matchAll(entityPattern)]
  if (!matches.length) return source

  const entityBlocks = new Map(matches.map((match) => [match[1], match[0].trim()]))
  const hasCompleteOrder = PROTOTYPE_ENTITY_ORDER.every((name) => entityBlocks.has(name))
  if (!hasCompleteOrder || entityBlocks.size !== PROTOTYPE_ENTITY_ORDER.length) return source

  const firstIndex = matches[0].index ?? 0
  const lastMatch = matches[matches.length - 1]
  const tailStart = (lastMatch.index ?? 0) + lastMatch[0].length
  const header = source.slice(0, firstIndex).trimEnd()
  const relationships = source.slice(tailStart).trimStart()

  const swimlanes = PROTOTYPE_SWIMLANES.map((lane) =>
    [
      `subgraph ${lane.id}["${lane.title}"]`,
      '    direction TB',
      ...lane.entities.map((name) => entityBlocks.get(name) ?? ''),
      'end',
    ].join('\n'),
  ).join('\n\n')

  return [header, 'direction LR', swimlanes, relationships].filter(Boolean).join('\n\n')
}

const PROTOTYPE_MERMAID_SOURCE = orderEntitiesForPrototype(MERMAID_SOURCE)
const ALL_TABLE_NAMES = ERD_TABLES_DATA.map((t) => t.tableName).sort((a, b) => b.length - a.length)

function resolveTableName(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null

  const withDataAttr = target.closest('[data-table-name]')
  if (withDataAttr) {
    const val = withDataAttr.getAttribute('data-table-name')
    if (val && ALL_TABLE_NAMES.includes(val)) return val
  }

  const entityEl = target.closest('[id*="entity-"]')
  if (entityEl) {
    const dataName = entityEl.getAttribute('data-table-name')
    if (dataName && ALL_TABLE_NAMES.includes(dataName)) return dataName

    const id = entityEl.id || ''
    const matchedById = ALL_TABLE_NAMES.find(
      (name) =>
        id.includes(`entity-${name}-`) ||
        id.endsWith(`entity-${name}`) ||
        id.includes(`-${name}-`) ||
        id.endsWith(`-${name}`),
    )
    if (matchedById) return matchedById

    const textEls = entityEl.querySelectorAll('.label.name, .nodeLabel p, text, p')
    for (const tEl of textEls) {
      const txt = tEl.textContent?.trim()
      if (txt && ALL_TABLE_NAMES.includes(txt)) return txt
    }
  }

  const nodeEl = target.closest('.node')
  if (nodeEl) {
    const id = nodeEl.id || ''
    const matchedById = ALL_TABLE_NAMES.find((name) => id.includes(name))
    if (matchedById) return matchedById

    const textEls = nodeEl.querySelectorAll('.label.name, .nodeLabel p, text, p')
    for (const tEl of textEls) {
      const txt = tEl.textContent?.trim()
      if (txt && ALL_TABLE_NAMES.includes(txt)) return txt
    }
  }

  let curr: Element | null = target
  let depth = 0
  while (curr && depth < 8) {
    if (curr.id) {
      const found = ALL_TABLE_NAMES.find((name) => curr?.id.includes(name))
      if (found) return found
    }
    const txt = curr.textContent?.trim()
    if (txt && ALL_TABLE_NAMES.includes(txt)) return txt
    curr = curr.parentElement
    depth++
  }

  return null
}

export function ErdCanvasPage({
  onNavigateHome,
  onOpenDataViewer,
}: ErdCanvasPageProps) {
  const canvasRef = useRef<HTMLElement | null>(null)
  const diagramSizeRef = useRef({ width: 0, height: 0 })
  const dragRef = useRef<DragState>({
    active: false,
    startX: 0,
    startY: 0,
    pointerX: 0,
    pointerY: 0,
    panX: 0,
    panY: 0,
  })
  const isDraggingRef = useRef(false)
  const clickTargetRef = useRef<EventTarget | null>(null)
  const lastOpenedRef = useRef(0)
  const smoothTimerRef = useRef<number | null>(null)

  const diagramId = `erd-diagram-${useId().replace(/:/g, '')}`
  const [svgMarkup, setSvgMarkup] = useState('')
  const [renderError, setRenderError] = useState('')
  const [transform, setTransform] = useState<TransformState>({ scale: 0.65, x: 0, y: 0 })
  const transformRef = useRef(transform)

  useEffect(() => {
    transformRef.current = transform
  }, [transform])

  const [activeCategory, setActiveCategory] = useState<PrefixCategoryDefinition['id']>('ALL')
  const [activeSwimlane, setActiveSwimlane] = useState<SwimlaneId | null>(null)
  const [isSmooth, setIsSmooth] = useState(false)

  useEffect(() => {
    return () => {
      if (smoothTimerRef.current !== null) {
        window.clearTimeout(smoothTimerRef.current)
      }
    }
  }, [])

  const scheduleSmoothReset = useCallback((durationMs: number) => {
    if (smoothTimerRef.current !== null) {
      window.clearTimeout(smoothTimerRef.current)
    }
    smoothTimerRef.current = window.setTimeout(() => {
      setIsSmooth(false)
      smoothTimerRef.current = null
    }, durationMs)
  }, [])

  const openTableInDataViewer = useCallback(
    (tableName: string) => {
      if (!ERD_TABLES_MAP[tableName]) return
      const now = Date.now()
      if (now - lastOpenedRef.current < 250) return
      lastOpenedRef.current = now
      onOpenDataViewer(tableName, true)
    },
    [onOpenDataViewer],
  )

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
    scheduleSmoothReset(260)
  }, [scheduleSmoothReset])

  const resetView = useCallback(() => {
    setActiveCategory('ALL')
    fitDiagram()
  }, [fitDiagram])

  const constrainTransform = useCallback((nextTransform: TransformState): TransformState => {
    const canvas = canvasRef.current
    const { width, height } = diagramSizeRef.current
    if (!canvas || !width || !height) return nextTransform

    const canvasRect = canvas.getBoundingClientRect()
    const scaledWidth = width * nextTransform.scale
    const scaledHeight = height * nextTransform.scale
    const horizontalRange = Math.max(
      (scaledWidth + canvasRect.width) / 2 + PAN_PADDING * 2,
      scaledWidth,
    )
    const verticalRange = Math.max(
      (scaledHeight + canvasRect.height) / 2 + PAN_PADDING * 2,
      scaledHeight,
    )

    return {
      ...nextTransform,
      x: clamp(nextTransform.x, -horizontalRange, horizontalRange),
      y: clamp(nextTransform.y, -verticalRange, verticalRange),
    }
  }, [])

  const focusSwimlane = useCallback(
    (laneId: SwimlaneId) => {
      setActiveSwimlane(laneId)
      const canvas = canvasRef.current
      if (!canvas) return

      const targetCluster =
        canvas.querySelector(`[id*="${laneId}"]`) ||
        canvas.querySelector(`[id*="${laneId.replace('stage_', '')}"]`)

      if (!targetCluster) return

      const rectEl = targetCluster.querySelector('rect') || targetCluster
      const canvasRect = canvas.getBoundingClientRect()
      const targetRect = rectEl.getBoundingClientRect()

      const currentScale = transformRef.current.scale || 0.65
      const originalWidth = targetRect.width / currentScale
      const originalHeight = targetRect.height / currentScale

      const availableWidth = Math.max(canvasRect.width - 160, 320)
      const availableHeight = Math.max(canvasRect.height - 160, 240)
      const targetScale = clamp(
        Math.min(availableWidth / originalWidth, availableHeight / originalHeight),
        0.35,
        1.15,
      )

      const canvasCenterX = canvasRect.left + canvasRect.width / 2
      const canvasCenterY = canvasRect.top + canvasRect.height / 2
      const targetCenterX = targetRect.left + targetRect.width / 2
      const targetCenterY = targetRect.top + targetRect.height / 2

      const relX = targetCenterX - canvasCenterX
      const relY = targetCenterY - canvasCenterY
      const targetOffsetFromDiagramCenterX = (relX - transformRef.current.x) / currentScale
      const targetOffsetFromDiagramCenterY = (relY - transformRef.current.y) / currentScale

      const newX = -(targetOffsetFromDiagramCenterX * targetScale)
      const newY = -(targetOffsetFromDiagramCenterY * targetScale)

      setIsSmooth(true)
      setTransform(
        constrainTransform({
          scale: targetScale,
          x: Math.round(newX),
          y: Math.round(newY),
        }),
      )
      scheduleSmoothReset(260)
    },
    [constrainTransform, scheduleSmoothReset],
  )

  useEffect(() => {
    let cancelled = false

    const renderDiagram = async () => {
      if (!MERMAID_SOURCE) {
        setRenderError('Blok Mermaid tidak ditemukan di docs/ERD.md.')
        return
      }

      try {
        const styles = getComputedStyle(document.documentElement)
        const token = (name: string) => styles.getPropertyValue(name).trim()

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: 'base',
          layout: 'elk',
          er: {
            nodeSpacing: 48,
            rankSpacing: 80,
          },
          themeVariables: {
            fontFamily:
              'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            fontSize: '12px',
          },
          themeCSS: `
            .entityBox,
            .node rect,
            .node polygon { fill: ${token('--card')}; stroke: ${token('--border')}; }
            .relationshipLine { stroke: ${token('--muted-foreground')}; stroke-width: 1.2px; }
            .relationshipLabelBox,
            .edgeLabel .label rect { fill: ${token('--card')}; background: ${token('--card')}; }
            .entityLabel,
            .relationshipLabel,
            .edgeLabel .label,
            .edgeLabel .label text,
            .label,
            .nodeLabel { fill: ${token('--card-foreground')}; color: ${token('--card-foreground')}; font-weight: 500; }
            .divider path { stroke: ${token('--border')}; }
            .marker { fill: none; stroke: ${token('--muted-foreground')}; }

            /* Horizontal process swimlanes: visual-only grouping for the PKB optimal flow. */
            [id*="stage_identity_security"] > rect { fill: rgba(224, 231, 255, 0.32) !important; stroke: #818cf8 !important; stroke-width: 1.5px !important; stroke-dasharray: 8 5 !important; }
            [id*="stage_tax_inquiry_fifo"] > rect { fill: rgba(224, 242, 254, 0.32) !important; stroke: #38bdf8 !important; stroke-width: 1.5px !important; stroke-dasharray: 8 5 !important; }
            [id*="stage_billing_lock"] > rect { fill: rgba(220, 252, 231, 0.32) !important; stroke: #4ade80 !important; stroke-width: 1.5px !important; stroke-dasharray: 8 5 !important; }
            [id*="stage_qris_settlement"] > rect { fill: rgba(243, 232, 255, 0.32) !important; stroke: #c084fc !important; stroke-width: 1.5px !important; stroke-dasharray: 8 5 !important; }
            [id*="stage_webhook_eskkp"] > rect { fill: rgba(254, 243, 199, 0.32) !important; stroke: #f59e0b !important; stroke-width: 1.5px !important; stroke-dasharray: 8 5 !important; }
            [id*="stage_reconciliation_audit"] > rect { fill: rgba(254, 226, 226, 0.32) !important; stroke: #f87171 !important; stroke-width: 1.5px !important; stroke-dasharray: 8 5 !important; }
            .cluster-label .nodeLabel p, .cluster-label text { font-weight: 800 !important; font-size: 13px !important; letter-spacing: 0.03em; }

            /* Anti-clipping / Anti-truncation */
            foreignObject { overflow: visible !important; }
            .nodeLabel p { white-space: nowrap !important; font-size: 11px !important; line-height: 1.2 !important; }

            /* Pastel colors per 6 table prefixes */
            [id*="entity-ref_"] .outer-path path:first-child { fill: #f1f5f9 !important; }
            [id*="entity-ref_"] .outer-path path:last-child { stroke: #94a3b8 !important; stroke-width: 2.2px !important; }
            [id*="entity-ref_"] .row-rect-odd path { fill: #ffffff !important; }
            [id*="entity-ref_"] .row-rect-even path { fill: #f8fafc !important; }
            [id*="entity-ref_"] .label.name .nodeLabel p { color: #334155 !important; font-weight: 700 !important; }

            [id*="entity-ms_"] .outer-path path:first-child { fill: #e0f2fe !important; }
            [id*="entity-ms_"] .outer-path path:last-child { stroke: #38bdf8 !important; stroke-width: 2.2px !important; }
            [id*="entity-ms_"] .row-rect-odd path { fill: #ffffff !important; }
            [id*="entity-ms_"] .row-rect-even path { fill: #f0f9ff !important; }
            [id*="entity-ms_"] .label.name .nodeLabel p { color: #0369a1 !important; font-weight: 700 !important; }

            [id*="entity-sys_"] .outer-path path:first-child { fill: #e0e7ff !important; }
            [id*="entity-sys_"] .outer-path path:last-child { stroke: #818cf8 !important; stroke-width: 2.2px !important; }
            [id*="entity-sys_"] .row-rect-odd path { fill: #ffffff !important; }
            [id*="entity-sys_"] .row-rect-even path { fill: #eef2ff !important; }
            [id*="entity-sys_"] .label.name .nodeLabel p { color: #4338ca !important; font-weight: 700 !important; }

            [id*="entity-cfg_"] .outer-path path:first-child { fill: #f3e8ff !important; }
            [id*="entity-cfg_"] .outer-path path:last-child { stroke: #c084fc !important; stroke-width: 2.2px !important; }
            [id*="entity-cfg_"] .row-rect-odd path { fill: #ffffff !important; }
            [id*="entity-cfg_"] .row-rect-even path { fill: #faf5ff !important; }
            [id*="entity-cfg_"] .label.name .nodeLabel p { color: #7e22ce !important; font-weight: 700 !important; }

            [id*="entity-trx_"] .outer-path path:first-child { fill: #dcfce7 !important; }
            [id*="entity-trx_"] .outer-path path:last-child { stroke: #4ade80 !important; stroke-width: 2.2px !important; }
            [id*="entity-trx_"] .row-rect-odd path { fill: #ffffff !important; }
            [id*="entity-trx_"] .row-rect-even path { fill: #f0fdf4 !important; }
            [id*="entity-trx_"] .label.name .nodeLabel p { color: #15803d !important; font-weight: 700 !important; }

            [id*="entity-log_"] .outer-path path:first-child { fill: #fef3c7 !important; }
            [id*="entity-log_"] .outer-path path:last-child { stroke: #fcd34d !important; stroke-width: 2.2px !important; }
            [id*="entity-log_"] .row-rect-odd path { fill: #ffffff !important; }
            [id*="entity-log_"] .row-rect-even path { fill: #fffbeb !important; }
            [id*="entity-log_"] .label.name .nodeLabel p { color: #b45309 !important; font-weight: 700 !important; }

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
        const viewBoxWidth = viewBoxMatch?.[3] ?? '1600'
        const viewBoxHeight = viewBoxMatch?.[4] ?? '900'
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
              .replace(
                /viewBox="[^"]+"/,
                `viewBox="${expandedViewBox.minX} ${expandedViewBox.minY} ${expandedViewBox.width} ${expandedViewBox.height}"`,
              )
          : svg

        setSvgMarkup(normalizedSvg)
        setRenderError('')
      } catch (error) {
        if (cancelled) return
        setRenderError(error instanceof Error ? error.message : 'Diagram Mermaid gagal dirender.')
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
    const initialLane = params.get('lane') as SwimlaneId | null
    const timer = window.setTimeout(() => {
      if (initialLane && PROTOTYPE_SWIMLANES.some((lane) => lane.id === initialLane)) {
        focusSwimlane(initialLane)
      } else {
        fitDiagram()
      }
    }, 120)
    return () => window.clearTimeout(timer)
  }, [svgMarkup, fitDiagram, focusSwimlane])

  useEffect(() => {
    if (!svgMarkup || !canvasRef.current) return
    const container = canvasRef.current
    const entityEls = container.querySelectorAll('[id*="entity-"]')
    entityEls.forEach((el) => {
      const tableName = resolveTableName(el)
      if (tableName) {
        el.setAttribute('data-table-name', tableName)
        el.setAttribute('title', `Klik untuk membuka data tabel "${tableName}" di DBeaver Grid`)
      }
    })
  }, [svgMarkup])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const handleNativeWheel = (event: WheelEvent) => {
      event.preventDefault()
      setIsSmooth(false)
      const rect = canvas.getBoundingClientRect()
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

    canvas.addEventListener('wheel', handleNativeWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', handleNativeWheel)
  }, [constrainTransform])

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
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

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!dragRef.current.active) return
    const drag = dragRef.current
    const dist = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY)
    if (dist > 6) {
      isDraggingRef.current = true
    }
    setTransform((current) =>
      constrainTransform({
        ...current,
        x: drag.panX + event.clientX - drag.pointerX,
        y: drag.panY + event.clientY - drag.pointerY,
      }),
    )
  }

  const handlePointerUp = (event: PointerEvent<HTMLElement>) => {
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
        openTableInDataViewer(tableName)
      }
    }
  }

  const handleCanvasClick = (event: MouseEvent<HTMLElement>) => {
    if (isDraggingRef.current) return
    const tableName = resolveTableName(event.target)
    if (tableName) {
      openTableInDataViewer(tableName)
    }
  }

  const zoomAtPoint = (nextScale: number, pointX = 0, pointY = 0) => {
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
    scheduleSmoothReset(260)
  }

  const activeFilterCss =
    activeCategory !== 'ALL'
      ? `
          #${diagramId} .node:not([id*="entity-${activeCategory}"]) {
            opacity: 0.15 !important;
            filter: grayscale(80%) !important;
            transition: opacity 200ms cubic-bezier(0.16, 1, 0.3, 1), filter 200ms cubic-bezier(0.16, 1, 0.3, 1) !important;
          }
          #${diagramId} [id*="entity-${activeCategory}"] {
            opacity: 1 !important;
            filter: drop-shadow(0 4px 12px rgba(0,0,0,0.15)) !important;
            transition: opacity 200ms cubic-bezier(0.16, 1, 0.3, 1), filter 200ms cubic-bezier(0.16, 1, 0.3, 1) !important;
          }
          #${diagramId} .relationshipLine {
            opacity: 0.25 !important;
            transition: opacity 200ms cubic-bezier(0.16, 1, 0.3, 1) !important;
          }
        `
      : `
          #${diagramId} .node {
            transition: opacity 200ms cubic-bezier(0.16, 1, 0.3, 1), filter 200ms cubic-bezier(0.16, 1, 0.3, 1) !important;
          }
        `

  const activeSwimlaneCss = activeSwimlane
    ? `
        #${diagramId} [id*="${activeSwimlane}"] > rect {
          stroke-width: 3.5px !important;
          stroke-dasharray: none !important;
          filter: drop-shadow(0 0 16px rgba(0,0,0,0.18)) !important;
        }
      `
    : ''

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans text-foreground">
      {/* Top Navbar Toolbar: Brand, Summary & Controls */}
      <header className="z-30 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card/95 jss-page-px py-3 backdrop-blur-xl sm:sticky sm:top-0 sm:gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <img
            src={pemdaEmblemUrl}
            alt="Lambang Pemda D.I. Yogyakarta"
            className="h-10 w-auto shrink-0 object-contain"
          />
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold tracking-tight text-foreground sm:text-lg">
              Canvas ERD Integrasi PKB DIY
            </h1>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="info-light" size="sm" radius="full">
                {countEntities(MERMAID_SOURCE)} Tabel
              </Badge>
              <Badge variant="outline" size="sm" radius="full">
                6 Prefiks Terstandar
              </Badge>
              <span className="hidden sm:inline">
                PostgreSQL 16+ · Kominfo JSS × Samsat DIY × BPD DIY
              </span>
            </div>
          </div>
        </div>

        {/* View Switcher: Kanvas ERD vs DBeaver Grid */}
        <div className="flex items-center rounded-lg border border-border bg-muted/80 p-0.5 text-xs">
          <span className="flex min-h-11 sm:min-h-8 items-center gap-1.5 rounded-md bg-background px-3 py-1.5 font-semibold text-foreground">
            <Workflow className="size-3.5 text-primary" />
            <span>Kanvas ERD</span>
          </span>
          <button
            type="button"
            onClick={() => onOpenDataViewer('trx_billing_samsat', false)}
            className="flex min-h-11 sm:min-h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-muted-foreground transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] hover:bg-background/50 hover:text-foreground"
            title="Buka Halaman DBeaver Grid Viewer Data Sampel"
          >
            <TableProperties className="size-3.5" />
            <span className="hidden sm:inline">DBeaver Grid</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={() => zoomAtPoint(transform.scale * 0.9)}
            className="min-h-11 min-w-11 sm:min-h-8 sm:min-w-8"
            title="Perkecil diagram"
            aria-label="Perkecil diagram"
          >
            <Minus />
          </Button>
          <span className="min-w-14 text-center text-xs font-medium tabular-nums text-muted-foreground">
            {Math.round(transform.scale * 100)}%
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={() => zoomAtPoint(transform.scale * 1.1)}
            className="min-h-11 min-w-11 sm:min-h-8 sm:min-w-8"
            title="Perbesar diagram"
            aria-label="Perbesar diagram"
          >
            <Plus />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={resetView}
            className="min-h-11 min-w-11 sm:min-h-8 sm:min-w-8"
            title="Sesuaikan & reset tampilan kanvas"
            aria-label="Sesuaikan & reset tampilan kanvas"
          >
            <RefreshCcw />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onNavigateHome}
            className="min-h-11 sm:min-h-8 shrink-0 bg-background/80 hover:bg-accent"
            aria-label="Kembali ke beranda prototype"
          >
            <ArrowLeft className="size-4" />
            <span className="hidden sm:inline">Kembali ke Beranda</span>
          </Button>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col">
        {/* Interactive Pastel Filter Bar */}
        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto border-b border-border/80 bg-muted/40 px-4 py-2 text-xs sm:flex-wrap sm:overflow-visible sm:px-6">
          <div className="mr-1 flex shrink-0 items-center gap-1.5 font-medium text-muted-foreground">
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
                className={`inline-flex min-h-11 sm:min-h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-[transform,opacity,background-color,border-color,color] duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] ${
                  isSelected
                    ? 'font-semibold ring-2 ring-primary ring-offset-1'
                    : 'opacity-80 hover:opacity-100'
                } ${cat.colorClass}`}
              >
                {cat.dotColor && (
                  <span
                    className="inline-block size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: cat.dotColor }}
                  />
                )}
                <span>{cat.label}</span>
                <span className="rounded-full bg-black/5 px-1.5 py-0.5 text-[10px] font-bold tabular-nums dark:bg-white/10">
                  {cat.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Interactive Swimlane Buttons Navigator */}
        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto border-b border-border/70 bg-card/75 px-4 py-2 text-xs backdrop-blur-xs sm:flex-wrap sm:overflow-visible sm:px-6">
          <div className="mr-1 flex shrink-0 items-center gap-1.5 font-medium text-muted-foreground">
            <Workflow className="size-3.5 text-primary" />
            <span>Fokus Swimlane:</span>
          </div>
          <div className="flex flex-nowrap items-center gap-1.5 sm:flex-wrap">
            {PROTOTYPE_SWIMLANES.map((lane, index) => {
              const style = PROTOTYPE_SWIMLANE_STYLES[index]
              const isSelected = activeSwimlane === lane.id
              return (
                <button
                  key={lane.id}
                  type="button"
                  onClick={() => focusSwimlane(lane.id)}
                  className={`inline-flex min-h-11 sm:min-h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold leading-tight whitespace-nowrap transition-[transform,opacity,background-color,border-color,color] duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)] active:scale-95 ${
                    isSelected
                      ? 'font-bold ring-2 ring-primary ring-offset-1'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                  style={{
                    borderColor: style.border,
                    backgroundColor: style.background,
                    color: style.text,
                  }}
                  title={`Klik untuk mengarahkan layar ke swimlane: ${lane.title}`}
                >
                  <span
                    className="size-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: style.border }}
                  />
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
          ` +
            activeSwimlaneCss +
            activeFilterCss}
        </style>

        {/* Canvas Area */}
        <section
          ref={canvasRef}
          className="relative min-h-[28rem] flex-1 cursor-grab touch-none select-none overflow-hidden overscroll-none bg-muted/30 active:cursor-grabbing"
          style={{
            backgroundImage: 'radial-gradient(var(--border) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={handleCanvasClick}
        >
          <div className="absolute left-4 top-4 z-10 flex items-center gap-2 rounded-xl border border-border bg-card/90 px-3 py-2 text-xs text-muted-foreground backdrop-blur-md">
            <FileCode2 className="size-3.5 shrink-0 text-primary" />
            <span>
              Geser untuk pan · Scroll untuk zoom · Klik tabel untuk buka DBeaver Grid · Klik
              swimlane untuk fokus
            </span>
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
                left: '50%',
                top: '50%',
                transform: `translate3d(${transform.x}px, ${transform.y}px, 0) translate(-50%, -50%) scale(${transform.scale})`,
                transition: isSmooth
                  ? 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)'
                  : 'none',
              }}
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          )}
        </section>
      </main>
    </div>
  )
}

export default ErdCanvasPage
