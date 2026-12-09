---
name: pkb-web-prototype
type: architecture-spine
purpose: build-substrate
altitude: initiative
paradigm: Ports and Adapters (Hexagonal UI-Service Boundary) + Explicit Finite State Machine + Living Design System Registry
scope: Prototype website statis clickable Layanan PKB JSS (Mobile-First + Desktop Adaptif + Dev Design System + Handover-Ready FE/BE)
status: final
created: '2026-11-25'
updated: '2026-11-26'
binds: [R1, R2, R3, R4, R5, R6, R7, R8, R9, R10, R11, R12, C1, C2, C3, C4, C5, C6]
sources:
  - _bmad-output/initiative-pkb-web-prototype/initiative-pkb-web-prototype.md
  - _bmad-output/initiative-pkb-web-prototype/ux-pkb-web/DESIGN.md
  - _bmad-output/initiative-pkb-web-prototype/ux-pkb-web/EXPERIENCE.md
  - docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md
  - docs/ERD.md
---

# Architecture Spine — pkb-web-prototype

## Design Paradigm

Aplikasi menggunakan pola **Ports & Adapters (Hexagonal UI-Service Boundary)** dipadukan dengan **Explicit Finite State Machine** untuk siklus transaksi PKB serta **Single-Source Living Design System Registry** untuk konsistensi komponen UI. Lapisan halaman front-office (`src/features/pkb/screens/*`) tidak pernah membaca data mentah JSON secara langsung dan tidak membuat komponen styling ad-hoc; seluruh akses data melewati port kontrak `ITaxIntegrationService` (`src/services/taxService.ts`), transisi status dikendalikan oleh reducer murni (`src/state/transactionMachine.ts`), dan seluruh varian visual dikonsumsi melalui `src/components/ds/*` yang juga dirender langsung pada halaman dev-only `#/design-system`.

```mermaid
flowchart LR
    ReUI["@reui base-nova (reui & ui)"] --> DS["DS Variant Layer (src/components/ds/*)"]
    DS --> UI["Front-Office Screens (src/features/pkb/screens/*)"]
    DS --> Catalog["Dev Design System (#/design-system)"]
    UI --> Store["Session Store & Hooks (src/state)"]
    Inspector["DevInspectorSheet"] -->|"Exclusive UI Link"| Catalog
    Inspector -->|"Exclusive UI Link"| ErdCanvas["Interactive ERD Canvas (#/erd)"]
    ErdDoc["docs/ERD.md?raw + erdSampleData.ts"] --> ErdCanvas
    Inspector --> Store
    Store --> FSM["Transaction State Machine (src/state/transactionMachine.ts)"]
    Store --> Port["ITaxIntegrationService Port (src/services/taxService.ts)"]
    Port -.->|"Prototype Phase"| Mock["MockTaxServiceAdapter (src/data/mockVehicles.ts)"]
    Port -.->|"Production Handover"| Rest["BffRestTaxAdapter (Kominfo /api/v2 & /pajak/*)"]
```

## Invariants & Rules

### AD-1 — Isolasi Registry Resmi @reui (`base-nova` Free Open-Source)

- **Binds:** R2, C3
- **Prevents:** Inkonsistensi komponen UI, duplikasi gaya CSS manual, dan kebocoran dependensi berbayar ReUI Pro saat handover.
- **Rule:** Seluruh elemen antarmuka (tombol, kartu, badge, alert, modal, sheet, tabel, stepper, timeline, toast) wajib dipasang melalui shadcn CLI memakai style `base-nova` dan registry `@reui` Free Open-Source (`https://reui.io/r/<style>/<name>.json`). Primitif `@reui` khusus (`alert`, `badge`, `frame`, `stepper`, `timeline`) diletakkan di `src/components/reui/` dan primitif stock `base-nova` di `src/components/ui/`; komponen fitur dilarang memodifikasi source primitif kecuali token tema CSS.

### AD-2 — Pemisahan Port Layanan API & Mock Adapter

- **Binds:** R4, R10
- **Prevents:** Ketergantungan UI terhadap struktur data mock sehingga FE/BE developer harus menulis ulang layar saat menyambungkan API Kominfo/Samsat.
- **Rule:** Seluruh operasi inquiry kendaraan, daftar tahun FIFO, detail billing, create billing, status check, dan cancel billing wajib didefinisikan pada interface TypeScript `ITaxIntegrationService` dengan bentuk DTO yang identik dengan payload kontrak Bab 6.3 di `BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md`. Pergantian ke backend nyata di masa depan hanya mengganti implementasi `MockTaxServiceAdapter` dengan adapter HTTP/WebSocket tanpa mengubah komponen UI.

### AD-3 — Penegakan Formal State Machine & Aturan FIFO

- **Binds:** R5, R6, R7, R8, C2, C5
- **Prevents:** Transisi status transaksi ilegal (misal dari `IDLE` langsung ke `SETTLED` atau melewati `BILLING_LOCKED`) dan pelanggaran urutan pembayaran FIFO multi-tahun.
- **Rule:** Setiap perubahan status transaksi wajib melewati fungsi transisi murni `transitionTransaction(state, event)` yang menolak transisi di luar graf resmi (`IDLE` → `INITIATED` → `BILLING_LOCKED` → `QRIS_GENERATED` → `PAID` → `SETTLED`, serta cabang `BILLING_LOCKED`/`QRIS_GENERATED` → `EXPIRED` | `CANCELLED`). Pada Layar 2, pilihan tahun tertunggak selalu dikunci menjadi satu unit akumulasi sekuensial FIFO tanpa pemilihan tahun lompat.

### AD-4 — Proteksi Data NIK & Larangan Dialog Native Browser

- **Binds:** C1, C4
- **Prevents:** Kebocoran NIK plaintext pada client/URL (UU PDP No. 27/2022) serta pengalaman UI terputus akibat `alert()`/`confirm()` bawaan browser.
- **Rule:** Seluruh tipe data client, mock JSON, URL/hash, dan terminal log di Dev Inspector hanya boleh menyimpan dan menampilkan NIK dalam format masked (`347101******0002`). Seluruh interaksi konfirmasi dan notifikasi wajib memakai `AlertDialog`, `Dialog`, atau `Sonner` toast dari registry `base-nova`; pemanggilan `window.alert`, `window.confirm`, dan `window.prompt` dilarang di seluruh codebase.

### AD-5 — Isolasi UI Warga terhadap Dev/API Inspector & Kontrol Simulasi

- **Binds:** R9, R10
- **Prevents:** Pengotoran antarmuka publik oleh elemen teknis/debug seperti pada `prototype_mobile_pkb.html` versi awal.
- **Rule:** Seluruh telemetri API trace, badge state machine internal, stepper alur sistem, tombol `Percepat Expired`, `Reset Sesi`, serta tombol navigasi menuju `#/erd` dan `#/design-system` harus berada di dalam komponen `DevInspectorSheet` yang bernilai `open = false` saat aplikasi dimuat. Pemicu di footer harus ber-opasitas rendah dan tidak menyerupai tombol aksi utama; hanya satu tautan simulasi bayar yang sangat halus diperbolehkan pada area footer kartu QRIS Layar 4.

### AD-6 — Routing Statis & Optimasi Aset Brand Lokal

- **Binds:** R1, R3
- **Prevents:** Kegagalan route 404 saat build statis di-deploy ke static host (GitHub Pages / Vercel / subfolder) dan pembengkakan ukuran bundle awal akibat aset SVG besar.
- **Rule:** Navigasi antar-6 layar inti maupun halaman dev (`#/erd`, `#/erd/data?table=<nama>&tab=<data|columns|ddl>`, `#/design-system`) menggunakan state layar terkelola yang disinkronkan ke URL hash (`#/vehicles`, `#/years/:nopol`, `#/erd`, `#/erd/data`, `#/design-system`, dst.), bukan *server-dependent browser history path* tanpa fallback. Aset [Pemda-DIY-Emblem.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Pemda-DIY-Emblem.svg) (1,3 MB) dan [Bank-BPD-DIY.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Bank-BPD-DIY.svg) direferensikan melalui modul aset statis (bukan diduplikasi inline di komponen), dengan catatan optimasi raster/SVG untuk tahap produksi.

### AD-7 — Living Design System Registry, Variant ID & DS-First Mutation Rule

- **Binds:** R2, R11, C6
- **Prevents:** *Design system drift*, duplikasi markup kartu/tombol antar halaman, dan ketidaksinkronan antara tampilan front-office dengan katalog komponen developer.
- **Rule:** Seluruh varian komponen yang dipakai pada halaman front-office (`src/features/pkb/`) wajib diekstrak ke `src/components/ds/` dengan Variant ID stabil berpola `<category>-var<n>` (seperti `card-var1`, `btn-var1`) dan dirender langsung di halaman `#/design-system` via `src/features/design-system/registry.tsx`. Akses UI ke `#/design-system` hanya boleh ditempatkan di dalam `DevInspectorSheet` (ditambah URL hash langsung `#/design-system`), tanpa tautan di header/footer warga. Setiap permintaan perubahan visual atau struktur komponen di halaman front-office wajib dieksekusi oleh agent melalui lapisan `src/components/ds/` (memperbarui varian eksisting atau mendaftarkan Variant ID baru) — dilarang menambal styling ad-hoc secara lokal di file layar front-office.

### AD-8 — Interactive ERD Canvas (#/erd) Single-Source dari docs/ERD.md & Pre-Design-Token Backend Gate

- **Binds:** R12, C1
- **Prevents:** Ketidaksinkronan antara dokumen arsitektur basis data backend (`docs/ERD.md`) dan implementasi DTO/UI prototype, serta keterlambatan validasi skema sebelum Design Tokens dikerjakan.
- **Rule:** Halaman `#/erd` & `#/erd/data` (`src/features/erd/ErdCanvasPage.tsx` + `ErdDataViewerPage.tsx` + `erdDdlParser.ts`) wajib mengimpor blok Mermaid `erDiagram` dan DDL PostgreSQL 16+ secara langsung dari `docs/ERD.md?raw` (tanpa menduplikasi definisi tabel maupun DDL di TSX), menampilkan 27 tabel, 6 swimlane `PROTOTYPE_SWIMLANES`, filter 6 prefiks (`ref_`, `ms_`, `sys_`, `cfg_`, `trx_`, `log_`), serta memuat data sampel bebas halusinasi & aman UU PDP (NIK *masked* `347101******0002`, nol secret/kredensial nyata) dari `src/data/erdSampleData.ts`. Implementasi `#/erd` dijalankan segera setelah scaffold `Story 1.1` sebagai gerbang validasi (`HITL`) sebelum `Story 1.2` (Design Tokens) dan `Story 1.3` (DTO & Mock Adapter).

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Naming (files, components, variants) | File komponen PascalCase (`VehicleCard.tsx`), modul varian DS (`CardVariants.tsx`), Variant ID lowercase kebab (`card-var1`, `btn-var1`), hooks & state camelCase (`usePkbSession.ts`, `transactionMachine.ts`), tipe DTO PascalCase (`BillingCreateResponse`). |
| Data & formats (uang, tanggal, ID) | Nominal uang selalu integer Rupiah (`number`), diformat via helper tunggal `formatRupiah(amount)` dengan `tabular-nums`; Nopol dinormalisasi tanpa spasi pada key lookup namun dirender format baku (`AB 2481 XZ`). |
| State & cross-cutting (audit trace, timer) | Setiap pemanggilan `ITaxIntegrationService` otomatis memancarkan event trace terstruktur ke ring-buffer Inspector store. |

## Stack

| Name | Version |
| --- | --- |
| Vite | 8.3.8 |
| React | 19.3.1 |
| React DOM | 19.3.1 |
| TypeScript | 7.0.2 |
| Tailwind CSS | 4.3.5 |
| @tailwindcss/vite | 4.3.5 |
| @base-ui/react | 1.9.0 |
| shadcn CLI | 4.23.0 |
| lucide-react | 1.80.0 |
| qrcode.react | 4.2.0 |
| sonner | 2.0.8 |
| mermaid | 11.x |
| class-variance-authority | 0.7.1 |
| clsx | 2.1.1 |
| tailwind-merge | 3.7.1 |
| tw-animate-css | 1.4.0 |

## Structural Seed

```text
pajakkendaraan/
  assets/                               # Aset SVG resmi existing (Pemda-DIY-Emblem.svg, Bank-BPD-DIY.svg)
  docs/
    BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md
    ERD.md                              # Kanonik PostgreSQL 16+ ERD & DDL (27 tabel, 6 swimlane, sumber #/erd?raw)
  components.json                       # Konfigurasi shadcn CLI + registry @reui (style: base-nova)
  index.html                            # Entry HTML + Google Fonts tunggal Inter (400..900)
  package.json                          # Dependensi minimal static SPA (incl. mermaid)
  src/
    main.tsx                            # Root mount + Toaster provider
    index.css                            # Tailwind v4 @import + JSS Design Tokens (:root & @theme inline)
    assets/                             # Re-export atau salinan teroptimasi logo Pemda DIY & Bank BPD DIY
    types/
      pkb.ts                            # Kontrak DTO API v2/v1 & TransactionState union types
    data/
      mockVehicles.ts                   # Dataset mock AB 2481 XZ & AB 1892 YQ + narasi 6 langkah
      erdSampleData.ts                  # Metadata & data sampel 27 tabel ERD (NIK masked)
    services/
      taxService.ts                     # Port interface ITaxIntegrationService
      mockTaxService.ts                 # Implementasi MockTaxServiceAdapter (simulated latency & traces)
    state/
      transactionMachine.ts             # Pure FSM reducer & validasi transisi state
      usePkbSession.tsx                 # Context/store sesi dinamis (kendaraan lunas per sesi + log trace)
    components/
      ui/                               # Komponen stock base-nova dari shadcn CLI
      reui/                             # Komponen custom @reui (alert, badge, frame, stepper, timeline)
      ds/                               # Single-source Variant Layer (<category>-var<n>: CardVariants, ButtonVariants, BadgeVariants, AlertVariants, TableVariants, DialogVariants)
      shared/                           # AppShell, AppHeaderBar, BillingBreakdownTable, ConfirmActionDialog
    features/
      erd/                              # Dev-only #/erd & #/erd/data (ErdCanvasPage, ErdDataViewerPage, erdDdlParser)
      pkb/
        screens/                        # VehiclesScreen, TaxYearsScreen, BillingDetailScreen, QrisScreen, SuccessScreen, EskkpScreen
      design-system/                    # Dev-only #/design-system showcase (DesignSystemScreen, registry.tsx, VariantShowcaseCard, FoundationTokensSection)
      inspector/
        DevInspectorSheet.tsx           # Sheet drawer tertutup default + tombol buka #/erd & #/design-system
    lib/
      utils.ts                          # cn(), formatRupiah(), normalizeNopol()
```

## Capability → Architecture Map

| Capability / Area | Lives in | Governed by |
| --- | --- | --- |
| R1 (Mobile-first + Hybrid Adaptive Desktop) | `src/components/shared/AppShell.tsx`, `src/features/pkb/screens/*` | AD-6, DESIGN.md, EXPERIENCE.md |
| R2 (@reui base-nova Registry) | `components.json`, `src/components/reui/*`, `src/components/ui/*` | AD-1 |
| R3 (JSS Theme + SVG Assets) | `src/index.css`, `src/assets/*` | AD-6, DESIGN.md |
| R4 (Service Port & Mock Adapter) | `src/types/pkb.ts`, `src/services/taxService.ts`, `src/services/mockTaxService.ts` | AD-2, AD-4 |
| R5–R8 (6 Layar PKB, FIFO, QRIS, Expired/Cancel, e-SKKP, Sesi Dinamis) | `src/features/pkb/screens/*`, `src/state/transactionMachine.ts`, `src/state/usePkbSession.tsx` | AD-3, AD-4, AD-7 |
| R9 (Seamless Dev/API Inspector Drawer) | `src/features/inspector/DevInspectorSheet.tsx` | AD-5 |
| R10 (Handover Docs & Tech Matrix) | `BLUEPRINT_PROTOTYPE_WEB_PKB.md`, `IMPLEMENTATION_TASKS_PKB_WEB.md`, `docs/ERD.md`, `AGENTS.md`, `_bmad-output/*` | AD-2, AD-8 |
| R11, C6 (Living Design System Showcase & DS-First Mutation Rule) | `src/components/ds/*`, `src/features/design-system/*`, `DevInspectorSheet.tsx` | AD-7, DESIGN.md, EXPERIENCE.md |
| R12 (Interactive ERD Canvas `#/erd` & Pre-Design-Token Gate) | `docs/ERD.md`, `src/data/erdSampleData.ts`, `src/features/erd/*`, `DevInspectorSheet.tsx` | AD-5, AD-6, AD-8 |

## Deferred

- **Produksi Auth SSO & BFF Proxy (mTLS + HMAC + AES-256 Session):** Didelegasikan ke tim Backend Kominfo/Samsat sesuai Bab 5 & Bab 7 `BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md`; frontend statis hanya memegang kontrak `ITaxIntegrationService`.
- **Error States Lanjutan (`409 Conflict`, `503`, `403`, `PAID_PENDING_SETTLE`, `MANUAL_REVIEW`) & Pajak 5 Tahunan:** Tidak diimplementasikan di prototype v1 berdasarkan keputusan ruang lingkup; disiapkan slot perluasan pada `transactionMachine.ts` dan `taxService.ts`.
- **Server-side PDF Rendering & Public QR Verification Page:** Simulasi unduh PDF memakai toast feedback di prototype; generator PDF e-SKKP resmi diterbitkan oleh layanan Samsat (`skkp_download_url`).
- **Pilihan Framework Produksi Final (Next.js vs Vite vs Integration ke Portal JSS):** Diserahkan kepada Front-End Developer melalui Tabel Matriks Pemilihan Tech Stack di `BLUEPRINT_PROTOTYPE_WEB_PKB.md`.
