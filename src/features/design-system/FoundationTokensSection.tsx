import { Copy, Check } from 'lucide-react'
import * as React from 'react'
import { toast } from 'sonner'
import {
  BRAND_ASSETS,
  bankBpdDiyUrl,
  gpnLogoUrl,
  heroMascotUrl,
  pemdaEmblemUrl,
  qrisLogoUrl,
} from '@/assets/brand'
import { cn } from '@/lib/utils'

interface ColorSwatchToken {
  readonly name: string
  readonly cssVar: string
  readonly hex: string
  readonly role: string
  readonly lightBorder?: boolean
}

interface ColorTokenGroup {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly tokens: readonly ColorSwatchToken[]
}

const COLOR_TOKEN_GROUPS: readonly ColorTokenGroup[] = [
  {
    id: 'brand',
    title: 'Brand & Aksen Resmi JSS',
    description:
      'Identitas biru pemerintahan Pemda DIY untuk top bar layanan dan CTA pembayaran, dipadukan aksen emas terbatas pada kanal QRIS BPD DIY.',
    tokens: [
      {
        name: 'Brand Deep',
        cssVar: '--brand-deep',
        hex: '#073A74',
        role: 'Pangkal gradien header & teks brand kontras tinggi',
      },
      {
        name: 'Brand Primary',
        cssVar: '--brand-primary',
        hex: '#0A4F9D',
        role: 'CTA utama, fokus ring, dan sorotan nominal total',
      },
      {
        name: 'Brand Bright',
        cssVar: '--brand-bright',
        hex: '#0D63C4',
        role: 'Ujung gradien header & aksen interaktif',
      },
      {
        name: 'Brand Tint',
        cssVar: '--brand-tint',
        hex: '#EFF6FF',
        role: 'Latar banner info Samsat & tombol sekunder brand',
        lightBorder: true,
      },
      {
        name: 'Accent Gold',
        cssVar: '--accent-gold',
        hex: '#FBBF24',
        role: 'Badge kanal QRIS BPD DIY & sorotan ikon CTA',
      },
      {
        name: 'Accent Gold Ink',
        cssVar: '--accent-gold-ink',
        hex: '#78350F',
        role: 'Teks kontras tinggi di atas emas / amber',
      },
    ],
  },
  {
    id: 'surface-ink',
    title: 'Surface, Ink & Border',
    description:
      'Permukaan terang Civic-Fintech agar nominal rupiah, QRIS, dan dokumen e-SKKP tetap tajam di bawah pencahayaan luar ruangan.',
    tokens: [
      {
        name: 'Surface Base',
        cssVar: '--surface-base',
        hex: '#F8FAFC',
        role: 'Canvas latar utama halaman aplikasi',
        lightBorder: true,
      },
      {
        name: 'Surface Card',
        cssVar: '--surface-card',
        hex: '#FFFFFF',
        role: 'Permukaan kartu konten, dialog, dan lembar e-SKKP',
        lightBorder: true,
      },
      {
        name: 'Surface Subtle',
        cssVar: '--surface-subtle',
        hex: '#F1F5F9',
        role: 'Toolbar sekunder, header tabel, dan hover netral',
        lightBorder: true,
      },
      {
        name: 'Ink Primary',
        cssVar: '--ink-primary',
        hex: '#0F172A',
        role: 'Judul, angka utama, dan teks pokok (WCAG AAA)',
      },
      {
        name: 'Ink Secondary',
        cssVar: '--ink-secondary',
        hex: '#475569',
        role: 'Deskripsi, sub-label, dan rincian transaksi (>= 4.5:1)',
      },
      {
        name: 'Ink Muted',
        cssVar: '--ink-muted',
        hex: '#59677A',
        role: 'Keterangan pendukung, timestamp, dan label metadata (>= 4.5:1 di atas Surface Subtle)',
      },
      {
        name: 'Border Default',
        cssVar: '--border-default',
        hex: '#E2E8F0',
        role: 'Garis pemisah halus kartu, tabel, dan kontainer',
        lightBorder: true,
      },
      {
        name: 'Border Strong',
        cssVar: '--border-strong',
        hex: '#CBD5E1',
        role: 'Batas lembar resmi e-SKKP & frame preview',
      },
      {
        name: 'Inspector BG',
        cssVar: '--inspector-bg',
        hex: '#020617',
        role: 'Pelat nomor kendaraan & terminal JSON Dev Inspector',
      },
    ],
  },
  {
    id: 'status',
    title: 'Semantik Status Pajak',
    description:
      'Pasangan warna status dan tint dengan kontras terjaga untuk tunggakan, periode berjalan/Samsat Lock, dan pelunasan sah.',
    tokens: [
      {
        name: 'Status Success',
        cssVar: '--status-success',
        hex: '#059669',
        role: 'LUNAS, Terverifikasi, & stempel SAH ELEKTRONIK',
      },
      {
        name: 'Success Tint',
        cssVar: '--status-success-tint',
        hex: '#ECFDF5',
        role: 'Latar badge lunas, alert sukses, & footer e-SKKP',
        lightBorder: true,
      },
      {
        name: 'Status Warning',
        cssVar: '--status-warning',
        hex: '#D97706',
        role: 'Periode berjalan, Samsat Lock 15m, & timer QRIS',
      },
      {
        name: 'Warning Tint',
        cssVar: '--status-warning-tint',
        hex: '#FFFBEB',
        role: 'Latar peringatan Samsat Lock & badge berjalan',
        lightBorder: true,
      },
      {
        name: 'Status Danger',
        cssVar: '--status-danger',
        hex: '#E11D48',
        role: 'Tunggakan, nominal denda, & pembatalan billing',
      },
      {
        name: 'Danger Tint',
        cssVar: '--status-danger-tint',
        hex: '#FFF1F2',
        role: 'Latar badge menunggak & tombol batal tint',
        lightBorder: true,
      },
    ],
  },
] as const

const TYPOGRAPHY_RAMP = [
  {
    role: 'Page Title',
    spec: '18px / 700 / lh 1.35',
    className: 'text-[1.125rem] font-bold leading-[1.35] tracking-[-0.02em] text-[var(--ink-primary)]',
    sample: 'Pajak Kendaraan Bermotor (PKB)',
  },
  {
    role: 'Section Heading',
    spec: '14px / 700 / lh 1.4',
    className: 'text-sm font-bold leading-[1.4] tracking-[-0.01em] text-[var(--ink-primary)]',
    sample: 'Daftar Kendaraan Terdaftar di Samsat DIY',
  },
  {
    role: 'Body Medium',
    spec: '13px / 500 / lh 1.5',
    className: 'text-[0.8125rem] font-medium leading-[1.5] text-[var(--ink-primary)]',
    sample: 'Pembayaran sekuensial FIFO memastikan tunggakan tahun 2025 dilunasi bersamaan dengan tahun berjalan.',
  },
  {
    role: 'Caption / Label',
    spec: '11px / 500 / lh 1.4',
    className: 'text-[0.6875rem] font-medium leading-[1.4] text-[var(--ink-secondary)]',
    sample: 'Balaikota Virtual Kota Yogyakarta · Bebas Biaya Admin Kanal JSS',
  },
  {
    role: 'Amount Hero',
    spec: '20px / 800 / lh 1.2 · tabular-nums',
    className: 'font-tabular text-[1.25rem] font-extrabold leading-[1.2] tracking-[-0.02em] text-[var(--brand-primary)]',
    sample: 'Rp 750.000',
  },
] as const

const INTER_WEIGHTS = [
  { weight: 400, label: '400 Regular', className: 'font-normal' },
  { weight: 500, label: '500 Medium', className: 'font-medium' },
  { weight: 600, label: '600 SemiBold', className: 'font-semibold' },
  { weight: 700, label: '700 Bold', className: 'font-bold' },
  { weight: 800, label: '800 ExtraBold', className: 'font-extrabold' },
  { weight: 900, label: '900 Black', className: 'font-black' },
] as const

interface FontTokenCopyItem {
  readonly token: string
  readonly copyValue: string
  readonly toastTitle: string
  readonly summary: string
  readonly detail: string
}

const FONT_TOKENS: readonly FontTokenCopyItem[] = [
  {
    token: '--font-sans',
    copyValue: 'var(--font-sans)',
    toastTitle: 'Token --font-sans tersalin',
    summary: 'Inter (single webfont)',
    detail: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  {
    token: '.font-tabular',
    copyValue: 'font-tabular',
    toastTitle: 'Kelas .font-tabular tersalin',
    summary: 'tnum + cv05 (tanpa slashed zero)',
    detail: 'font-family: var(--font-sans); font-variant-numeric: tabular-nums; font-feature-settings: "tnum" 1, "cv05" 1;',
  },
] as const

const TABULAR_SPECIMENS = [
  { label: 'Nominal Akumulasi', value: 'Rp 750.000', emphasis: 'text-lg font-extrabold tracking-[-0.02em] text-[var(--brand-primary)]' },
  { label: 'Nominal Berjalan', value: 'Rp 2.450.000', emphasis: 'text-lg font-extrabold tracking-[-0.02em] text-[var(--ink-primary)]' },
  { label: 'Nomor Polisi', value: 'AB 2481 XZ', emphasis: 'text-xs font-bold tracking-[0.06em] text-white bg-[var(--inspector-bg)] px-2.5 py-0.5 rounded-[var(--jss-radius-sm)]' },
  { label: 'NIK Tersamar (UU PDP)', value: '347101******0002', emphasis: 'text-sm font-semibold text-[var(--ink-primary)]' },
  { label: 'Kode Billing Samsat', value: 'BILL-DIY-9812', emphasis: 'text-sm font-bold text-[var(--brand-deep)]' },
  { label: 'NTPN Bank BPD DIY', value: 'NTPN-20261201-9812BPD', emphasis: 'text-xs font-bold text-[#065F46]' },
  { label: 'Countdown QRIS', value: '14:59', emphasis: 'text-base font-extrabold text-[var(--status-warning)]' },
] as const

const RADIUS_TOKENS = [
  {
    name: 'jss-sm',
    cssVar: '--jss-radius-sm',
    value: '0.5rem (8px)',
    usage: 'Pelat nomor hitam & tag ringkas',
    radiusClass: 'rounded-[var(--jss-radius-sm)]',
  },
  {
    name: 'jss-md',
    cssVar: '--jss-radius-md',
    value: '0.75rem (12px)',
    usage: 'Tombol CTA, banner alert, & sub-card',
    radiusClass: 'rounded-[var(--jss-radius-md)]',
  },
  {
    name: 'jss-lg',
    cssVar: '--jss-radius-lg',
    value: '1rem (16px)',
    usage: 'Kartu kendaraan, dialog, & lembar e-SKKP',
    radiusClass: 'rounded-[var(--jss-radius-lg)]',
  },
  {
    name: 'jss-xl',
    cssVar: '--jss-radius-xl',
    value: '1.25rem (20px)',
    usage: 'Frame grup utama & wadah besar',
    radiusClass: 'rounded-[var(--jss-radius-xl)]',
  },
  {
    name: 'jss-full',
    cssVar: '--jss-radius-full',
    value: '9999px',
    usage: 'Status pill badge semantik',
    radiusClass: 'rounded-full',
  },
] as const

const SPACING_STEPS = [
  { token: 'space-1', px: '4px', widthClass: 'w-1' },
  { token: 'space-2', px: '8px', widthClass: 'w-2' },
  { token: 'space-3', px: '12px', widthClass: 'w-3' },
  { token: 'space-4', px: '16px', widthClass: 'w-4' },
  { token: 'space-6', px: '24px', widthClass: 'w-6' },
  { token: 'space-8', px: '32px', widthClass: 'w-8' },
] as const

async function copyTokenValue(value: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value)
      return true
    } catch {
      // Fallback below
    }
  }

  if (typeof window === 'undefined' || typeof window.document === 'undefined') {
    return false
  }

  const textarea = window.document.createElement('textarea')
  textarea.value = value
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

function useCopyFeedback(durationMs = 1600) {
  const [copied, setCopied] = React.useState(false)
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const triggerCopy = React.useCallback(
    async (value: string, title: string, description: string) => {
      const ok = await copyTokenValue(value)
      if (!ok) {
        toast.error('Tidak dapat menyalin token ke papan klip', {
          description: `Salin manual: ${value}`,
          duration: 2400,
        })
        return
      }
      setCopied(true)
      toast.success(title, {
        description,
        duration: 2400,
      })
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
      timerRef.current = window.setTimeout(() => setCopied(false), durationMs)
    },
    [durationMs]
  )

  return { copied, triggerCopy }
}

function FontTokenCopyButton({ item }: { item: FontTokenCopyItem }) {
  const { copied, triggerCopy } = useCopyFeedback()

  return (
    <button
      type="button"
      onClick={() => void triggerCopy(item.copyValue, item.toastTitle, item.detail)}
      className="group inline-flex min-h-11 sm:min-h-9 items-center gap-2 rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-base)] px-3 py-1.5 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-subtle)]"
      title={`Salin ${item.copyValue}`}
    >
      <span className="font-tabular text-xs font-bold text-[var(--brand-deep)]">
        {item.token}
      </span>
      <span className="text-[11px] font-medium text-[var(--ink-secondary)]">
        {item.summary}
      </span>
      <span className="inline-flex shrink-0 items-center text-[var(--ink-muted)] group-hover:text-[var(--brand-primary)]">
        {copied ? (
          <Check className="size-3.5 text-[var(--status-success)]" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5" aria-hidden="true" />
        )}
      </span>
    </button>
  )
}

function ColorSwatchButton({ token }: { token: ColorSwatchToken }) {
  const { copied, triggerCopy } = useCopyFeedback()

  const handleCopy = () => {
    const cssText = `var(${token.cssVar})`
    void triggerCopy(cssText, `Token ${token.cssVar} tersalin`, `${cssText} (${token.hex})`)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="group min-w-0 flex items-start gap-3 rounded-[var(--jss-radius-md)] border border-[var(--border-default)] bg-[var(--surface-card)] p-3 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-base)] min-h-11"
      title={`Salin var(${token.cssVar})`}
    >
      <span
        className={cn(
          'mt-0.5 size-10 shrink-0 rounded-[var(--jss-radius-sm)]',
          token.lightBorder && 'border border-[var(--border-default)]'
        )}
        style={{ backgroundColor: `var(${token.cssVar})` }}
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-bold text-[var(--ink-primary)]">
            {token.name}
          </span>
          <span className="inline-flex shrink-0 items-center text-[var(--ink-muted)] group-hover:text-[var(--brand-primary)]">
            {copied ? (
              <Check className="size-3.5 text-[var(--status-success)]" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
          </span>
        </span>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-tabular text-[11px] font-semibold">
          <span className="text-[var(--brand-deep)]">{token.cssVar}</span>
          <span className="text-[var(--ink-muted)]">{token.hex}</span>
        </span>
        <span className="block text-[11px] leading-snug text-[var(--ink-secondary)]">
          {token.role}
        </span>
      </span>
    </button>
  )
}

export function FoundationTokensSection() {
  return (
    <section
      aria-labelledby="ds-foundations-heading"
      className="min-w-0 space-y-8"
    >
      <div className="min-w-0 space-y-1">
        <h2
          id="ds-foundations-heading"
          className="text-lg font-bold tracking-[-0.02em] text-[var(--ink-primary)]"
        >
          Fondasi Token &amp; Aset Resmi JSS Civic-Fintech
        </h2>
        <p className="max-w-[70ch] text-[13px] leading-relaxed text-[var(--ink-secondary)]">
          Seluruh warna, tipografi, bentuk, bayangan, dan aset brand resmi didefinisikan tunggal di{' '}
          <span className="font-tabular text-xs font-semibold text-[var(--ink-primary)]">
            src/index.css
          </span>{' '}
          dan{' '}
          <span className="font-tabular text-xs font-semibold text-[var(--ink-primary)]">
            src/assets/brand.ts
          </span>
          . Klik swatch warna atau token tipografi untuk menyalin variabel CSS.
        </p>
      </div>

      {/* 1. Color Swatches */}
      <div className="min-w-0 space-y-5 rounded-[var(--jss-radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] p-4 sm:p-6">
        <div className="min-w-0 space-y-1">
          <h3 className="text-sm font-bold text-[var(--ink-primary)]">
            Palet Warna Semantik
          </h3>
          <p className="text-xs text-[var(--ink-secondary)]">
            Gunakan token semantik agar rasio kontras WCAG AA (&gt;= 4.5:1) tetap konsisten di seluruh 6 layar transaksi.
          </p>
        </div>

        <div className="space-y-6">
          {COLOR_TOKEN_GROUPS.map((group) => (
            <div key={group.id} className="min-w-0 space-y-2.5">
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-[var(--ink-primary)]">
                  {group.title}
                </h4>
                <p className="text-xs text-[var(--ink-secondary)]">
                  {group.description}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {group.tokens.map((token) => (
                  <ColorSwatchButton key={token.cssVar} token={token} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Brand Gradients */}
        <div className="min-w-0 space-y-2.5 border-t border-[var(--border-default)] pt-5">
          <h4 className="text-xs font-bold text-[var(--ink-primary)]">
            Gradien Resmi Header &amp; CTA
          </h4>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0 rounded-[var(--jss-radius-md)] p-4 text-white jss-gradient-header">
              <div className="text-xs font-bold">App Header Gradient</div>
              <div className="mt-1 font-tabular text-[11px] text-white/90">
                --brand-gradient · #073A74 -&gt; #0A4F9D -&gt; #0D63C4
              </div>
            </div>
            <div className="min-w-0 rounded-[var(--jss-radius-md)] p-4 text-white jss-gradient-cta jss-brand-elevation">
              <div className="text-xs font-bold">Primary CTA Gradient</div>
              <div className="mt-1 font-tabular text-[11px] text-white/90">
                --brand-cta-gradient · #0A4F9D -&gt; #073A74
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Typography Ramp */}
      <div className="min-w-0 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 rounded-[var(--jss-radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] p-4 sm:p-6 lg:col-span-7">
          <div className="min-w-0 space-y-1">
            <h3 className="text-sm font-bold text-[var(--ink-primary)]">
              Tipografi Utama: Inter
            </h3>
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              Arsitektur satu webfont tunggal (<span className="font-tabular font-semibold text-[var(--ink-primary)]">--font-sans</span>) untuk seluruh label, judul layar, instruksi warga, tombol aksi, dan nominal transaksi.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {FONT_TOKENS.map((item) => (
              <FontTokenCopyButton key={item.token} item={item} />
            ))}
          </div>

          <div className="divide-y divide-[var(--border-default)]">
            {TYPOGRAPHY_RAMP.map((item) => (
              <div
                key={item.role}
                className="min-w-0 py-3 first:pt-0 last:pb-0 space-y-1"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold text-[var(--brand-deep)]">{item.role}</span>
                  <span className="font-tabular text-[var(--ink-muted)]">{item.spec}</span>
                </div>
                <p className={item.className}>
                  {item.sample}
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-3 border-t border-[var(--border-default)] pt-4">
            <div className="flex flex-wrap gap-2">
              {INTER_WEIGHTS.map((w) => (
                <span
                  key={w.weight}
                  className={cn(
                    'rounded-[var(--jss-radius-sm)] bg-[var(--surface-subtle)] px-2.5 py-1 text-xs text-[var(--ink-primary)]',
                    w.className
                  )}
                >
                  {w.label}
                </span>
              ))}
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--ink-secondary)]">
              Catatan Dev: <span className="font-tabular font-semibold text-[var(--ink-primary)]">--font-mono</span> menggunakan fallback sistem OS (<span className="font-mono text-[var(--ink-primary)]">ui-monospace</span>) khusus untuk blok kode SQL DDL (<span className="font-tabular">#/erd/data</span>) dan JSON <span className="font-tabular">&lt;pre&gt;</span> (<span className="font-tabular">DevInspectorSheet</span>) tanpa mengunduh webfont kedua.
            </p>
          </div>
        </div>

        <div className="min-w-0 space-y-4 rounded-[var(--jss-radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] p-4 sm:p-6 lg:col-span-5">
          <div className="min-w-0 space-y-1">
            <h3 className="text-sm font-bold text-[var(--ink-primary)]">
              Angka &amp; Pengenal Tabular: Inter (tabular-nums)
            </h3>
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
              Font tunggal <span className="font-semibold text-[var(--ink-primary)]">Inter</span> dengan kelas{' '}
              <span className="font-tabular font-semibold text-[var(--ink-primary)]">
                .font-tabular
              </span>{' '}
              (<span className="font-tabular font-semibold text-[var(--ink-primary)]">tabular-nums</span>, fitur OpenType{' '}
              <span className="font-tabular font-semibold text-[var(--ink-primary)]">tnum</span> &amp;{' '}
              <span className="font-tabular font-semibold text-[var(--ink-primary)]">cv05</span> tanpa <em>slashed zero</em>) wajib untuk nominal rupiah, nopol, NIK tersamar, kode billing, NTPN, dan countdown.
            </p>
          </div>

          <dl className="divide-y divide-[var(--border-default)]">
            {TABULAR_SPECIMENS.map((item) => (
              <div
                key={item.label}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
              >
                <dt className="text-xs font-medium text-[var(--ink-secondary)]">
                  {item.label}
                </dt>
                <dd className={cn('font-tabular', item.emphasis)}>
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="border-t border-[var(--border-default)] pt-3.5 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
            <div className="font-semibold text-[var(--ink-primary)]">Aturan OpenType .font-tabular</div>
            <div className="mt-1 font-tabular text-[var(--ink-secondary)]">
              font-variant-numeric: tabular-nums; font-feature-settings: &quot;tnum&quot; 1, &quot;cv05&quot; 1;
            </div>
          </div>
        </div>
      </div>

      {/* 3. Radius, Spacing & Elevation Scale */}
      <div className="min-w-0 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 rounded-[var(--jss-radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] p-4 sm:p-6 lg:col-span-7">
          <div className="min-w-0 space-y-1">
            <h3 className="text-sm font-bold text-[var(--ink-primary)]">
              Skala Radius &amp; Bentuk
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              Radius konsisten antara 8px sampai 20px untuk permukaan kartu serta pill penuh khusus badge status.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {RADIUS_TOKENS.map((item) => (
              <div
                key={item.cssVar}
                className="flex items-center gap-3 rounded-[var(--jss-radius-md)] bg-[var(--surface-base)] p-3"
              >
                <div
                  className={cn(
                    'size-11 shrink-0 border-2 border-[var(--brand-primary)] bg-[var(--surface-card)]',
                    item.radiusClass
                  )}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-tabular text-xs font-bold text-[var(--ink-primary)]">
                      {item.cssVar}
                    </span>
                  </div>
                  <div className="font-tabular text-[11px] text-[var(--brand-deep)]">
                    {item.value}
                  </div>
                  <div className="text-[11px] text-[var(--ink-secondary)]">
                    {item.usage}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="min-w-0 space-y-5 rounded-[var(--jss-radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] p-4 sm:p-6 lg:col-span-5">
          <div className="min-w-0 space-y-1">
            <h3 className="text-sm font-bold text-[var(--ink-primary)]">
              Elevasi &amp; Ritme Spasi
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              Deklarasikan elevasi sekali per elemen: garis batas 1px atau bayangan lembut tanpa tumpukan kartu bersarang.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-[var(--jss-radius-md)] bg-[var(--surface-base)] p-3.5 jss-card-elevation">
              <div className="text-xs font-bold text-[var(--ink-primary)]">
                Card Elevation
              </div>
              <div className="mt-0.5 font-tabular text-[11px] text-[var(--ink-secondary)]">
                var(--jss-shadow-card)
              </div>
            </div>
            <div className="rounded-[var(--jss-radius-md)] p-3.5 text-white jss-gradient-cta jss-brand-elevation">
              <div className="text-xs font-bold">Brand CTA Elevation</div>
              <div className="mt-0.5 font-tabular text-[11px] text-white/90">
                var(--jss-shadow-brand)
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-[var(--border-default)] pt-4">
            <div className="text-xs font-bold text-[var(--ink-primary)]">
              Skala Spasi 4px Base
            </div>
            <div className="space-y-1.5">
              {SPACING_STEPS.map((step) => (
                <div key={step.token} className="flex items-center gap-3">
                  <span className="w-16 shrink-0 font-tabular text-[11px] text-[var(--ink-secondary)]">
                    {step.token}
                  </span>
                  <span
                    className={cn(
                      'h-2.5 rounded-full bg-[var(--brand-primary)]',
                      step.widthClass
                    )}
                    aria-hidden="true"
                  />
                  <span className="font-tabular text-[11px] font-semibold text-[var(--ink-primary)]">
                    {step.px}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-[var(--jss-radius-sm)] border border-[var(--border-default)] bg-[var(--surface-base)] px-3 py-2 text-[11px] text-[var(--ink-secondary)]">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="font-semibold text-[var(--ink-primary)]">
                  Page Padding (Semua Halaman)
                </span>
                <span className="font-tabular font-medium text-[var(--brand-primary)]">
                  --jss-page-px / --jss-page-py
                </span>
              </div>
              <p className="mt-1 font-tabular text-[11px] text-[var(--ink-muted)]">
                Inline: 16px (mobile) → 24px (sm) → 32px (lg) · Block: 20px → 28px → 32px
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Official Brand Assets */}
      <div className="min-w-0 space-y-4 rounded-[var(--jss-radius-lg)] border border-[var(--border-default)] bg-[var(--surface-card)] p-4 sm:p-6">
        <div className="min-w-0 space-y-1">
          <h3 className="text-sm font-bold text-[var(--ink-primary)]">
            Aset Brand Resmi Pemda DIY &amp; Bank BPD DIY
          </h3>
          <p className="text-xs text-[var(--ink-secondary)]">
            Diimpor satu kali sebagai static module URL dari{' '}
            <span className="font-tabular font-semibold text-[var(--ink-primary)]">
              @/assets/brand
            </span>{' '}
            (tidak pernah di-inline ulang ke JSX) agar browser meng-cache sekali.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Pemda DIY Emblem */}
          <div className="min-w-0 space-y-3 rounded-[var(--jss-radius-md)] bg-[var(--surface-base)] p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[var(--jss-radius-md)] bg-[var(--surface-card)] p-2">
                <img
                  src={pemdaEmblemUrl}
                  alt={BRAND_ASSETS.pemdaDiy.alt}
                  width={BRAND_ASSETS.pemdaDiy.width}
                  height={BRAND_ASSETS.pemdaDiy.height}
                  loading="lazy"
                  decoding="async"
                  className={BRAND_ASSETS.pemdaDiy.dimensions.showcase}
                />
              </div>
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[var(--jss-radius-md)] p-2 jss-gradient-header">
                <img
                  src={pemdaEmblemUrl}
                  alt={`${BRAND_ASSETS.pemdaDiy.alt} pada latar gradien JSS`}
                  width={BRAND_ASSETS.pemdaDiy.width}
                  height={BRAND_ASSETS.pemdaDiy.height}
                  loading="lazy"
                  decoding="async"
                  className={BRAND_ASSETS.pemdaDiy.dimensions.documentHeader}
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-xs font-bold text-[var(--ink-primary)]">
                  Pemda-DIY-Emblem.svg
                </div>
                <div className="font-tabular text-[11px] text-[var(--brand-deep)]">
                  pemdaEmblemUrl · rasio {BRAND_ASSETS.pemdaDiy.aspectRatio}
                </div>
                <div className="font-tabular text-[11px] text-[var(--ink-muted)]">
                  header: h-7 · kop e-SKKP: h-14
                </div>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--ink-secondary)]">
              {BRAND_ASSETS.pemdaDiy.optimizationNote}
            </p>
          </div>

          {/* Bank BPD DIY Logo */}
          <div className="min-w-0 space-y-3 rounded-[var(--jss-radius-md)] bg-[var(--surface-base)] p-4">
            <div className="flex flex-col gap-3">
              <div className="flex min-h-20 flex-wrap items-center gap-4 rounded-[var(--jss-radius-md)] bg-[var(--surface-card)] px-4 py-3">
                <img
                  src={bankBpdDiyUrl}
                  alt={BRAND_ASSETS.bankBpdDiy.alt}
                  width={BRAND_ASSETS.bankBpdDiy.width}
                  height={BRAND_ASSETS.bankBpdDiy.height}
                  loading="eager"
                  decoding="async"
                  className={BRAND_ASSETS.bankBpdDiy.dimensions.showcase}
                />
                <span className="h-5 w-px bg-[var(--border-default)]" aria-hidden="true" />
                <img
                  src={bankBpdDiyUrl}
                  alt={`${BRAND_ASSETS.bankBpdDiy.alt} ukuran badge mitra`}
                  width={BRAND_ASSETS.bankBpdDiy.width}
                  height={BRAND_ASSETS.bankBpdDiy.height}
                  loading="eager"
                  decoding="async"
                  className={BRAND_ASSETS.bankBpdDiy.dimensions.partnerBadge}
                />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="text-xs font-bold text-[var(--ink-primary)]">
                  Bank-BPD-DIY.svg
                </div>
                <div className="font-tabular text-[11px] text-[var(--brand-deep)]">
                  bankBpdDiyUrl · rasio {BRAND_ASSETS.bankBpdDiy.aspectRatio}
                </div>
                <p className="text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                  {BRAND_ASSETS.bankBpdDiy.optimizationNote}
                </p>
              </div>
            </div>
          </div>

          {/* Hero Promo 3D Mascot */}
          <div className="min-w-0 space-y-3 rounded-[var(--jss-radius-md)] bg-[var(--surface-base)] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-20 w-20 shrink-0 items-end justify-center overflow-hidden rounded-[var(--jss-radius-md)] jss-gradient-cta px-2 pt-2">
                <img
                  src={heroMascotUrl}
                  alt={BRAND_ASSETS.heroMascot.alt}
                  width={BRAND_ASSETS.heroMascot.width}
                  height={BRAND_ASSETS.heroMascot.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-auto object-contain object-bottom select-none"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-xs font-bold text-[var(--ink-primary)]">
                  hero-mascot-pkb.png
                </div>
                <div className="font-tabular text-[11px] text-[var(--brand-deep)]">
                  heroMascotUrl · {BRAND_ASSETS.heroMascot.width}x{BRAND_ASSETS.heroMascot.height}
                </div>
                <div className="font-tabular text-[11px] text-[var(--ink-muted)]">
                  card-var8 beranda
                </div>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--ink-secondary)]">
              {BRAND_ASSETS.heroMascot.optimizationNote}
            </p>
          </div>

          {/* QRIS Standar Nasional Logo */}
          <div className="min-w-0 space-y-3 rounded-[var(--jss-radius-md)] bg-[var(--surface-base)] p-4">
            <div className="flex flex-col gap-3">
              <div className="flex min-h-20 items-center justify-center rounded-[var(--jss-radius-md)] bg-[var(--surface-card)] px-4 py-3">
                <img
                  src={qrisLogoUrl}
                  alt={BRAND_ASSETS.qris.alt}
                  width={BRAND_ASSETS.qris.width}
                  height={BRAND_ASSETS.qris.height}
                  loading="eager"
                  decoding="async"
                  className={BRAND_ASSETS.qris.dimensions.showcase}
                />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="text-xs font-bold text-[var(--ink-primary)]">
                  qris-standar-nasional.png
                </div>
                <div className="font-tabular text-[11px] text-[var(--brand-deep)]">
                  qrisLogoUrl · rasio {BRAND_ASSETS.qris.aspectRatio}
                </div>
                <p className="text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                  {BRAND_ASSETS.qris.optimizationNote}
                </p>
              </div>
            </div>
          </div>

          {/* GPN Pure Vector Logo */}
          <div className="min-w-0 space-y-3 rounded-[var(--jss-radius-md)] bg-[var(--surface-base)] p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[var(--jss-radius-md)] bg-[var(--surface-card)] p-2">
                <img
                  src={gpnLogoUrl}
                  alt={BRAND_ASSETS.gpn.alt}
                  width={BRAND_ASSETS.gpn.width}
                  height={BRAND_ASSETS.gpn.height}
                  loading="eager"
                  decoding="async"
                  className={BRAND_ASSETS.gpn.dimensions.showcase}
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-xs font-bold text-[var(--ink-primary)]">
                  gpn-logo.svg
                </div>
                <div className="font-tabular text-[11px] text-[var(--brand-deep)]">
                  gpnLogoUrl · rasio {BRAND_ASSETS.gpn.aspectRatio}
                </div>
                <div className="font-tabular text-[11px] text-[var(--ink-muted)]">
                  header kanan card-var6
                </div>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--ink-secondary)]">
              {BRAND_ASSETS.gpn.optimizationNote}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
