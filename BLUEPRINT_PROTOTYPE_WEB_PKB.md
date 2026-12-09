# Blueprint Teknis & UI/UX: Prototype Website Statis Layanan PKB JSS

**Pemda D.I. Yogyakarta: Kominfo (JSS) – Samsat DIY – Bank BPD DIY**  
*Acuan Teknis Clickable Prototype Web Statis (Mobile-First + Living Design System + Handover-Ready FE/BE)*

> **Status Dokumen**: Blueprint Eksekusi Prototype v1.2 (Updated: Pre-Design-Token Interactive ERD Canvas `#/erd`, Living Design System & DS-First Governance)  
> **Tanggal**: 26 November 2026  
> **Disusun melalui Lensa BMad**: Analyst (Mary), Product Manager (John), UX Designer (Sally), System Architect (Winston), Product Owner (Sofia), & Senior Dev (Amelia)  
> **Dokumen Sumber**: [docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md), [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md), & [prototype_mobile_pkb.html](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/prototype_mobile_pkb.html)

---

## 1. Ringkasan Eksekutif & Gap Analysis Prototype Awal

Dokumen ini menjadi kontrak acuan tunggal (*single source of truth*) antara **UI/UX Designer**, **Front-End Developer**, dan **Back-End Developer** untuk membangun **prototype website statis yang dapat diklik (*clickable prototype*)** sebelum masuk ke tahap integrasi produksi penuh.

### 1.1. Audit dari Prototype Awal (`prototype_mobile_pkb.html`)

| Aspek | Kondisi di `prototype_mobile_pkb.html` | Solusi di Website Prototype v1.1 |
|---|---|---|
| **Bentuk & Viewport** | File HTML tunggal (1.956 baris) dengan bingkai mockup HP `390×800` statis + panel presenter terbuka permanen di kanan | **Website Responsif Mobile-First** (1 kolom penuh di HP) + **Hybrid Adaptive Layout** di desktop (`max-w-5xl` untuk daftar/rincian, `max-w-lg` terpusat untuk QRIS/Sukses/e-SKKP), tanpa bingkai HP |
| **Sistem Komponen** | Markup HTML mentah + Tailwind play CDN runtime (`tailwindcss.min.js`) | 100% komponen terstruktur dari **registry resmi ReUI (`@reui`, style `base-nova`, Free Open-Source)** via `shadcn` CLI |
| **Pemeliharaan & Reuse Varian Komponen** | Class Tailwind berulang ditempel inline di banyak elemen tanpa katalog atau penamaan varian | **Living Design System Page (`#/design-system`, Dev-Only)** + **Variant ID Registry (`src/components/ds/`: `card-var1`, `btn-var1`, dst.)** sehingga varian bisa dilihat live, di-copy ID-nya, dan diubah terpusat |
| **Keterpisahan Data & Logika** | Mock data kendaraan, DOM manipulation (`getElementById`), dan `setTimeout` bercampur di satu tag `<script>` | Arsitektur **Ports & Adapters**: komponen UI hanya berbicara ke `ITaxIntegrationService`, terisolasi dari `MockTaxServiceAdapter` & `transactionMachine.ts` |
| **Dialog & Umpan Balik** | Memakai `alert()` dan `confirm()` bawaan browser yang memblokir thread dan merusak UX mobile | Diganti penuh menggunakan komponen `@reui` / `base-nova`: `AlertDialog`, `Dialog`, dan `Sonner` toast |
| **Panel Teknis & Simulasi** | Selalu terlihat di sebelah kanan & tombol simulasi hijau mencolok di layar warga | Dipindahkan ke **`DevInspectorSheet`** (tertutup secara default, dibuka lewat trigger footer *seamless* atau `Ctrl/Cmd+Shift+I`) + 1 trigger halus di footer kartu QRIS; sekaligus menjadi pintu UI eksklusif ke `#/design-system` |
| **Kontinuitas Data Sesi** | Setelah bayar sukses dan kembali ke beranda, kendaraan masih berstatus menunggak | **Status Dinamis dalam Sesi**: kendaraan berubah menjadi *LUNAS*, tagihan aktif kosong, dan arsip e-SKKP baru otomatis tercatat (dengan tombol *Reset Sesi* di Inspector) |
| **Aset Brand Resmi** | Menggunakan badge teks polos `"DIY"` dan `"BANK BPD DIY"` | Memakai aset resmi [Pemda-DIY-Emblem.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Pemda-DIY-Emblem.svg) dan [Bank-BPD-DIY.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Bank-BPD-DIY.svg) dari `assets/` |

---

## 2. Ruang Lingkup & Keputusan Produk (Hasil `/grill-me` & `/plan` Design System)

Seluruh batasan di bawah sudah disepakati untuk menjaga fase prototype tetap fokus, cepat dibangun, mudah dipelihara, dan bebas dari kompleksitas backend:

1. **Prioritas Tampilan**: Mobile-first (`390px` ke atas), tetap nyaman di Desktop (`>= 768px` dan `>= 1024px`).
2. **Cakupan Layar Front-Office**: **Fokus 6 Layar Inti PKB** saja (langsung masuk ke Layar 1 Daftar Kendaraan), ditambah `AlertDialog` konfirmasi keluar ke Beranda JSS serta penampil arsip e-SKKP lampau. Halaman Login SSO JSS penuh, SuperApp Home, dan halaman Verifikasi QR Publik berada di luar ruang lingkup prototype statis ini.
3. **Halaman Khusus Dev-Only Design System (`#/design-system`)**: Tersedia 1 halaman terpisah khusus tim developer & UI/UX designer untuk memelihara seluruh komponen terdaftar dari `@reui` dan varian custom (`card-var1`, `btn-var1`, dll.). Halaman ini **tidak memiliki tautan di header maupun footer warga** — satu-satunya akses UI berasal dari tombol di dalam `DevInspectorSheet` (ditambah URL hash langsung `#/design-system`), dan dilengkapi tombol **Copy Variant ID** serta toggle preview **`Mobile (390px)` vs `Full Width`**.
4. **Aturan Tata Kelola Perubahan (*DS-First Mutation Rule*)**: Setiap perubahan visual atau struktur pada komponen di halaman front-office (`src/features/pkb/`) **wajib dilakukan melalui lapisan Design System (`src/components/ds/` & `#/design-system`)**—baik memperbarui Variant ID yang ada maupun mendaftarkan Variant ID baru—agar tampilan front-office dan katalog Design System selalu 100% konsisten.
5. **Skenario & Edge-Case**: Mencakup **Happy Path** (kendaraan menunggak akumulasi 2 tahun FIFO `AB 2481 XZ` & kendaraan periode berjalan `AB 1892 YQ`) + **State `EXPIRED` (timer 15 menit habis / percepat waktu)** + **State `CANCELLED` (batalkan billing)**. Error HTTP lanjutan (`403`, `404`, `409`, `503`, `PAID_PENDING_SETTLE`) disiapkan slot-nya pada interface service namun belum disimulasikan di UI prototype ini.
6. **Kepatuhan Keamanan Client (UU PDP No. 27/2022)**: NIK wajib selalu berbentuk *masked* (`347101******0002`) di seluruh layer UI, state, mock JSON, data sampel ERD (`erdSampleData.ts`), URL hash, dan terminal Inspector.
7. **Halaman Khusus Dev-Only Interactive ERD Canvas & DBeaver Data Viewer (`#/erd` & `#/erd/data` — Pra-Design Token Backend Gate)**: Tersedia halaman canvas ERD interaktif berbasis `mermaid` (`ErdCanvasPage.tsx`) dan halaman viewer data sampel bergaya DBeaver (`ErdDataViewerPage.tsx` + `erdDdlParser.ts`) yang langsung membaca [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md) (`?raw`) dan `src/data/erdSampleData.ts` (27 tabel, 6 swimlane, filter 6 prefiks, pan/zoom/fit, DBeaver Grid `Data` / `Kolom & Kamus` / `DDL SQL` + `+TRG`/`+VIEW`). Halaman ini **dibangun lebih awal tepat setelah scaffold dasar (`Story 1.1`) dan sebelum implementasi Design Tokens (`Story 1.2`)** agar arsitektur backend 3 pihak benar-benar solid sebelum masuk tahap prototype UI. Setelah seluruh layar warga selesai, `#/erd` hanya diakses lewat URL hash langsung atau tombol eksklusif di dalam `DevInspectorSheet` (**nol tautan di UI warga**).

---

## 3. Tech Stack Minimum (Prototype) & Tabel Matriks Handover FE Developer

### 3.1. Stack Minimum Terpilih untuk Fase Clickable Prototype Statis

Karena seluruh komponen antarmuka wajib menggunakan **registry resmi ReUI (`@reui`)** — yang secara teknis mendistribusikan komponen berbasis **React 19 + Tailwind CSS v4 + `@base-ui/react`** melalui `shadcn` CLI — maka stack **paling minimal** yang dapat menjalankan `@reui` dan halaman internal `#/design-system` sebagai website statis murni (*zero backend*, tanpa Storybook/Ladle tambahan, output build di `dist/`) adalah:

| Layer | Pilihan Minimum Prototype | Versi Terverifikasi | Peran di Tahap Statis |
|---|---|---|---|
| **Build Tool** | Vite (`Static SPA`) | `8.3.8` | Dev server cepat + bundle static files `dist/` tanpa overhead SSR/server |
| **UI Runtime** | React + React DOM | `19.3.1` | Prasyarat resmi komponen `@reui` |
| **Bahasa** | TypeScript | `7.0.2` | Menjamin kontrak DTO API v2/v1, Variant ID types, & state machine aman saat handover |
| **Styling** | Tailwind CSS + `@tailwindcss/vite` + `tw-animate-css` | `4.3.5` / `1.4.0` | Token CSS JSS + utilitas style `base-nova` ReUI |
| **Component Registry** | ReUI (`@reui`, style `base-nova`, Free OSS) + `shadcn` CLI | `@base-ui/react` `1.9.0` / `shadcn` `4.23.0` | Sumber tunggal seluruh komponen UI tanpa lisensi berbayar |
| **Ikon, QR & ERD** | `lucide-react` + `qrcode.react` + `sonner` + `mermaid` | `1.80.0` / `4.2.0` / `2.0.8` / `11.x` | Ikon UI resmi ReUI, generator SVG QR dinamis dari `qr_string`, toast, & renderer diagram `erDiagram` pada `#/erd` |

---

### 3.2. Tabel Matriks Pemilihan Tech Stack untuk Front-End Developer (Handover Produksi)

Setelah *clickable prototype* disetujui, Front-End Developer dapat menentukan kelanjutan arsitektur produksi menggunakan matriks perbandingan di bawah ini.

#### A. Matriks Framework Front-End Produksi

| Kriteria Evaluasi | **Opsi 1: Pertahankan Vite + React SPA** *(Basis Prototype)* | **Opsi 2: Next.js App Router** *(BFF + SSR)* | **Opsi 3: React Router v7 / Remix** *(Framework Mode)* | **Opsi 4: Integrasi WebView ke Portal JSS Existing** | **Opsi 5: Migrasi ke Vue 3 / Nuxt 4** *(Tidak Disarankan)* |
|---|---|---|---|---|---|
| **Kompatibilitas `@reui` (`base-nova`)** | ✅ **100% Native** (langsung pakai kode prototype & `src/components/ds/`) | ✅ **100% Native** (tinggal atur `"rsc": true` jika pakai RSC) | ✅ **100% Native** (komponen React + Tailwind v4 sama persis) | ✅ **Tinggi** jika portal JSS berbasis React; 🟡 butuh iframe/embed jika beda stack | ❌ **Tidak Kompatibel** (`@reui` khusus React; harus tulis ulang ke Nuxt UI/PrimeVue) |
| **Effort Migrasi dari Prototype** | **Sangat Rendah** (~5–10% — hanya swap `MockTaxServiceAdapter` ke REST client) | **Rendah–Sedang** (~20–30% — pindahkan route, tandai `'use client'` pada state interaktif) | **Rendah** (~15–25% — pindahkan halaman ke route modules) | **Sedang** (~25–40% — adaptasi auth bridge SSO JSS & header container) | **Sangat Tinggi** (~90–100% — rewrite total seluruh UI & state) |
| **Keamanan Session SSO & NIK (UU PDP)** | 🟡 Butuh **API Gateway / BFF terpisah** di Kominfo agar session cookie `HttpOnly` & NIK tidak lewat browser | ✅ **Sangat Baik** — Next.js Server Routes / Route Handlers bisa langsung jadi BFF proxy ke Samsat | ✅ **Sangat Baik** — Loader/Action server-side bertindak sebagai BFF aman | ✅ **Optimal** bila menumpang langsung di host & session cookie SSO JSS | ✅ Baik di Nuxt Server, tapi mengorbankan seluruh basis kode ReUI |
| **Output & Hosting** | Static CDN (Nginx, Vercel, S3, GitHub Pages) + terpisah dari BFF | Node.js / Docker / Vercel (dibutuhkan jika memakai fitur BFF server) | Node.js / Docker / Static SPA fallback | Sub-path / Micro-frontend di infrastruktur JSS Kominfo | Server / Static tergantung mode |
| **Ukuran Bundle & Kecepatan Mobile** | ✅ Ringan (~45–65 KB gzipped core), instan untuk flow 6 layar | 🟡 Sedikit lebih besar runtime framework-nya, terbantu streaming SSR | ✅ Ringan & cepat | ✅ Bergantung shell host JSS | ✅ Ringan |
| **Rekomendasi Situasi** | **Pilih ini** jika tim BE Kominfo sudah menyiapkan BFF/API Gateway terpisah (Go/Laravel/Node) & ingin *time-to-production* tercepat | **Pilih ini** jika tim FE sekaligus membangun lapisan BFF session SSO JSS & webhook receiver di satu repo Node/TS | **Pilih ini** jika butuh SSR/BFF ringan dengan kontrol routing eksplisit tanpa kompleksitas RSC | **Pilih ini** jika layanan PKB wajib dimuat sebagai modul *embedded* di dalam SuperApp/Web JSS | **Hindari** kecuali ada mandat mutlak organisasi non-React |

#### B. Matriks Pilihan Lapisan Pendukung (State, API Client, & Testing)

| Layer Teknis | Pilihan Minimum Prototype | Alternatif Produksi untuk FE Dev | Catatan Handover |
|---|---|---|---|
| **State Management** | React `useReducer` + Context (`usePkbSession`) | **Zustand** atau pertahankan `useReducer` + Context | State transaksi hanya berumur 1 sesi checkout; tidak butuh Redux yang berat |
| **Data Fetching & Polling** | Async `Promise` + `setTimeout` di `MockTaxServiceAdapter` | **TanStack Query (React Query)** atau `fetch` wrapper + WebSocket/SSE | Sangat disarankan memakai **TanStack Query** di produksi untuk auto-polling status QRIS tiap 10 detik (Bab 5.6 Blueprint Optimal) |
| **Routing** | Hash / State view (`#/vehicles`, `#/years/:nopol`, `#/erd`, `#/design-system`, dll.) | **React Router** / **TanStack Router** / **Next.js App Router** | Struktur `src/features/pkb/screens/*`, `src/features/erd/`, dan `src/features/design-system/` sudah terpisah rapi sehingga mudah dipetakan atau di-gate via env |
| **QR Generator** | `qrcode.react` (`QRCodeSVG`) | `qrcode.react` atau `qrcode` canvas/SVG | Mengubah `qr_string` ASPI (`000201010212...`) menjadi QR tajam di semua DPI layar |
| **Design System Showcase** | Internal SPA route `#/design-system` (Zero extra deps) | Tetap `#/design-system` (dibatasi `VITE_ENABLE_INSPECTOR`) atau **Storybook** jika tim tumbuh besar | Menggunakan komponen nyata dari `src/components/ds/` sehingga nol biaya pemeliharaan config terpisah |
| **ERD Canvas Visualizer** | `mermaid` (`erDiagram`) + `docs/ERD.md?raw` + `src/data/erdSampleData.ts` (`#/erd`) | Tetap `#/erd` (dibatasi `VITE_ENABLE_INSPECTOR`) | Dibangun lebih awal (pra-Design Token) untuk validasi skema 27 tabel bersama tim BE tanpa mengotori bundle warga (lazy-loaded) |
| **E2E & Unit Testing** | Manual + `tsc --noEmit` + `vite build` | **Vitest** (unit FSM & FIFO) + **Playwright** (mobile `390px` & desktop `1280px`) | Logika `transitionTransaction()` adalah pure function sehingga sangat mudah diuji dengan Vitest |

---

## 4. Arsitektur Frontend & Struktur Direktori (Handover-Ready)

### 4.1. Paradigma Ports, Adapters & Single-Source Living Design System

Untuk menjamin konsistensi UI jangka panjang serta kerja paralel tim FE & BE tanpa saling merusak kode, aplikasi memakai batas ketergantungan satu arah (*one-way dependency rule*):

```mermaid
flowchart TB
    subgraph Registry["Lapisan Komponen & Design System (Single Source of Truth)"]
        ReUI["@reui base-nova (src/components/reui & ui)"]
        DS["Design System Variants (src/components/ds/*)<br/>card-var1..6, btn-var1..3, badge-var1..4, alert-var1..3..."]
        ReUI --> DS
    end

    subgraph Presentation["Lapisan Presentasi (Front-Office vs Dev-Only)"]
        Screens["6 Layar Front-Office PKB (src/features/pkb/screens/*)"]
        Shared["AppShell, AppHeaderBar (src/components/shared/*)"]
        Inspector["DevInspectorSheet (Tertutup Default)"]
        Catalog["Design System Showcase (#/design-system — Dev-Only)"]
        ErdPage["Interactive ERD Canvas (#/erd — Dev-Only, Pra-Design Token)"]
        DS --> Screens
        DS --> Catalog
        Screens -.->|"Trigger Footer Seamless"| Inspector
        Inspector -->|"Tombol Eksklusif ke Catalog"| Catalog
        Inspector -->|"Tombol Eksklusif ke ERD"| ErdPage
    end

    subgraph Application["Lapisan State & Orchestration"]
        Session["usePkbSession (Session Store + Trace Log)"]
        FSM["transactionMachine.ts (Pure State Machine)"]
        Screens --> Session
        Inspector --> Session
        Session --> FSM
    end

    subgraph DomainPort["Kontrak & Port (Stabil untuk FE/BE)"]
        Types["src/types/pkb.ts (DTO Blueprint Optimal v2/v1)"]
        Port["ITaxIntegrationService (src/services/taxService.ts)"]
        Session --> Port
    end

    subgraph Adapters["Lapisan Adapter (Dapat Ditukar)"]
        Mock["MockTaxServiceAdapter (Prototype Statis)"]
        Prod["BffRestTaxAdapter (Produksi Kominfo ⇄ Samsat)"]
        Mock -.->|implements| Port
        Prod -.->|implements| Port
    end
```

### 4.2. Invariant Arsitektur (Dari `architecture-pkb-web.md`)

| ID | Aturan Invariant | Dampak Handover |
|---|---|---|
| **AD-1** | Seluruh elemen UI wajib dipasang dari registry resmi `@reui` (`base-nova` Free OSS). Primitif khusus ReUI di `src/components/reui/`, primitif stock di `src/components/ui/`. | Tidak ada komponen liar atau CSS duplikat saat FE Dev melanjutkan project. |
| **AD-2** | Seluruh inquiry, create billing, status check, dan cancel melewati interface `ITaxIntegrationService` dengan DTO persis Bab 6.3 Blueprint Optimal. | Tim BE & FE cukup mengganti `MockTaxServiceAdapter` menjadi `BffRestTaxAdapter`. |
| **AD-3** | Seluruh transisi status wajib divalidasi oleh fungsi murni `transitionTransaction(state, event)` sesuai State Machine Bab 4 Blueprint Optimal; aturan FIFO terkunci tanpa opsi lompat tahun. | Menghindari *illegal state transition* maupun bug klik ganda saat create QRIS. |
| **AD-4** | NIK selalu masked (`347101******0002`); nol penggunaan `window.alert()`, `confirm()`, `prompt()`. | Kepatuhan UU PDP No. 27/2022 & UX mobile-first yang mulus. |
| **AD-5** | `DevInspectorSheet` tertutup secara default (`open = false`), pemicu footer dibuat *low-emphasis*, dan tombol menuju `#/erd` serta `#/design-system` hanya ada di dalam `DevInspectorSheet`. | UI warga bersih 100% sekaligus tetap siap diinspeksi developer & tim backend. |
| **AD-6** | Routing berbasis state/URL hash (`#/...`, termasuk `#/erd`, `#/erd/data?table=...&tab=...`, & `#/design-system`) agar aman di static host mana pun, serta import aset SVG terpusat untuk menghindari duplikasi inline base64 `Pemda-DIY-Emblem.svg` (1,3 MB). | Zero 404 di static preview & bundle tetap terkendali. |
| **AD-7** | **Living Design System & DS-First Mutation Rule**: Seluruh varian komponen front-office wajib didefinisikan di `src/components/ds/` dengan Variant ID `<category>-var<n>` (`card-var1`, `btn-var1`, dst.) dan dirender di `#/design-system`. Setiap perubahan komponen di halaman front-office wajib dieksekusi melalui `src/components/ds/` (dilarang *override* ad-hoc di `src/features/pkb/`). | Menjamin halaman front-office & `#/design-system` selalu 100% sinkron dan reuse komponen cukup lewat mention Variant ID. |
| **AD-8** | **Single-Source Interactive ERD Canvas (`#/erd`) & Pre-Design-Token Backend Gate**: Halaman `#/erd` wajib memuat blok Mermaid `erDiagram` langsung dari `docs/ERD.md?raw` (tanpa menduplikasi definisi entitas di TSX), merender 27 tabel & 6 swimlane dengan sample data UU PDP (*masked* NIK) dari `src/data/erdSampleData.ts`, serta dibangun tepat setelah scaffold `Story 1.1` sebelum Design Tokens (`Story 1.2`) dan DTO (`Story 1.3`). | Skema database & kontrak payload backend terverifikasi lebih awal bersama tim BE tanpa ada drift antara dokumentasi ERD dan prototype. |

### 4.3. Struktur Direktori Target

```text
pajakkendaraan/
├── assets/                               # Aset SVG sumber resmi Pemda DIY & Bank BPD DIY
├── components.json                       # Config shadcn CLI (@reui registry + style base-nova)
├── index.html                            # Entrypoint HTML + Google Fonts tunggal (Inter 400..900)
├── package.json                          # Dependensi minimum Vite + React + TS + Tailwind v4
├── docs/
│   ├── BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md # Dokumen integrasi API 3-pihak & state machine resmi
│   └── ERD.md                            # Spesifikasi PostgreSQL 16+ kanonis (27 tabel, 6 swimlane, sumber #/erd?raw)
├── AGENTS.md                             # Panduan kerja, DS-First Rule, AI Checklist Rule & pitfall untuk agent / developer
├── BLUEPRINT_PROTOTYPE_WEB_PKB.md        # Dokumen Master ini
├── IMPLEMENTATION_TASKS_PKB_WEB.md       # Urutan task implementasi mendetail, Checklist AI, & mapping skills
├── src/
│   ├── main.tsx                          # Mount React + <Toaster /> (Sonner)
│   ├── index.css                         # @import "tailwindcss"; @import "tw-animate-css"; + Design Tokens JSS
│   ├── assets/
│   │   └── brand.ts                      # Wrapper import Pemda-DIY-Emblem.svg & Bank-BPD-DIY.svg
│   ├── types/
│   │   └── pkb.ts                        # Interface DTO API v2/v1, Vehicle, TaxYear, Billing, Eskkp, TraceEvent
│   ├── data/
│   │   ├── mockVehicles.ts               # Data awal AB 2481 XZ & AB 1892 YQ + narasi 6 langkah
│   │   └── erdSampleData.ts              # Metadata & data sampel 27 tabel PostgreSQL (NIK masked 347101******0002)
│   ├── services/
│   │   ├── taxService.ts                 # Interface ITaxIntegrationService (Port)
│   │   └── mockTaxService.ts             # MockTaxServiceAdapter (simulasi latensi & emit trace event)
│   ├── state/
│   │   ├── transactionMachine.ts         # Pure FSM: transisi valid/invalid + state guard
│   │   └── usePkbSession.tsx             # React Context store (state transaksi, sesi dinamis lunas, trace log)
│   ├── lib/
│   │   └── utils.ts                      # cn(), formatRupiah(), normalizeNopol(), formatCountdown()
│   ├── components/
│   │   ├── reui/                         # Komponen custom @reui (alert, badge, frame, stepper, timeline)
│   │   ├── ui/                           # Komponen stock base-nova (button, card, alert-dialog, dialog, sheet, table, tabs, sonner, separator, avatar, scroll-area)
│   │   ├── ds/                           # SINGLE SOURCE VARIANTS (<category>-var<n>): CardVariants, ButtonVariants, BadgeVariants, AlertVariants, TableVariants, DialogVariants, index.ts
│   │   └── shared/
│   │       ├── AppShell.tsx              # Header JSS + responsive container + low-profile footer trigger Inspector
│   │       └── AppHeaderBar.tsx          # Header navigasi front-office JSS
│   └── features/
│       ├── erd/                          # DEV-ONLY PAGES (#/erd & #/erd/data — dibangun awal di Story 1.5 pra-Design Token)
│       │   ├── erdDdlParser.ts           # Single-source parser DDL/Index/Trigger/View langsung dari docs/ERD.md?raw
│       │   ├── ErdCanvasPage.tsx         # Interactive Mermaid erDiagram canvas (6 swimlane, filter 6 prefiks, pan/zoom/fit)
│       │   └── ErdDataViewerPage.tsx     # Halaman penuh DBeaver Grid (Database Navigator, Multi-Tab, Data, Kolom & Kamus, DDL SQL)
│       ├── pkb/
│       │   └── screens/                  # VehiclesScreen, TaxYearsScreen, BillingDetailScreen, QrisScreen, SuccessScreen, EskkpScreen (memakai src/components/ds/*)
│       ├── design-system/                # DEV-ONLY PAGE (#/design-system)
│       │   ├── registry.tsx              # Metadata & live renderer seluruh varian terdaftar @reui & DS
│       │   ├── DesignSystemScreen.tsx    # Halaman showcase filter/search + Copy Variant ID + toggle 390px/Fluid
│       │   ├── FoundationTokensSection.tsx # Swatches warna, tipografi tabular-nums, radius/spacing, SVG brand
│       │   └── VariantShowcaseCard.tsx   # Pembungkus pratinjau tiap varian (copy ID, used-in tags, viewport toggle)
│       └── inspector/
│           └── DevInspectorSheet.tsx     # Drawer Sheet State Machine, JSON Trace, Simulasi + tombol Buka #/erd & #/design-system
```

---

## 5. Katalog Resmi Komponen `@reui` & Sistem Variant ID (`src/components/ds/`)

> [!IMPORTANT] Temuan Verifikasi Registry `@reui`
> Hasil verifikasi langsung ke `https://reui.io/r/registry.json` dan `https://reui.io/r/base-nova/{name}.json` menunjukkan:
> 1. Namespace `@reui` menyediakan **82 primitif custom ReUI** (diinstal ke `src/components/reui/`) dan **1.265+ contoh blok gratis `c-*`**.
> 2. Primitif dasar shadcn (`button`, `card`, `dialog`, `alert-dialog`, `sheet`, `table`, `tabs`, `sonner`, `separator`, `avatar`, `scroll-area`) **TIDAK** berada di path `@reui/button` (menghasilkan HTTP 404); mereka terpasang secara otomatis melalui `registryDependencies` saat memasang `@reui/c-*` atau langsung memakai nama polos pada konfigurasi `style: "base-nova"`.
> 3. Primitif custom `@reui` mengimpor helper `import { cn } from "cn"`; pastikan `components.json` dan `tsconfig.json` memetakan alias `"cn"` atau `shadcn` CLI me-rewrite-nya ke `@/lib/utils`.

### 5.1. Konfigurasi `components.json`

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "base-nova",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "",
    "css": "src/index.css",
    "baseColor": "slate",
    "cssVariables": true
  },
  "iconLibrary": "lucide",
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registries": {
    "@reui": "https://reui.io/r/{style}/{name}.json"
  }
}
```

### 5.2. Perintah Instalasi CLI Resmi

```bash
# 1. Primitif custom resmi ReUI (masuk ke src/components/reui/)
npx shadcn@latest add @reui/alert @reui/badge @reui/frame @reui/stepper @reui/timeline

# 2. Primitif & composed base-nova resmi dari ReUI examples (otomatis tarik base-nova UI ke src/components/ui/)
npx shadcn@latest add @reui/c-button-1 @reui/c-card-1 @reui/c-alert-dialog-1 @reui/c-dialog-1 @reui/c-sheet-1 @reui/c-table-1 @reui/c-tabs-1 @reui/c-sonner-1 @reui/c-avatar-1 @reui/c-separator-1 @reui/c-scroll-area-1
```

*(Catatan: setelah menginstal contoh `c-*`, developer dapat menghapus file contoh di `src/components/examples/` yang tidak dipakai langsung dan hanya menjaga primitif di `src/components/ui/` serta `src/components/reui/`, lalu merakit varian proyek di `src/components/ds/`).*

### 5.3. Matriks Pemetaan Variant ID & Komponen `@reui` per Layar

Setiap komponen yang telah dirancang untuk halaman front-office wajib diberi **Variant ID (`<category>-var<n>`)**, didefinisikan di `src/components/ds/`, dan otomatis ditampilkan pada `#/design-system`:

| Variant ID | Nama Deskriptif | Sumber Registry (`base-nova`) | Lokasi Pertama | Dapat Dipakai Ulang (via Mention ID) |
|---|---|---|---|---|
| **`card-var1`** | Vehicle Action Card | `Card` + `@reui/badge` + `Separator` | Layar 1 (Beranda `compact`) & `/daftar-kendaraan` | Kartu objek pajak/aset interaktif (`compact` ringkas untuk Beranda, status lengkap di `/daftar-kendaraan`) |
| **`card-var2`** | Citizen Profile Summary Card | `Card` + `Avatar` + `@reui/badge` | `/daftar-kendaraan` & `dialog-var4` | Kartu identitas ringkas wajib pajak (NIK *masked*) |
| **`card-var3`** | Tax Year Unpaid Card (FIFO) | `@reui/frame` + `Card` + `@reui/badge` | Layar 2 (Tahun Pajak) | Kartu item tagihan tahunan (pokok + denda + subtotal) |
| **`card-var4`** | Paid Archive History Card | `Card` + `@reui/badge` + `Button` | Layar 2 (Arsip Lunas) | Kartu riwayat transaksi selesai dengan aksi buka arsip |
| **`card-var5`** | Highlight Total / Accumulation Box | `Card` (tint Amber/Blue border) | Layar 2 & Layar 3 | Kotak ringkasan total tagihan akumulasi & info Samsat Lock |
| **`card-var6`** | QRIS & Official Paper Document Card | `Card` + `QRCodeSVG` | Layar 4 & Layar 6 | Kartu pembayaran ASPI BPD DIY & lembar dokumen e-SKKP ber-watermark |
| **`card-var7`** | Homepage Quick Action Menu Card | `Card` (tile adaptif mobile-first) | Layar 1 (Beranda) | Tile 4-kolom menu cepat (`Tagihan`, `Riwayat`, `Kendaraan`, `Panduan`) |
| **`card-var8`** | Homepage Promo Hero Banner Card | `Card` (`jss-gradient-cta` + maskot 3D) | Layar 1 (Beranda) | Banner promo utama beranda dengan maskot 3D JSS |
| **`btn-var1`** | JSS Primary Gradient CTA | `Button` | Layar 2, 3, 5, 6 | Semua tombol aksi utama pembayaran & buka e-SKKP |
| **`btn-var2`** | Secondary / Neutral Action Button | `Button` (outline/secondary) | Layar 2, 4, 5, 6 | Cek status, Bukti e-SKKP, Bagikan, Kembali |
| **`btn-var3`** | Destructive / Cancel Action Button | `Button` (rose tint/destructive) | Layar 4 & Modal Konfirmasi | Pembatalan billing atau aksi destruktif |
| **`input-var1`** | Vehicle Search Input | `Input` (`base-nova`) | Layar 1 (Beranda) | Pencarian live nopol / nama kendaraan di beranda |
| **`badge-var1..4`** | Semantic Status Pill Badges (`info`, `danger`, `warning`, `success`) | `@reui/badge` | Semua Layar | Badge `Menunggak`, `Periode Berjalan`, `LUNAS`, `SAH ELEKTRONIK` |
| **`alert-var1..3`** | System Notice Alerts (`info`, `warning`, `success`) | `@reui/alert` | Layar 1, 2, 3 | Info sinkronisasi Samsat, peringatan Samsat Lock 15 menit, status lunas |
| **`table-var1..2`** | Financial Breakdown Table (`summary` & `official`) | `Table` | Layar 3 & Layar 6 | Tabel komponen PKB, SWDKLLJ, PNBP, Denda, & Total |
| **`dialog-var1..5`** | `AlertDialog` & `Dialog` (Exit, Share, Notifikasi, Profil, Panduan) | `AlertDialog`, `Dialog` | Layar 1, `/daftar-kendaraan`, Layar 4, Layar 6 | Exit JSS, Cancel billing, Notifikasi tagihan, Profil SSO, Panduan PKB |

### 5.4. Protokol Perubahan & Reuse Komponen Front-Office (*DS-First Mutation Rule*)

Agar tampilan seluruh halaman front-office tetap 100% konsisten dengan halaman `#/design-system`, setiap agent maupun developer **wajib mematuhi alur keputusan berikut** saat diminta mengubah atau menambah UI:

```mermaid
flowchart TD
    Req["Permintaan UI Baru / Perubahan Komponen Front-Office"] --> Q{"Apakah sudah ada Variant ID cocok di #/design-system?"}
    Q -->|"Ya, butuh pakai ulang persis"| Reuse["Gunakan Variant ID eksisting dari src/components/ds/ (mis. card-var1) tanpa duplikasi CSS"]
    Q -->|"Ya, ingin ubah tampilan varian ini di semua layar"| Mutate["Edit langsung Variant ID tsb di src/components/ds/ -> layar front-office & #/design-system berubah serentak"]
    Q -->|"Tidak, butuh variasi visual khusus baru"| Create["Buat Variant ID baru berurutan (mis. card-var7) di src/components/ds/ & daftarkan ke registry.tsx -> otomatis muncul di #/design-system"]
```

- **Larangan Mutlak:** Dilarang menulis *override* `className` struktural atau kartu/tombol ad-hoc secara lokal di `src/features/pkb/screens/*` untuk menyiasati tampilan komponen.

---

## 6. Design System, Aset Brand & Strategi Responsif (`DESIGN.md` & `EXPERIENCE.md`)

### 6.1. Design Tokens JSS Civic-Fintech Light Theme

Seluruh token di [DESIGN.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/ux-pkb-web/DESIGN.md) diimplementasikan di `src/index.css`:

- **Brand & Surface**: Canvas `#F8FAFC`, Kartu `#FFFFFF`, Gradien Header `#073A74` → `#0A4F9D` → `#0D63C4`, Aksen Emas `#FBBF24`.
- **Semantik Pajak**:
  - Bahaya / Tunggakan / Denda: `#E11D48` teks di atas `#FFF1F2` border `#FECDD3`.
  - Peringatan / Berjalan / Countdown: `#D97706` teks di atas `#FFFBEB` border `#FDE68A`.
  - Sukses / Lunas / e-SKKP Sah: `#059669` teks di atas `#ECFDF5` border `#A7F3D0`.
- **Tipografi**:
  - Single Web Font (`--font-sans`): `Inter` (`400`, `500`, `600`, `700`, `800`, `900`) untuk seluruh UI warga dan `#/design-system`.
  - Angka & ID Tabular (`.font-tabular` / alias `.font-mono-tabular`): `Inter` dengan `font-variant-numeric: tabular-nums` dan OpenType `"tnum" 1, "cv05" 1` (tanpa *slashed zero*) untuk nominal Rupiah, Nopol (`AB 2481 XZ`), NIK *masked*, `BILL-DIY-...`, `NTPN-...`, dan countdown `14:59`.
  - Dev-Only Code Monospace (`--font-mono`): Fallback sistem ringan (`ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`) tanpa web font kedua, khusus blok kode developer (`#/erd/data` SQL DDL dan `<pre>` JSON `DevInspectorSheet`).

### 6.2. Aturan Optimasi & Penempatan Aset Resmi (`assets/`)

1. **[assets/Pemda-DIY-Emblem.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Pemda-DIY-Emblem.svg) (`1,3 MB`)**:
   - File ini membungkus raster PNG resolusi sangat tinggi (`1778×2465`) di dalam SVG.
   - **Aturan Prototype**: Import satu kali melalui modul `src/assets/brand.ts` sebagai `<img src={pemdaEmblemUrl} ... />` (bukan inline SVG di JSX) pada Kop Dokumen e-SKKP (`Screen 6`), emblem Header Shell, dan preview Brand Assets di `#/design-system` agar browser melakukan *image caching* sekali saja.
   - **Catatan Handover Produksi**: Tim FE/Desain disarankan mengonversi/kompresi emblem ke WebP/PNG `128×176 px` (~12 KB) atau pure vector SVG sebelum rilis publik.
2. **[assets/Bank-BPD-DIY.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Bank-BPD-DIY.svg) (`27 KB`)**:
   - Sudah berupa vector SVG murni dengan rasio lebar `51.5 × 8.74` (~`5.89:1`).
   - Ditempatkan pada badge mitra pembayaran di `Screen 1`, header kartu QRIS ASPI (`card-var6`) di `Screen 4`, dan preview Brand Assets di `#/design-system` menggunakan ukuran proporsional (`h-5 w-auto`).

### 6.3. Strategi Responsive: Mobile-First + Hybrid Adaptive Desktop

| Breakpoint | Perilaku Layout | Layar 1 (Kendaraan) & Layar 2 (Tahun) | Layar 3 (Rincian Billing) | Layar 4 (QRIS), 5 (Sukses), 6 (e-SKKP) | `DevInspectorSheet` & `#/design-system` |
|---|---|---|---|---|---|
| **Mobile (`< 768px`)** | 1 kolom penuh (`px-4 py-4`), tombol aksi `w-full`, min touch target `44px` | Kartu bertumpuk vertikal; di Layar 2 grup belum bayar di atas, riwayat lunas di bawah | Kartu kendaraan → tabel rincian → alert Samsat Lock → tombol bayar | Lebar penuh `w-full`, QR `176×176px` nyaman di layar HP | Drawer full-height; `#/design-system` 1 kolom dengan preview adaptif |
| **Tablet / Desktop (`>= 768px / 1024px`)** | Shell container `max-w-5xl mx-auto px-6 py-6` dengan top header bar JSS penuh | **Layar 1:** Grid 2 kolom untuk `card-var1`.<br>**Layar 2:** 2 kolom asimetris (`7:5` — kiri tagihan aktif FIFO + total bayar, kanan riwayat lunas) | **Grid `7:5`**: Kiri identitas kendaraan + `table-var1`; Kanan panel Samsat Lock + `card-var5` + `btn-var1` *sticky* | **Kolom Fokus Terpusat (`max-w-lg mx-auto`)** agar proporsi QRIS dan surat resmi e-SKKP tetap ringkas dan tidak melebar | Side-drawer kanan (`sm:max-w-xl`); `#/design-system` memakai `max-w-6xl` dengan toggle pratinjau `390px` vs `Full Width` |

---

## 7. Spesifikasi Detail 6 Layar Front-Office, `DevInspectorSheet`, & Halaman `#/design-system`

### 7.1. Alur Navigasi & Peta Layar

```mermaid
flowchart LR
    S1["Layar 1: Daftar Kendaraan"] -->|"Klik Back Header"| Exit["dialog-var1: Keluar ke Beranda JSS"]
    Exit -->|"Konfirmasi Ya"| ToastExit["Sonner Toast: Kembali ke JSS"]
    S1 -->|"Klik card-var1"| S2["Layar 2: Daftar Tahun Pajak (FIFO & Arsip)"]
    S2 -->|"Klik Bukti e-SKKP (card-var4)"| S6["Layar 6: Dokumen e-SKKP"]
    S2 -->|"Klik btn-var1 (Akumulasi / Berjalan)"| S3["Layar 3: Rincian Billing Resmi"]
    S3 -->|"Klik btn-var1 Bayar QRIS"| S4["Layar 4: Dynamic QRIS + Timer 15:00"]
    S4 -->|"Klik btn-var3 Batalkan -> Konfirmasi"| Cancel["State: CANCELLED -> Toast -> Layar 3"]
    S4 -->|"Timer 00:00 / Percepat Expired"| Exp["State: EXPIRED -> dialog-var1 -> Layar 3"]
    S4 -->|"Simulasi Bayar (Drawer / Trigger Halus)"| S5["Layar 5: Pembayaran Berhasil + NTPN"]
    S5 -->|"Klik btn-var1 Buka Dokumen e-SKKP"| S6
    S6 -->|"Selesai / Kembali ke Beranda"| S1
    S1 -.->|"Trigger Footer Seamless"| Insp["DevInspectorSheet"]
    Insp -->|"Tombol Eksklusif Design System"| DSPage["#/design-system (Dev-Only Showcase)"]
    Insp -->|"Tombol Eksklusif ERD Canvas"| ErdPage["#/erd (Interactive ERD Canvas)"]
    DSPage -->|"Kembali ke Prototype PKB"| S1
    ErdPage -->|"Kembali ke Prototype PKB"| S1
```

### 7.2. Detail Fungsional per Layar & Permukaan

1. **Layar 1 — Daftar Kendaraan (`VehiclesScreen`)**
   - Header bar gradien JSS: Tombol Back (membuka `dialog-var1` konfirmasi keluar ke Beranda JSS), badge JSS + Emblem Pemda DIY, judul `Pajak Kendaraan (PKB)`, `badge-var1` (`QRIS BPD DIY`).
   - `card-var2` (`ProfileSummaryCard`): Avatar `DP`, nama `Raden Mas Danang P.`, `badge-var4` `Terverifikasi`, `NIK: 347101******0002`, sub-label `Balaikota Virtual Kota Yogyakarta`.
   - `alert-var1`: info sinkronisasi otomatis ke Database Samsat DIY.
   - Daftar kendaraan memakai **`card-var1`** dalam grid responsif (`grid-cols-1 md:grid-cols-2 gap-4`):
     - Awal sesi: `AB 2481 XZ` (Honda Vario 160 ABS, `Menunggak 2 Thn`, `Rp 750.000`, Jatuh Tempo `28 Nov 2026`) & `AB 1892 YQ` (Toyota Avanza 1.5 G MT, `Periode Berjalan`, `Rp 2.450.000`, Jatuh Tempo `15 Apr 2027`).
     - Jika kendaraan sudah dilunasi dalam sesi, `card-var1` berubah menjadi state `LUNAS (Tertib Pajak)`, total tagihan aktif `Rp 0`, jatuh tempo baru terbarui (`28 Nov 2027` / `15 Apr 2028`), dan tetap dapat diklik untuk membuka arsip di Layar 2.
   - Footer mitra resmi menampilkan SVG [Bank-BPD-DIY.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Bank-BPD-DIY.svg) & label `QRIS ASPI`. *(Catatan: Footer front-office hanya memuat 1 pemicu seamless `Dev/API Inspector` — tidak ada tautan Design System di layar warga).*

2. **Layar 2 — Daftar Tahun Pajak & Aturan FIFO (`TaxYearsScreen`)**
   - Header identitas kendaraan terpilih (`nopol`, `model`).
   - **Panel Tagihan Belum Terbayar (`@reui/frame`)**:
     - Menampilkan **`card-var3`** berurutan FIFO tanpa checkbox satuan agar warga tidak dapat melompati tahun 2025.
     - Kotak total akumulasi (**`card-var5`**) + **`btn-var1`** (`Bayar Akumulasi 2 Tahun via QRIS BPD DIY` / `Bayar via QRIS BPD DIY`).
     - Jika semua tahun pada kendaraan sudah lunas dalam sesi, panel ini menampilkan **`alert-var3`** varian sukses: `"Seluruh kewajiban pajak kendaraan ini telah lunas."`
   - **Panel Riwayat Pembayaran Lunas (`@reui/frame`)**:
     - Menampilkan **`card-var4`** untuk tahun-tahun lunas (termasuk transaksi baru di urutan teratas) dengan tombol **`btn-var2`** (`Bukti e-SKKP`) menuju Layar 6 mode arsip.

3. **Layar 3 — Rincian Billing Resmi & Samsat Lock (`BillingDetailScreen`)**
   - Kartu identitas objek pajak (Nopol, Badge Tahun/Akumulasi, Model, No. Rangka & No. Mesin *truncated*).
   - **`table-var1`** (`PKB Pokok`, `SWDKLLJ Jasa Raharja`, `PNBP Pengesahan STNK`, `Denda Keterlambatan`, `Total Tagihan Dilunasi — Bebas Biaya Admin Kanal JSS`).
   - **`alert-var2`** warning: **Perlindungan Tagihan Terkunci (Samsat Lock)** selama 15 menit.
   - **`btn-var1`** (`Bayar dengan QRIS BPD DIY (Rp ...)`) dengan loading state (`INITIATED` → `BILLING_LOCKED` → `QRIS_GENERATED`) dan status `disabled` untuk mencegah *double submit*.

4. **Layar 4 — Dynamic QRIS BPD DIY & Timer 15 Menit (`QrisScreen`)**
   - Kolom terpusat `max-w-lg mx-auto`.
   - **`card-var6`** (varian QRIS): Header logo `QRIS` & [Bank-BPD-DIY.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Bank-BPD-DIY.svg), Nama Merchant `SAMSAT PROVINSI DIY`, `NMID: ID1020039281920`, `QRCodeSVG` dengan badge tengah `BPD`, serta nominal besar `Inter tabular-nums`.
   - Baris info Kode Billing (`BILL-DIY-...`) & `Batas Waktu Bayar` (`15:00` countdown per detik).
   - Tombol warga: **`btn-var2`** (`Cek Status` → `Sonner` toast) & **`btn-var3`** (`Batalkan` → `dialog-var1` konfirmasi `CANCELLED`).
   - **Trigger Simulasi Discreet**: Tautan teks muted tepat di bawah kartu (`Simulasi: Selesaikan Pembayaran Bank →`).
   - **Kondisi Timeout (`00:00`)**: Transisi ke `EXPIRED`, tampilkan `dialog-var1` expired, klik OK kembali ke Layar 3.

5. **Layar 5 — Pembayaran Sukses (`SuccessScreen`)**
   - Kolom terpusat `max-w-lg mx-auto`.
   - Ikon sukses Emerald, ringkasan `Nomor NTPN BPD`, `Kendaraan`, `Periode Pajak`, `Masa Pajak Baru`, `Total Dibayar`, `Metode Bayar: QRIS Dinamis BPD DIY`.
   - CTA: **`btn-var1`** (`Buka Dokumen e-SKKP Sah`) → Layar 6; **`btn-var2`** (`Kembali ke Beranda`) → Layar 1.

6. **Layar 6 — Dokumen Digital Sah e-SKKP (`EskkpScreen`)**
   - Kolom terpusat `max-w-lg mx-auto`, memakai **`card-var6`** (varian Official Paper) dengan Kop Pemda DIY ([Pemda-DIY-Emblem.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Pemda-DIY-Emblem.svg)), watermark samar `DIY`, `badge-var4` (`SAH ELEKTRONIK`), **`table-var2`** (`Komponen`, `Pokok`, `Denda`, `Jumlah`, `TOTAL PELUNASAN SAH`), `NTPN`, dan mini `QRCodeSVG` verifikasi polisi.
   - Aksi bawah: **`btn-var1`** (`Unduh Dokumen PDF Resmi` → loading + `Sonner` toast + `@media print`), **`btn-var2`** (`Bagikan` → **`dialog-var2`** salin ringkasan), dan `Selesai` → Layar 1.

7. **Seamless Dev/API Inspector (`DevInspectorSheet`)**
   - **Pemicu Seamless**: Teks/pil kecil beropasitas rendah (`opacity-60 hover:opacity-100 text-[11px] text-slate-400`) di baris paling bawah footer front-office (`Mode Prototype • Inspector API (Ctrl+Shift+I)`).
   - **Isi Drawer (`Sheet`)**:
     - Header menampilkan badge state machine aktif + **dua tombol UI eksklusif pengembang**: **`Buka ERD Canvas (#/erd)`** (`Ctrl/Cmd+Shift+E`) dan **`Buka Design System (#/design-system)`** (`Ctrl/Cmd+Shift+D`) yang menutup drawer dan membawa tim ke halaman masing-masing.
     - **Tab 1 — Alur & State (`@reui/stepper` + `@reui/timeline`)**: 6 langkah integrasi interaktif.
     - **Tab 2 — Live API Trace**: Terminal `#020617` berisi log JSON `<pre>` dalam sistem monospace (`--font-mono`) dan metadata trace `.font-tabular`.
     - **Tab 3 — Kontrol Simulasi**: `Simulasi Pembayaran QRIS Sukses`, `Percepat Timer → Expired (3 dtk)`, dan `Reset Seluruh Data Sesi`.

8. **Halaman Khusus Interactive ERD Canvas (`ErdCanvasPage` pada `#/erd` — Dev-Only, Pra-Design Token)**
   - **Tujuan:** Memberikan kanvas arsitektur basis data interaktif berbasis [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md) (`?raw`) agar tim backend (Kominfo JSS, Samsat DIY, Bank BPD DIY) dan pemilik produk dapat meninjau & mengunci seluruh 27 tabel, relasi FK, kedaulatan data 3 pihak, serta contoh baris data sebelum implementasi Design Tokens dan layar UI dimulai.
   - **Komponen & Fitur Utama (diadaptasi dari [references/ErdCanvasPage.jsx](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/references/ErdCanvasPage.jsx)):**
     - **Toolbar Header**: Tombol kembali (`#/`), judul `Interactive ERD Canvas — JSS × Samsat DIY × Bank BPD DIY`, badge total entitas (`27 Tabel`), kontrol Zoom (`-`, persentase, `+`), `Fit Screen`, dan `Reset View`.
     - **Filter 6 Kategori Prefiks**: `Semua Tabel (27)`, `ref_ (4)`, `ms_ (4)`, `sys_ (3)`, `cfg_ (2)`, `trx_ (11)`, dan `log_ (3)` dengan kode warna pastel per prefiks (meredupkan tabel lain saat kategori dipilih).
     - **Navigasi 6 Swimlane Alur Optimal** (dari `docs/ERD.md` §5.2): `01. IDENTITAS SSO JSS, KEAMANAN & REFERENSI`, `02. OBJEK PAJAK, TAGIHAN TAHUNAN & FIFO`, `03. BILLING AKUMULASI & ATOMIC LOCK SAMSAT`, `04. DYNAMIC QRIS ASPI & SETTLEMENT BPD DIY`, `05. CHAIN WEBHOOK, NOTIFIKASI & e-SKKP SAH`, dan `06. REKONSILIASI EOD, CRON UNLOCK & AUDIT` dengan animasi pan/zoom otomatis ke swimlane terpilih.
     - **Interaksi Klik Tabel (`ErdDataViewerPage` pada `#/erd/data` — tanpa `react-router-dom`)**: Mengklik entitas mana pun di canvas atau tombol `DBeaver Grid` menavigasi ke halaman penuh `#/erd/data?table=<nama_tabel>&tab=<data|columns|ddl>` dengan **Database Navigator** (tree 27 tabel + search + 7 filter chips), **Multi-Tab Bar**, serta **3 Sub-Tab**: **Data (DBeaver Grid)** dari `src/data/erdSampleData.ts` (seluruh NIK *masked* `347101******0002`), **Kolom & Kamus** (dengan klik Referensi FK), dan **DDL SQL** (+ tab `+TRG`/`+VIEW` terekstrak otomatis dari `docs/ERD.md?raw`).

9. **Halaman Khusus Design System (`DesignSystemScreen` pada `#/design-system` — Dev-Only)**
   - **Tujuan:** Halaman terpisah khusus tim developer & UI/UX designer untuk melihat, memelihara, menguji responsivitas, dan menyalin Variant ID seluruh komponen terdaftar `@reui` & `src/components/ds/`.
   - **Header Internal Dev:** Judul `JSS PKB Design System & Variant Registry`, badge jumlah varian terdaftar, pencarian cepat by Variant ID (`card-var1`, `btn-var1`), filter kategori (`Semua`, `Foundations`, `Cards`, `Buttons`, `Badges & Alerts`, `Tables & Dialogs`), dan tombol **`Kembali ke Prototype PKB`** (`#/`).
   - **Bagian Foundations (`FoundationTokensSection`):**
     - Swatches seluruh token warna (`brand-*`, `surface-*`, `status-*`) lengkap dengan kode hex & CSS var.
     - Skala tipografi tunggal `Inter` (`400`–`900`) & spesimen `.font-tabular` (`tabular-nums`, `"tnum" 1, "cv05" 1`) serta catatan `--font-mono` sistem khusus blok kode dev.
     - Skala radius/spacing dan pratinjau aset resmi [Pemda-DIY-Emblem.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Pemda-DIY-Emblem.svg) & [Bank-BPD-DIY.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Bank-BPD-DIY.svg).
   - **Bagian Katalog Varian Komponen (`VariantShowcaseCard`):**
     - Merender komponen asli langsung dari `src/components/ds/` (`card-var1..6`, `btn-var1..3`, `badge-var1..4`, `alert-var1..3`, `table-var1..2`, `dialog-var1..2`) dalam berbagai state (*default*, *menunggak*, *berjalan*, *lunas*, *loading*, *disabled*).
     - Setiap kartu showcase menampilkan:
       - **Variant ID Pill + Tombol `Copy Variant ID`** (klik menyalin mis. `card-var1` ke clipboard + memunculkan `Sonner` toast).
       - Label **Basis `@reui`** (`Card`, `@reui/badge`, dll.) & tag **Dipakai di Layar** (`Layar 1`, `Layar 2`, dst.).
       - **Toggle Lebar Preview (`Mobile 390px` vs `Full Width`)** per kartu atau global toolbar untuk mengecek langsung tampilan komponen pada lebar ponsel vs lebar penuh desktop.

---

## 8. State Machine, Kontrak Data TypeScript, & Jembatan Handover Backend

### 8.1. State Machine Transaksi Frontend (`src/state/transactionMachine.ts`)

```mermaid
stateDiagram-v2
    [*] --> IDLE
    IDLE --> TAHUN_LOADED : SELECT_VEHICLE
    TAHUN_LOADED --> DETAIL_CONFIRMED : SELECT_ACCUMULATION
    DETAIL_CONFIRMED --> INITIATED : CLICK_PAY_QRIS
    INITIATED --> BILLING_LOCKED : SAMSAT_LOCK_OK
    BILLING_LOCKED --> QRIS_GENERATED : BPD_QRIS_OK
    QRIS_GENERATED --> PAID : SIMULATE_BANK_PAYMENT
    PAID --> SETTLED : SAMSAT_SETTLE_OK
    SETTLED --> IDLE : RETURN_HOME

    BILLING_LOCKED --> EXPIRED : TIMER_TIMEOUT
    QRIS_GENERATED --> EXPIRED : TIMER_TIMEOUT
    EXPIRED --> DETAIL_CONFIRMED : ACK_EXPIRED

    BILLING_LOCKED --> CANCELLED : CONFIRM_CANCEL
    QRIS_GENERATED --> CANCELLED : CONFIRM_CANCEL
    CANCELLED --> DETAIL_CONFIRMED : ACK_CANCEL
```

### 8.2. Kontrak Data & Service Port (`src/types/pkb.ts` & `src/services/taxService.ts`)

Seluruh tipe dan interface berikut mencerminkan 1:1 struktur payload di [docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md) Bab 6.3 serta selaras dengan [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md):

```ts
export type TransactionStatus =
  | 'IDLE'
  | 'TAHUN_LOADED'
  | 'DETAIL_CONFIRMED'
  | 'INITIATED'
  | 'BILLING_LOCKED'
  | 'QRIS_GENERATED'
  | 'PAID'
  | 'SETTLED'
  | 'EXPIRED'
  | 'CANCELLED';

export interface VehicleSummary {
  nopol: string;
  merk: string;
  tipe: string;
  no_rangka: string;
  no_mesin: string;
  masa_pajak: string;
  status_tagihan: 'MENUNGGAK_2_TAHUN' | 'PERIODE_BERJALAN' | 'LUNAS';
  tagihan: {
    periode_akumulasi: number[];
    total_nominal: number;
    ada_denda: boolean;
  };
}

export interface UnpaidYearItem {
  card_num: number;
  tahun: number;
  status: 'TERTUNGGAK' | 'BERJALAN';
  label: string;
  jatuh_tempo: string;
  pokok_pkb: number;
  pokok_swdkllj: number;
  pokok_pkb_swdkllj: number;
  denda_pkb: number;
  denda_swdkllj: number;
  denda: number;
  subtotal: number;
}

export interface PaidHistoryItem {
  tahun: number;
  nominal: number;
  pokok_pkb: number;
  pokok_swdkllj: number;
  denda_pkb: number;
  denda_swdkllj: number;
  ntpn: string;
  status: 'LUNAS';
  tgl_bayar: string;
  masa_pajak_baru: string;
}

export interface TaxYearsResponse {
  nopol: string;
  unpaid_years: UnpaidYearItem[];
  total_akumulasi: number;
  paid_history: PaidHistoryItem[];
}

export interface BillingDetailResponse {
  nopol: string;
  periode: string;
  is_accumulated: boolean;
  pkb_pokok: number;
  swdkllj_pokok: number;
  pnbp: number;
  denda_pkb: number;
  denda_swdkllj: number;
  denda_akumulasi: number;
  total_akumulasi: number;
  masa_pajak_baru: string;
}

export interface BillingCreateRequest {
  trx_kominfo_id: string;
  nopol: string;
  periode: string;
  total_nominal: number;
}

export interface BillingCreateResponse {
  status: 'BILLING_LOCKED';
  billing_samsat_id: string;
  trx_kominfo_id: string;
  bpd_trx_id: string;
  nopol: string;
  periode: string;
  total_nominal: number;
  qr_string: string;
  expired_at: string;
  merchant: string;
  pjp: string;
}

export interface PaymentSuccessWebhookPayload {
  billing_samsat_id: string;
  nopol: string;
  periode: string;
  ntpn: string;
  status: 'SETTLED';
  total_bayar: number;
  masa_pajak_baru: string;
  skkp_download_url: string;
}

export interface ITaxIntegrationService {
  getVehicles(): Promise<{ nik: string; nama_pemilik: string; data_kendaraan: VehicleSummary[] }>;
  getTaxYears(nopol: string): Promise<TaxYearsResponse>;
  getBillingDetail(nopol: string): Promise<BillingDetailResponse>;
  createBillingAndQris(req: BillingCreateRequest): Promise<BillingCreateResponse>;
  checkBillingStatus(billingSamsatId: string): Promise<{ status: 'PENDING' | 'SETTLED' | 'EXPIRED' }>;
  cancelBilling(billingSamsatId: string): Promise<{ status: 'CANCELLED' }>;
  simulatePaymentSettlement(billing: BillingCreateResponse): Promise<PaymentSuccessWebhookPayload>;
}
```

### 8.3. Panduan Swap-in Produksi untuk Back-End & Front-End Developer

1. **Saat Prototype Selesai & Diserahkan ke BE/FE**:
   - Backend Kominfo (JSS BFF) menyiapkan endpoint sesuai Bab 5 & Bab 6 Blueprint Optimal (`/pajak/kendaraan`, `/pajak/nopol/{nopol}/tahun`, `/pajak/nopol/{nopol}/detail`, `/pajak/billing/create`, `/pajak/status`, `DELETE /pajak/billing/{id}`) yang mengekstrak NIK terenkripsi dari server-side session dan memanggil API Samsat DIY melalui mTLS.
   - Front-End Developer cukup membuat file baru `src/services/httpTaxService.ts` yang mengimplementasikan `ITaxIntegrationService` menggunakan `fetch()` / TanStack Query ke BFF Kominfo, lalu menukar injeksi provider di `src/main.tsx` / `usePkbSession.tsx`.
   - Tidak ada komponen UI di `src/components/ds/` atau `src/features/pkb/screens/*` yang perlu diubah strukturnya saat transisi dari mock ke API produksi.
   - Baik `DevInspectorSheet` maupun akses UI ke `#/design-system` dapat dinonaktifkan otomatis di build produksi publik melalui feature flag env (`VITE_ENABLE_INSPECTOR=false`).

---

## 9. Roadmap Eksekusi (BMad Epics & Stories) & Checklist Handover

Seluruh rencana eksekusi sudah dipecah menjadi ticket tree resmi BMad pada [_bmad-output/initiative-pkb-web-prototype/tickets/](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/tickets/tickets.toml):

| Epic | Stories | Deliverable Utama |
|---|---|---|
| **Epic 1: Pondasi Aplikasi Statis, ERD Canvas (`#/erd`), Design System ReUI, & Lapisan Mock Kontrak** | 1.1 Init Vite + React + TS + Tailwind v4 + ReUI `base-nova` + `mermaid`<br>1.5 *(HITL Gate Pra-Design Token)* Interactive ERD Canvas (`#/erd`) + `erdSampleData.ts` 27 tabel<br>1.2 Design Tokens JSS, Tipografi, & Aset SVG Resmi<br>1.3 Kontrak TS, Mock Tax Adapter, & Transaction State Machine<br>1.4 Variant Registry (`src/components/ds/`) & Halaman Showcase Dev-Only (`#/design-system`) | Project scaffold berjalan, `#/erd` tervalidasi bersama BE sebelum Design Tokens, `@reui` & CSS tokens siap, unit state machine teruji, kerangka `#/design-system` siap |
| **Epic 2: Implementasi 6 Layar Inti Layanan PKB Responsif (via Variant DS)** | 2.1 Layar 1 & Layar 2 (`card-var1..4`, `btn-var1..2`, `badge-var1..4`, `alert-var1`, `dialog-var1`)<br>2.2 Layar 3 (`card-var5`, `alert-var2`, `table-var1`)<br>2.3 Layar 4 (`card-var6` QRIS, `btn-var3`, Cancel/Expired)<br>2.4 Layar 5, Layar 6 (`card-var6` e-SKKP, `table-var2`, `dialog-var2`) & Update Sesi | Seluruh 6 layar responsif clickable, semua varian tampil live di `#/design-system`, status kendaraan update lunas per sesi |
| **Epic 3: Seamless Dev/API Inspector Drawer & Kesiapan Handover** | 3.1 Trigger Seamless, `DevInspectorSheet`, & Pintu Eksklusif `#/erd` + `#/design-system`<br>3.2 Refactor Sweep, Audit DS-First Mutation, QA Mobile/Desktop, & Build Statis `dist/` | Aplikasi static SPA siap preview & handover penuh tanpa deviasi komponen |

### Artefak Pendamping BMad di Repositori

- **Aturan Kerja Agent & Developer:** [AGENTS.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/AGENTS.md)
- **Implementation Task Plan, Checklist AI & Skill Mapping (PM):** [IMPLEMENTATION_TASKS_PKB_WEB.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/IMPLEMENTATION_TASKS_PKB_WEB.md)
- **Canonical ERD & PostgreSQL 16+ DDL:** [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md)
- **Initiative Spec:** [initiative-pkb-web-prototype.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/initiative-pkb-web-prototype.md)
- **Prototype Plan (PM):** [prototype-plan-pkb-web.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/prototype-plan-pkb-web/prototype-plan-pkb-web.md)
- **Design System (UX Visual):** [DESIGN.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/ux-pkb-web/DESIGN.md)
- **Experience Spec (UX Flows & States):** [EXPERIENCE.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/ux-pkb-web/EXPERIENCE.md)
- **Architecture Spine (Invariants & Seed):** [architecture-pkb-web.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/architecture-pkb-web/architecture-pkb-web.md)
- **Ticket Tree & Stories:** [tickets.toml](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/tickets/tickets.toml)

---

### Checklist Kesiapan Handover (Pra-Eksekusi)

- [x] Dokumen spesifikasi arsitektur basis data & ERD kanonis ([docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md), 27 tabel, 6 swimlane, DDL PostgreSQL 16+) selesai disusun dan lulus verifikasi 6 poin (`T-0.2`).
- [x] Seluruh keputusan bentuk website, scope 6 layar, state edge-case, halaman dev-only `#/erd` (pra-Design Token) & `#/design-system`, dan mekanisme Dev Inspector disepakati.
- [x] Aturan wajib **DS-First Mutation** (`src/components/ds/`) dan **Mandatory AI Checklist** (`IMPLEMENTATION_TASKS_PKB_WEB.md`) terkunci di `AD-7`, `AD-8`, dan `AGENTS.md`.
- [x] Registry resmi ReUI (`@reui`, style `base-nova`, Free Open-Source) diverifikasi langsung terhadap endpoint `reui.io/r/registry.json` & `base-nova/*.json`.
- [x] Kontrak data API mock dipetakan 1:1 ke `docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md` dan `docs/ERD.md`, serta mematuhi proteksi NIK masked (UU PDP No. 27/2022).
- [x] Tabel Matriks Tech Stack tersedia untuk Front-End Developer sebelum memutuskan framework produksi.
- [ ] **Langkah Berikutnya**: Memulai eksekusi **Task `T-0.1` → `T-1.1` → `T-1.3` (`#/erd` Gate)** ([IMPLEMENTATION_TASKS_PKB_WEB.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/IMPLEMENTATION_TASKS_PKB_WEB.md)) / **Epic 1 Story `1.1` → `1.5`** (`bmad-build`).
