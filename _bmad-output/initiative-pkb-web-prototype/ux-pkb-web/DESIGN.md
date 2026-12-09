---
name: JSS PKB Civic-Fintech
description: Identitas visual mobile-first dan desktop adaptif untuk layanan Pajak Kendaraan Bermotor (PKB) Jogja Smart Service menggunakan komponen resmi ReUI (base-nova).
colors:
  surface-base: '#F8FAFC'
  surface-card: '#FFFFFF'
  surface-subtle: '#F1F5F9'
  ink-primary: '#0F172A'
  ink-secondary: '#475569'
  ink-muted: '#64748B'
  brand-primary: '#0A4F9D'
  brand-deep: '#073A74'
  brand-bright: '#0D63C4'
  brand-tint: '#EFF6FF'
  accent-gold: '#FBBF24'
  accent-gold-ink: '#78350F'
  status-success: '#059669'
  status-success-tint: '#ECFDF5'
  status-warning: '#D97706'
  status-warning-tint: '#FFFBEB'
  status-danger: '#E11D48'
  status-danger-tint: '#FFF1F2'
  border-default: '#E2E8F0'
  border-strong: '#CBD5E1'
  inspector-bg: '#020617'
  inspector-ink: '#E2E8F0'
typography:
  sans:
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
  tabular:
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontVariantNumeric: 'tabular-nums'
    fontFeatureSettings: '"tnum" 1, "cv05" 1'
  mono-dev:
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
  page-title:
    fontSize: '1.125rem'
    fontWeight: '700'
    lineHeight: '1.35'
  section-heading:
    fontSize: '0.875rem'
    fontWeight: '700'
    lineHeight: '1.4'
  body:
    fontSize: '0.8125rem'
    fontWeight: '500'
    lineHeight: '1.5'
  caption:
    fontSize: '0.6875rem'
    fontWeight: '500'
    lineHeight: '1.4'
  amount-hero:
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    fontVariantNumeric: 'tabular-nums'
    fontFeatureSettings: '"tnum" 1, "cv05" 1'
    fontSize: '1.25rem'
    fontWeight: '800'
    lineHeight: '1.2'
rounded:
  sm: '0.5rem'
  md: '0.75rem'
  lg: '1rem'
  xl: '1.25rem'
  full: '9999px'
spacing:
  '1': '0.25rem'
  '2': '0.5rem'
  '3': '0.75rem'
  '4': '1rem'
  '5': '1.25rem'
  '6': '1.5rem'
  '8': '2rem'
  page-x-mobile: '1rem'
  page-x-desktop: '1.5rem'
components:
  app-header:
    background: 'linear-gradient(135deg, {colors.brand-deep} 0%, {colors.brand-primary} 55%, {colors.brand-bright} 100%)'
    foreground: '{colors.surface-card}'
  vehicle-card:
    background: '{colors.surface-card}'
    border: '{colors.border-default}'
    radius: '{rounded.lg}'
  plate-badge:
    background: '#020617'
    foreground: '{colors.surface-card}'
    radius: '{rounded.sm}'
    font: '{typography.tabular}'
  cta-primary:
    background: '{colors.brand-primary}'
    foreground: '{colors.surface-card}'
    radius: '{rounded.lg}'
  eskkp-paper:
    background: '{colors.surface-card}'
    border: '{colors.border-strong}'
    radius: '{rounded.lg}'
  inspector-sheet:
    background: '{colors.surface-card}'
    terminalBackground: '{colors.inspector-bg}'
    terminalInk: '{colors.inspector-ink}'
---

## Brand & Style

Postur visual **JSS Civic-Fintech** memadukan kewibawaan dokumen pemerintahan Pemda D.I. Yogyakarta dengan kejelasan aplikasi pembayaran digital modern. Permukaan terang dan bersih memaksimalkan keterbacaan nominal rupiah, status tunggakan, kode QRIS Bank BPD DIY, dan dokumen hukum e-SKKP di bawah kondisi pencahayaan luar ruangan pada ponsel warga.

## Colors

Seluruh token warna diturunkan ke CSS variables Tailwind v4 (`@theme inline` & `:root`) di atas `base-nova`:

- **Canvas & Permukaan (`{colors.surface-base}`, `{colors.surface-card}`):** Latar halaman abu-abu dingin `#F8FAFC` memberi kontras halus agar kartu putih `#FFFFFF` memiliki pemisahan visual yang rapi tanpa bayangan berat.
- **Identitas Biru JSS (`{colors.brand-deep}`, `{colors.brand-primary}`, `{colors.brand-bright}`):** Gradien `#073A74` → `#0A4F9D` → `#0D63C4` khusus untuk top bar layanan dan tombol CTA utama pembayaran; jangan digunakan sebagai latar blok teks panjang.
- **Aksen Resmi (`{colors.accent-gold}`):** Emas `#FBBF24` terbatas untuk lencana saluran QRIS BPD DIY dan sorotan ikon di dalam tombol aksi utama.
- **Semantik Status Pajak:**
  - **Tertunggak / Denda (`{colors.status-danger}` on `{colors.status-danger-tint}`):** Rose `#E11D48` di atas `#FFF1F2` untuk badge `Menunggak`, nominal denda, serta konfirmasi pembatalan billing.
  - **Periode Berjalan / Timer (`{colors.status-warning}` on `{colors.status-warning-tint}`):** Amber `#D97706` di atas `#FFFBEB` untuk status periode aktif, kotak peringatan Samsat Lock 15 menit, dan timer countdown QRIS.
  - **Lunas / Sah (`{colors.status-success}` on `{colors.status-success-tint}`):** Emerald `#059669` di atas `#ECFDF5` untuk status `LUNAS`, layar sukses pembayaran, dan lencana `SAH ELEKTRONIK` pada e-SKKP.
- **Kontras Aksesibilitas:** Seluruh teks isi (`{colors.ink-primary}` `#0F172A` dan `{colors.ink-secondary}` `#475569`) di atas kartu putih memenuhi rasio kontras minimum WCAG AA (`>= 4.5:1`).

## Typography

- **Single Web Font (`{typography.sans}`):** `Inter` (bobot `400`, `500`, `600`, `700`, `800`, `900`) digunakan secara tunggal untuk seluruh UI warga dan `#/design-system` (label, judul, narasi, tombol, lencana `BPD`/`QRIS`/`DIY`, dan total cetak) tanpa memuat web font kedua.
- **Tabular Numerals & IDs (`{typography.tabular}`, `.font-tabular` / alias `.font-mono-tabular`):** Menggunakan `Inter` dengan `font-variant-numeric: tabular-nums` dan fitur OpenType `"tnum" 1, "cv05" 1` (tanpa *slashed zero*) untuk seluruh nominal Rupiah, nomor polisi, NIK *masked*, kode billing (`BILL-DIY-...`), NTPN, dan timer hitung mundur QRIS.
- **Dev-Only System Monospace (`{typography.mono-dev}`, `--font-mono`):** Cadangan monospace bawaan OS (`ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`) tanpa web font eksternal, khusus untuk blok kode pengembang (`#/erd/data` SQL DDL dan terminal JSON `<pre>` di `DevInspectorSheet`).

## Layout & Spacing

Menggunakan skala ruang `4 / 8 / 12 / 16 / 24 / 32 px` berbasis style compact **`base-nova`**:

- **Mobile (`< 768px`):** Satu kolom penuh (`padding-inline: {spacing.page-x-mobile}`, `gap: {spacing.4}`) dengan tombol aksi utama mudah dijangkau ibu jari.
- **Desktop (`>= 768px`):** Container utama `max-w-5xl` (`padding-inline: {spacing.page-x-desktop}`); layar daftar kendaraan & rincian tagihan memanfaatkan grid 2 kolom (`12-col` / `2-col` proporsional), sementara layar fokus pembayaran (QRIS, Sukses, dan e-SKKP) dibatasi `max-w-lg` terpusat agar proporsi kartu QRIS dan surat e-SKKP tetap ringkas dan nyaman dibaca.

## Elevation & Depth

Menggunakan pendekatan *subtle hairline border* (`{colors.border-default}`) yang dipadukan dengan bayangan lembut (`0 4px 20px -2px rgba(15, 23, 42, 0.06)`) untuk kartu utama. Komponen modal (`AlertDialog`, `Dialog`), drawer (`Sheet`), dan kertas e-SKKP menggunakan batas tegas dan backdrop blur ringan agar hierarki fokus jelas.

## Shapes

- **Kartu & Panel Utama:** `{rounded.lg}` (`16px` / `rounded-2xl`) memberi kesan ramah dan modern.
- **Tombol Utama & Sub-Card:** `{rounded.md}` (`12px` / `rounded-xl`).
- **Pelat Nomor Indonesia & Tag:** `{rounded.sm}` (`8px`) untuk pelat nomor hitam (`#020617`), serta `{rounded.full}` (`9999px`) khusus untuk status pill `Badge`.

## Components

Seluruh komponen antarmuka dipetakan langsung ke registry resmi **ReUI (`@reui`, style `base-nova`)**:

- **AppHeaderBar:** Top bar penuh berbasis gradien JSS, tombol kembali (`Button` ghost), logo Pemda DIY ([Pemda-DIY-Emblem.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Pemda-DIY-Emblem.svg)), judul layar dinamis, dan `Badge` kanal pembayaran.
- **ProfileSummaryCard (`@reui/c-card-*` + `Avatar`):** Kartu ringkas identitas Wajib Pajak (`RADEN MAS DANANG P.`, NIK *masked* `347101******0002`, `Badge` `Terverifikasi`).
- **SystemNoticeAlert (`@reui/alert`):** Banner informasi sinkronisasi Samsat DIY (varian info biru) dan kotak perlindungan Samsat Lock 15 menit (varian warning amber).
- **VehicleCard (`@reui/c-card-*` + `@reui/badge`):** Kartu kendaraan interaktif dengan pelat nomor `Inter tabular-nums` berlatar hitam, status pill `Badge` (Menunggak / Periode Berjalan / Lunas), total tagihan, dan indikator aksi.
- **TaxYearFrame & Card (`@reui/frame` + `@reui/c-card-*`):** Pemisah tegas antara grup atas (*Tagihan Belum Terbayar — FIFO*) dan grup bawah (*Riwayat Pembayaran Lunas — Arsip e-SKKP*), lengkap dengan panel ringkasan Total Akumulasi.
- **BillingBreakdownTable (`@reui/c-table-*`):** Tabel rincian PKB Pokok, SWDKLLJ, PNBP, Denda, dan Total Pelunasan yang digunakan baik pada Layar 3 maupun di dalam dokumen e-SKKP.
- **QrisPaymentCard (`@reui/c-card-*` + `qrcode.react`):** Kartu standar ASPI menampilkan logo [Bank-BPD-DIY.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Bank-BPD-DIY.svg), NMID, merchant `SAMSAT PROVINSI DIY`, QR SVG ber-badge tengah BPD, nominal besar, kode billing, dan timer countdown.
- **EskkpDocumentSheet (`@reui/c-card-*` + `@reui/badge`):** Lembar dokumen resmi digital dengan kop Pemda DIY ([Pemda-DIY-Emblem.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Pemda-DIY-Emblem.svg)), watermark samar (`opacity-[0.04]`), tabel rincian, NTPN bank, dan QR verifikasi.
- **ConfirmationAlertDialog (`@reui/c-alert-dialog-*`):** Modal konfirmasi keluar ke Beranda JSS, konfirmasi pembatalan billing (`CANCELLED`), dan dialog status `EXPIRED` — menggantikan seluruh `alert()`/`confirm()` browser.
- **FeedbackSonnerToast (`@reui/c-sonner-*`):** Toast non-blocking untuk notifikasi keluar JSS, hasil Cek Status belum bayar, unduh PDF e-SKKP, dan salin/bagikan dokumen.
- **SeamlessInspectorTrigger & DevInspectorSheet (`@reui/c-sheet-*` + `@reui/c-tabs-*` + `@reui/stepper` + `@reui/timeline`):** Pemicu footer ber-kontras rendah (`Dev/API Inspector`) yang membuka side-drawer `Sheet` berisi status state machine, terminal log JSON payload, alur 6 langkah interaktif, tombol simulasi/reset, serta satu-satunya tombol UI pembuka halaman dev `#/design-system`.
- **DesignSystemScreen (`FoundationTokensSection` & `VariantShowcaseCard`):** Halaman terpisah khusus tim developer/designer (`#/design-system`) yang merender token fondasi (warna, tipografi, radius, spasi, SVG aset resmi) dan seluruh varian komponen terdaftar dari `src/components/ds/` lengkap dengan badge `Copy Variant ID` dan toggle lebar preview `390px` vs `Full Width`.

### Katalog Variant ID Terdaftar (`src/components/ds/`)

| Variant ID | Nama Komponen | Basis `@reui` (`base-nova`) | Lokasi Penggunaan |
|---|---|---|---|
| `card-var1` | Vehicle Action Card | `Card` + `@reui/badge` | Layar 1 (Beranda mode `compact`), `/daftar-kendaraan` (badge lengkap), & `#/design-system` |
| `card-var2` | Citizen Profile Summary Card | `Card` + `Avatar` + `@reui/badge` | `/daftar-kendaraan`, `dialog-var4` (Avatar Beranda), & `#/design-system` |
| `card-var3` | Tax Year Unpaid Card (FIFO) | `@reui/frame` + `Card` + `@reui/badge` | Layar 2 & `#/design-system` |
| `card-var4` | Paid Archive History Card | `Card` + `@reui/badge` + `Button` | Layar 2 & `#/design-system` |
| `card-var5` | Highlight Accumulation / Total Box | `Card` (tint Amber/Blue) | Layar 2, Layar 3 & `#/design-system` |
| `card-var6` | QRIS Payment & e-SKKP Paper Card | `Card` + `QRCodeSVG` | Layar 4, Layar 6 & `#/design-system` |
| `card-var7` | Homepage Quick Action Menu Card | `Card` (tile adaptif mobile-first) | Layar 1 (Beranda: `Tagihan`, `Riwayat`, `Kendaraan`, `Panduan`) & `#/design-system` |
| `card-var8` | Homepage Promo Hero Banner Card | `Card` (`jss-gradient-cta` + maskot 3D) | Layar 1 (Beranda) & `#/design-system` |
| `btn-var1` | JSS Primary Gradient CTA | `Button` | Layar 2, 3, 5, 6 & `#/design-system` |
| `btn-var2` | Secondary / Neutral Action | `Button` (outline/secondary) | Layar 2, 4, 5, 6 & `#/design-system` |
| `btn-var3` | Destructive / Cancel Action | `Button` (rose tint/destructive) | Layar 4, Dialog & `#/design-system` |
| `input-var1` | Vehicle Search Input | `Input` (`base-nova`) | Layar 1 (Beranda) & `#/design-system` |
| `badge-var1..4` | Semantic Pill Badges (Info, Danger, Warning, Success) | `@reui/badge` | Semua Layar & `#/design-system` |
| `alert-var1..3` | System Notice Alerts (Info, Lock Warning, Paid Success) | `@reui/alert` | Layar 1, 2, 3 & `#/design-system` |
| `table-var1..2` | Financial Breakdown Table (Summary & Official e-SKKP) | `Table` | Layar 3, Layar 6 & `#/design-system` |
| `dialog-var1..5` | AlertDialog & Dialog (Konfirmasi, Bagikan, Notifikasi, Profil, Panduan) | `AlertDialog`, `Dialog` | Layar 1, `/daftar-kendaraan`, Layar 4, Layar 6 & `#/design-system` |

## Do's and Don'ts

| Do | Don't |
|---|---|
| Gunakan token warna semantik dan komponen dari registry resmi `@reui` (`base-nova`) melalui `src/components/ds/` | Membuat tombol, modal, atau badge custom ad-hoc di luar `src/components/ds/` dan `@reui` |
| Lakukan setiap perubahan komponen halaman front-office lewat `src/components/ds/` (`<category>-var<n>`) | Meng-override styling komponen secara lokal/inline di file halaman front-office (`src/features/pkb/`) |
| Tempatkan akses UI halaman `#/design-system` hanya di dalam `DevInspectorSheet` | Menaruh tautan atau tombol Design System di header maupun footer front-office warga |
| Gunakan `Inter` dengan `.font-tabular` (`tabular-nums`, `"tnum" 1, "cv05" 1`) pada semua nominal, nopol, NIK *masked*, billing ID, NTPN, dan timer | Memuat web font kedua atau menampilkan angka rupiah/timer tanpa `tabular-nums` |
| Pastikan logo [Pemda-DIY-Emblem.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Pemda-DIY-Emblem.svg) di-load optimal (`loading="lazy"` / dioptimasi ukuran raster dalamnya) | Menanam base64 1,3 MB berulang kali sebagai inline SVG di banyak node DOM |
| Pertahankan pemicu Dev/API Inspector secara halus dan tersembunyi di footer | Memasang tombol floating mencolok yang menutupi konten atau CTA utama warga |
| Gunakan `AlertDialog` dan `Sonner` toast untuk semua konfirmasi dan status | Memakai `window.alert()`, `window.confirm()`, atau `window.prompt()` |
