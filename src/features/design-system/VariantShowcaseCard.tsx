import * as React from 'react'
import { Check, Copy, Layers, Monitor, Smartphone } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { DesignSystemVariantEntry } from './registry'

export type PreviewWidthMode = 'mobile' | 'fluid'

export interface VariantShowcaseCardProps {
  variant: DesignSystemVariantEntry
  globalPreviewMode: PreviewWidthMode
}

async function copyVariantIdToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fallback below when Clipboard API is unavailable.
    }
  }

  if (typeof window === 'undefined' || typeof window.document === 'undefined') {
    return false
  }

  const textarea = window.document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  window.document.body.appendChild(textarea)
  textarea.select()

  try {
    return window.document.execCommand('copy')
  } catch {
    return false
  } finally {
    window.document.body.removeChild(textarea)
  }
}

export function VariantShowcaseCard({
  variant,
  globalPreviewMode,
}: VariantShowcaseCardProps) {
  const [localOverride, setLocalOverride] = React.useState<PreviewWidthMode | null>(
    null
  )
  const [copied, setCopied] = React.useState(false)
  const copyTimerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    setLocalOverride(null)
  }, [globalPreviewMode])

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const activePreviewMode: PreviewWidthMode = localOverride ?? globalPreviewMode

  const handleCopyId = async () => {
    const ok = await copyVariantIdToClipboard(variant.id)
    if (ok) {
      setCopied(true)
      toast.success(`Variant ID "${variant.id}" berhasil disalin`, {
        description: `Sebutkan "${variant.id}" untuk memakai ulang atau mengubah komponen ini lewat src/components/ds/.`,
        duration: 3000,
      })
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false)
      }, 1800)
      return
    }

    toast.error('Tidak dapat menyalin Variant ID', {
      description: `Salin manual ID: ${variant.id}`,
      duration: 3000,
    })
  }

  return (
    <article
      data-showcase-variant-id={variant.id}
      className="min-w-0 overflow-hidden rounded-[var(--jss-radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)]"
    >
      {/* Card Metadata Header */}
      <div className="min-w-0 space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-[color-mix(in_srgb,var(--brand-primary)_26%,transparent)] bg-[var(--brand-tint)] px-2.5 py-0.5 font-tabular text-xs font-extrabold text-[var(--brand-deep)]">
                {variant.id}
              </span>
              <h3 className="text-sm font-bold tracking-[-0.01em] text-[var(--ink-primary)] sm:text-[15px]">
                {variant.name}
              </h3>
            </div>
            <p className="max-w-[72ch] text-xs leading-relaxed text-[var(--ink-secondary)]">
              {variant.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* One-click Copy Variant ID */}
            <button
              type="button"
              onClick={() => void handleCopyId()}
              className={cn(
                'inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-[var(--jss-radius-sm)] border px-3 py-1.5 text-xs font-semibold transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
                copied
                  ? 'border-[var(--status-success-border)] bg-[var(--status-success-tint)] text-[#065F46]'
                  : 'border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)]'
              )}
            >
              {copied ? (
                <Check className="size-3.5 shrink-0 text-[var(--status-success)]" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5 shrink-0 text-[var(--brand-primary)]" aria-hidden="true" />
              )}
              <span>{copied ? 'ID Tersalin' : 'Copy Variant ID'}</span>
            </button>

            {/* Per-card Preview Width Toggle */}
            <div
              role="group"
              aria-label={`Lebar pratinjau ${variant.id}`}
              className="inline-flex items-center rounded-[var(--jss-radius-sm)] border border-[var(--border-default)] bg-[var(--surface-subtle)] p-0.5"
            >
              <button
                type="button"
                onClick={() => setLocalOverride('mobile')}
                aria-pressed={activePreviewMode === 'mobile'}
                className={cn(
                  'inline-flex min-h-11 sm:min-h-8 items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-xs font-semibold transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
                  activePreviewMode === 'mobile'
                    ? 'bg-[var(--surface-card)] text-[var(--brand-deep)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                )}
              >
                <Smartphone className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Mobile (390px)</span>
              </button>
              <button
                type="button"
                onClick={() => setLocalOverride('fluid')}
                aria-pressed={activePreviewMode === 'fluid'}
                className={cn(
                  'inline-flex min-h-11 sm:min-h-8 items-center gap-1.5 rounded-[6px] px-2.5 py-1 text-xs font-semibold transition-colors duration-[var(--jss-duration-fast)] ease-[var(--jss-ease-out)]',
                  activePreviewMode === 'fluid'
                    ? 'bg-[var(--surface-card)] text-[var(--brand-deep)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                )}
              >
                <Monitor className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Full Width</span>
              </button>
            </div>
          </div>
        </div>

        {/* Basis @reui & Dipakai di Layar metadata row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--border-default)] pt-3 text-[11px]">
          <div className="inline-flex min-w-0 items-center gap-1.5">
            <Layers className="size-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
            <span className="font-semibold text-[var(--ink-muted)]">Basis @reui:</span>
            <span className="font-tabular font-semibold text-[var(--ink-primary)]">
              {variant.reuiBase}
            </span>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="font-semibold text-[var(--ink-muted)]">Dipakai di Layar:</span>
            {variant.usedInScreens.map((screen) => (
              <span
                key={screen}
                className="inline-flex items-center rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 font-medium text-[var(--ink-secondary)]"
              >
                {screen}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Live Preview Stage */}
      <div
        className={cn(
          'min-w-0 border-t border-[var(--border-default)] bg-[var(--surface-base)]',
          activePreviewMode === 'mobile' ? 'px-0 py-3 sm:p-5' : 'p-3 sm:p-5'
        )}
      >
        {activePreviewMode === 'mobile' ? (
          <div className="mx-auto w-full max-w-[390px] sm:w-[390px] min-w-0 space-y-2">
            <div className="flex items-center justify-between gap-2 px-3 sm:px-1 text-[11px] font-medium text-[var(--ink-muted)]">
              <span className="font-tabular font-semibold text-[var(--ink-secondary)]">
                390px · Mobile Preview
              </span>
              {localOverride !== null && localOverride !== globalPreviewMode ? (
                <button
                  type="button"
                  onClick={() => setLocalOverride(null)}
                  className="inline-flex min-h-11 sm:min-h-7 items-center px-2 text-[11px] font-semibold text-[var(--brand-primary)] hover:underline"
                >
                  Ikuti Global
                </button>
              ) : null}
            </div>
            <div className="min-w-0 overflow-x-auto border-y border-dashed border-[var(--border-strong)] bg-[var(--surface-card)] p-3 sm:rounded-[var(--jss-radius-md)] sm:border sm:p-4">
              {variant.renderPreview()}
            </div>
          </div>
        ) : (
          <div className="min-w-0 space-y-2">
            {localOverride !== null && localOverride !== globalPreviewMode ? (
              <div className="flex items-center justify-between gap-2 px-1 text-[11px] font-medium text-[var(--ink-muted)]">
                <span className="font-tabular font-semibold text-[var(--ink-secondary)]">
                  Full Width Preview
                </span>
                <button
                  type="button"
                  onClick={() => setLocalOverride(null)}
                  className="inline-flex min-h-11 sm:min-h-7 items-center px-2 text-[11px] font-semibold text-[var(--brand-primary)] hover:underline"
                >
                  Ikuti Global
                </button>
              </div>
            ) : null}
            <div className="min-w-0 overflow-x-auto rounded-[var(--jss-radius-md)] bg-[var(--surface-card)] p-3 sm:p-5">
              {variant.renderPreview()}
            </div>
          </div>
        )}
      </div>
    </article>
  )
}
