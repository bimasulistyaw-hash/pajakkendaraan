# Implementation Task Plan — Prototype Website Statis Layanan PKB JSS

**Disusun melalui Lensa:** `bmad-agent-pm` (John, Product Manager) × `bmad-agent-ux-designer` (Sally) × `bmad-agent-architect` (Winston)  
**Dokumen Acuan Utama:** [BLUEPRINT_PROTOTYPE_WEB_PKB.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/BLUEPRINT_PROTOTYPE_WEB_PKB.md) · [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md)  
**Backlog BMad Terkait:** [tickets.toml](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/tickets/tickets.toml) · [DESIGN.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/ux-pkb-web/DESIGN.md) · [EXPERIENCE.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/ux-pkb-web/EXPERIENCE.md) · [architecture-pkb-web.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/architecture-pkb-web/architecture-pkb-web.md)  
**Tanggal:** 26 November 2026  
**Target Output:** Prototype Website Statis *Clickable* (Vite 8 + React 19 + TS 7 + Tailwind CSS v4 + `@reui` `base-nova` Free OSS + `mermaid`), dilengkapi **Halaman Interactive ERD Canvas (`#/erd`) sebagai gerbang validasi arsitektur backend lebih awal (pra-Design Token)** dan **Halaman Dev-Only Design System (`#/design-system`)** untuk pemeliharaan varian (`card-var1`, `btn-var1`, dst.), di-poles penuh dengan `/impeccable` (*Operate Mode*), dan siap *handover* ke tim Front-End & Back-End.

---

## 1. Prinsip Urutan Eksekusi Ideal & Aturan Wajib Agent (*DS-First* & *Mandatory AI Checklist*)

Urutan task disusun untuk meminimalkan *rework*, mengunci ketangguhan backend sebelum UI dibangun, menjaga UI warga bersih, dan memastikan **Single Source of Truth** untuk skema basis data maupun komponen antarmuka:

1. **Konteks, Spesifikasi ERD & Gate Kualitas Lebih Dulu (`Fase 0`)**: Agent membaca kontrak blueprint, memfinalisasi spesifikasi PostgreSQL 16+ [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md) (`T-0.2` — **selesai `[x]`**), serta memuat `impeccable` context + `craft-floor.md` (`T-0.1`) agar terhindar dari anti-pattern visual.
2. **Pondasi Scaffold + `@reui` + `mermaid` (`Fase 1A` / `Story 1.1`)**: Menyiapkan Vite 8 + React 19 + TS 7 + Tailwind v4, `components.json` (`base-nova`), alias `"cn"`, primitif `@reui`, serta pustaka `mermaid` untuk merender diagram ERD.
3. **Interactive ERD Canvas (`#/erd`) & DBeaver Data Viewer (`#/erd/data`) Backend Sign-Off Gate (`Fase 1B` / `Story 1.5` — Pra-Design Token)**: Sebelum masuk implementasi Design Tokens dan UI warga, bangun halaman `#/erd` dan `#/erd/data` (`ErdCanvasPage.tsx` + `ErdDataViewerPage.tsx` + `erdDdlParser.ts` + `erdSampleData.ts` berbasis `docs/ERD.md?raw`) terlebih dahulu. Tujuannya agar pemilik produk dan tim backend dapat menginspeksi seluruh 27 tabel, 6 swimlane, relasi, DDL/Trigger/View, dan data sampel secara interaktif dan mengunci desain backend sebelum prototype UI dibuat.
4. **Design Tokens JSS + Aset SVG Resmi (`Fase 1C` / `Story 1.2`)**: Setelah gerbang `#/erd` disetujui (`HITL`), terapkan token warna, tipografi `Plus Jakarta Sans` + `JetBrains Mono`, dan wrapper SVG Pemda DIY & Bank BPD DIY.
5. **Kontrak TypeScript (Selaras `docs/ERD.md`) + Mock Service + State Machine (`Fase 2` / `Story 1.3`)**: Membangun *Ports & Adapters* (`ITaxIntegrationService` ↔ `MockTaxServiceAdapter`) dan reducer `transactionMachine.ts` sebelum layar warga ditulis.
6. **Shell Responsif & Kerangka Halaman Dev Design System `#/design-system` (`Fase 3` / `Story 1.4`)**: Membangun *Hybrid Adaptive Shell* (footer warga tetap bersih dengan 1 trigger seamless `DevInspectorSheet`, **tanpa link `#/erd` maupun `#/design-system` di UI warga**), sekaligus mendirikan wadah **Variant Registry (`src/components/ds/`) & Halaman `#/design-system`**.
7. **Design-Extract-Register pada 6 Layar Front-Office (`Fase 4`) → Pintu Eksklusif `#/erd` & `#/design-system` di `DevInspectorSheet` (`Fase 5`)**: Setiap komponen Layar 1–6 diekstrak ke `src/components/ds/` dengan Variant ID (`card-var1..6`, `btn-var1..3`, dst.) dan otomatis tampil live di `#/design-system`. `DevInspectorSheet` menjadi pintu UI eksklusif untuk membuka `#/erd` dan `#/design-system`.
8. **Dedicated `/impeccable` Craft, Audit & Polish Pass (`Fase 6`) → QA Engineering & Handover Gate (`Fase 7`)**: Poles tipografi, spasi, kontras, mikro-interaksi, kejelasan copy Indonesia, ketahanan *edge-case*, verifikasi visual screenshot mobile & desktop untuk `#!/`, `#/erd`, **dan** `#/design-system`, serta audit kepatuhan aturan *DS-First Mutation*.

> [!IMPORTANT] Aturan Wajib Checklist Eksekusi AI (`IMPLEMENTATION_TASKS_PKB_WEB.md`)
> 1. Kolom **`Checklist AI`** pada Tabel Master di bawah adalah **sumber pelacakan progres wajib** selama pengerjaan prototype.
> 2. **Setiap kali AI selesai mengerjakan satu task dan seluruh kriteria verifikasinya lulus**, AI **WAJIB segera mencentang baris task tersebut (`[ ]` → `[x]`)** pada file `IMPLEMENTATION_TASKS_PKB_WEB.md` sebelum berpindah ke task berikutnya atau mengakhiri sesi/respon.
> 3. **Dilarang mencentang `[x]`** untuk task yang belum tuntas penuh, masih terdapat error TypeScript/build, atau belum diverifikasi sesuai kriteria task.

> [!IMPORTANT] Aturan Wajib Agent: Perubahan Komponen Front-Office Harus Melalui Design System
> 1. Seluruh komponen reusable di halaman front-office (`src/features/pkb/`) wajib berasal dari `src/components/ds/` dengan Variant ID tetap (`<category>-var<n>`).
> 2. **Jika ada permintaan perubahan visual atau struktur komponen di halaman front-office, agent WAJIB mengubahnya melalui lapisan `src/components/ds/`** (memperbarui Variant ID terkait agar front-office & `#/design-system` tetap sinkron, atau membuat Variant ID baru mis. `card-var7` dan mendaftarkannya ke `registry.tsx`).
> 3. **Dilarang keras** menambal styling secara ad-hoc/inline di dalam file layar `src/features/pkb/screens/*`.

---

## 2. Tabel Master Urutan Implementation Tasks & Mapping Skills

> [!IMPORTANT] Wajib Baca Kolom `Skills Wajib Digunakan Agent` & Centang Kolom `Checklist AI`
> Setiap task di bawah mencantumkan **skill resmi yang terpasang di repositori/lingkungan ini**. Agent pelaksana **wajib membaca `SKILL.md` (dan file `reference/*.md` terkait untuk `/impeccable`)** sebelum mengeksekusi task pada baris tersebut, serta **wajib mengupdate `[ ]` → `[x]` pada kolom `Checklist AI`** setelah task selesai dan terverifikasi.

| Checklist AI | Order | Task ID | Nama Task | BMad Story | Dependensi | Output / File Target Utama | Skills Wajib Digunakan Agent |
|---|---|---|---|---|---|---|---|
| `[x]` | **01** | `T-0.1` | Sinkronisasi Konteks BMad, UX Spine & Setup `impeccable` (`Operate Mode`) | Pra-1.1 | — | Memahami kontrak `DESIGN.md`, `EXPERIENCE.md`, `architecture-pkb-web.md`; run `impeccable context` & baca `craft-floor.md` | `bmad-agent-pm`, `bmad-ux`, `impeccable` (`context`, `reference/operate.md`, `reference/craft-floor.md`) |
| `[x]` | **02** | `T-0.2` | Penyusunan Dokumen Spesifikasi Arsitektur Basis Data & ERD Kanonis (27 Tabel, 6 Swimlane, DDL PostgreSQL 16+) | Pra-1.1 | — | `docs/ERD.md` (100% sinkron dengan live payload `prototype_mobile_pkb.html` & `BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md`, 6 swimlane `PROTOTYPE_SWIMLANES`, UU PDP masked NIK `347101******0002`) | `bmad-agent-architect`, `postgresql-table-design`, `supabase-postgres-best-practices`, `database-schema-designer` |
| `[x]` | **03** | `T-1.1` | Scaffold Minimum Vite 8 + React 19 + TS 7 + Tailwind CSS v4 (+ `mermaid` & hash route `#/`/`#/erd`) | `1.1` | `T-0.1`, `T-0.2` | `package.json` (incl. `mermaid`), `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/lib/utils.ts` | `bmad-build`, `bmad-architecture` |
| `[x]` | **04** | `T-1.2` | Konfigurasi `components.json` & Instalasi Komponen Resmi `@reui` (`base-nova` Free OSS) | `1.1` | `T-1.1` | `components.json`, `src/components/reui/*`, `src/components/ui/*`, fix alias `"cn"` | `bmad-build`, `bmad-agent-dev`, `react-best-practices` |
| `[x]` | **05** | `T-1.3` | **Bangun Halaman Interactive ERD Canvas (`#/erd`), DBeaver Data Viewer (`#/erd/data`) & Sample Data 27 Tabel (Pra-Design Token Backend Gate)** | `1.5` *(HITL)* | `T-1.2` | `src/features/erd/erdDdlParser.ts` (`docs/ERD.md?raw` DDL/Trigger/View), `src/data/erdSampleData.ts` (27 tabel zero-hallucination, NIK masked), `src/features/erd/ErdCanvasPage.tsx` (6 swimlane, filter 6 prefiks, pan/zoom/fit), `src/features/erd/ErdDataViewerPage.tsx` (DBeaver Grid penuh: Navigator, Multi-Tab, `Data`, `Kolom & Kamus`, `DDL SQL` + `+TRG`/`+VIEW`, `#/erd/data?table=...&tab=...`) | `bmad-build`, `bmad-agent-architect`, `postgresql-table-design`, `supabase-postgres-best-practices`, `database-schema-designer`, `react-best-practices` |
| `[x]` | **06** | `T-1.4` | Implementasi Design Tokens JSS, Tipografi (`Plus Jakarta Sans` + `JetBrains Mono`) & Integrasi Aset SVG | `1.2` | `T-1.3` | `src/index.css`, `index.html` (Google Fonts), `src/assets/brand.ts` (`Pemda-DIY-Emblem.svg` & `Bank-BPD-DIY.svg`) | `bmad-build`, `bmad-ux`, `impeccable` (`colorize`, `typeset`, `reference/craft-floor.md`) |
| `[x]` | **07** | `T-2.1` | Definisikan Kontrak DTO API v2/v1 (`pkb.ts`, selaras `docs/ERD.md`) & Helper Format Finansial | `1.3` | `T-1.3` | `src/types/pkb.ts`, `src/lib/utils.ts` (`formatRupiah`, `normalizeNopol`, `formatCountdown`) | `bmad-build`, `bmad-agent-architect`, `bmad-agent-dev` |
| `[x]` | **08** | `T-2.2` | Bangun Dataset Mock Terisolasi & `ITaxIntegrationService` (`MockTaxServiceAdapter`) | `1.3` | `T-2.1` | `src/data/mockVehicles.ts`, `src/services/taxService.ts`, `src/services/mockTaxService.ts` | `bmad-build`, `bmad-architecture` |
| `[x]` | **09** | `T-2.3` | Implementasi Pure Finite State Machine (`transactionMachine.ts`) & Dynamic Session Store (termasuk route `#/erd` & `#/design-system`) | `1.3` | `T-2.2` | `src/state/transactionMachine.ts`, `src/state/usePkbSession.tsx` (status lunas dinamis, trace buffer, hash routing `#/`, `#/erd`, & `#/design-system`) | `bmad-build`, `bmad-agent-dev`, `react-best-practices` |
| `[x]` | **10** | `T-3.1` | Bangun `AppShell` Hybrid Adaptive, `AppHeaderBar`, Footer Seamless Inspector-Only & Global `Toaster` (`Sonner`) | `1.2`, `2.1` | `T-1.4`, `T-2.3` | `src/components/shared/AppShell.tsx`, `src/components/shared/AppHeaderBar.tsx`, `src/main.tsx` (footer warga bersih tanpa link `#/erd` maupun `#/design-system`) | `bmad-build`, `impeccable` (`shape`, `layout`, `adapt`), `responsive-design`, `mobile-app-ui-design` |
| `[x]` | **11** | `T-3.2` | Bangun Struktur Varian Shared Awal (`btn-var1..3`, `badge-var1..4`, `alert-var1..3`, `table-var1..2`, `dialog-var1..2`) di `src/components/ds/` | `1.4`, `2.1` | `T-1.4`, `T-3.1` | `src/components/ds/ButtonVariants.tsx`, `BadgeVariants.tsx`, `AlertVariants.tsx`, `TableVariants.tsx`, `DialogVariants.tsx` | `bmad-build`, `impeccable` (`extract`, `clarify`, `reference/operate.md`), `react-best-practices` |
| `[x]` | **12** | `T-3.3` | Bangun Halaman Showcase Dev-Only (`#/design-system`) + `FoundationTokensSection` + `VariantShowcaseCard` (`Copy ID` & Toggle `390px`/`Fluid`) | `1.4` | `T-1.4`, `T-3.2` | `src/features/design-system/registry.tsx`, `DesignSystemScreen.tsx`, `FoundationTokensSection.tsx`, `VariantShowcaseCard.tsx` | `bmad-build`, `bmad-agent-ux-designer`, `impeccable` (`document`, `extract`, `layout`), `responsive-design` |
| `[x]` | **13** | `T-4.1` | Implementasi Layar 1 (`VehiclesScreen`): Ekstrak `card-var1` & `card-var2` ke `src/components/ds/`, daftarkan ke `#/design-system`, & rakit Dashboard Daftar Kendaraan | `2.1` | `T-3.1`, `T-3.3` | `src/components/ds/CardVariants.tsx` (`card-var1`, `card-var2`), `registry.tsx`, `src/features/pkb/screens/VehiclesScreen.tsx` | `bmad-build`, `bmad-ux`, `impeccable` (`extract`, `layout`, `adapt`), `mobile-app-ui-design`, `responsive-design` |
| `[x]` | **14** | `T-4.2` | Implementasi Layar 2 (`TaxYearsScreen`): Ekstrak `card-var3`, `card-var4`, `card-var5` ke `src/components/ds/`, daftarkan ke `#/design-system`, & rakit FIFO + Arsip | `2.1` | `T-4.1` | `src/components/ds/CardVariants.tsx` (`card-var3..5`), `registry.tsx`, `src/features/pkb/screens/TaxYearsScreen.tsx` | `bmad-build`, `bmad-ux`, `impeccable` (`extract`, `layout`, `clarify`), `responsive-design` |
| `[x]` | **15** | `T-4.3` | Implementasi Layar 3 (`BillingDetailScreen`): Reuse `card-var5`, `alert-var2`, `table-var1`, `btn-var1` untuk Rincian Resmi & Samsat Lock | `2.2` | `T-4.2` | `src/features/pkb/screens/BillingDetailScreen.tsx` (100% konsumsi Variant ID dari `src/components/ds/`) | `bmad-build`, `impeccable` (`harden`, `layout`), `responsive-design` |
| `[x]` | **16** | `T-4.4` | Implementasi Layar 4 (`QrisScreen`): Ekstrak `card-var6` (QRIS) ke `src/components/ds/`, Timer 15:00, Cancel/Expired & Trigger Discreet | `2.3` | `T-4.3` | `src/components/ds/CardVariants.tsx` (`card-var6` QRIS), `registry.tsx`, `src/features/pkb/screens/QrisScreen.tsx` | `bmad-build`, `impeccable` (`extract`, `harden`, `clarify`, `animate`), `mobile-app-ui-design` |
| `[x]` | **17** | `T-4.5` | Implementasi Layar 5 (`SuccessScreen`), Layar 6 (`EskkpScreen` — `card-var6` Paper & `table-var2`), & Pembaruan Status Lunas Sesi | `2.4` | `T-4.4` | `src/components/ds/CardVariants.tsx` (`card-var6` e-SKKP), `registry.tsx`, `SuccessScreen.tsx`, `EskkpScreen.tsx` | `bmad-build`, `bmad-ux`, `impeccable` (`extract`, `typeset`, `delight`, `adapt`), `react-best-practices` |
| `[x]` | **18** | `T-5.1` | Implementasi Seamless Trigger, `DevInspectorSheet` (`Stepper`, `Timeline`, JSON Trace, Simulasi & Reset), + Tombol Eksklusif Buka `#/erd` & `#/design-system` | `3.1` | `T-4.5` | `src/features/inspector/DevInspectorSheet.tsx` (pintu UI eksklusif menuju `#/erd` & `#/design-system` + shortcut `Ctrl/Cmd+Shift+I`, `Ctrl/Cmd+Shift+E`, `Ctrl/Cmd+Shift+D`) | `bmad-build`, `impeccable` (`quieter`, `distill`), `react-best-practices` |
| `[x]` | **19** | `T-6.1` | **UI Craft Pass 1 (`/impeccable`)**: Audit Visual Slop, Kepatuhan DS-First (`src/components/ds/`), Tipografi, Warna & Ikonografi `lucide-react` | `3.2` | `T-5.1` | Audit `src/components/ds/*`, `src/features/pkb/*`, `#/erd`, & `#/design-system` terhadap `craft-floor.md` (nol styling ad-hoc di front-office; perbaikan dieksekusi di `src/components/ds/`) | `impeccable` (`extract`, `typeset`, `colorize`, `layout`, `reference/craft-floor.md`), `bmad-agent-ux-designer` |
| `[x]` | **20** | `T-6.2` | **UI Craft Pass 2 (`/impeccable`)**: Copywriting, Purposeful Motion (`150–250ms`) & Edge-Case Hardening | `3.2` | `T-6.1` | Polishing microcopy ID, transisi layar/modal, `prefers-reduced-motion`, long-text/overflow (`min-w-0`), timer cleanup (di dalam `src/components/ds/`, `#/erd`, & screens) | `impeccable` (`clarify`, `animate`, `harden`) |
| `[x]` | **21** | `T-6.3` | **UI Craft Pass 3 (`/impeccable`)**: Adaptasi Mobile `390px`, Tablet `768px`, Desktop `1280px` & Print e-SKKP (Front-Office, `#/erd`, & `#/design-system`) | `3.2` | `T-6.2` | Verifikasi touch target `>=44px`, thumb-zone mobile, grid 2-col desktop, layout `#/erd` & `#/design-system` (`390px`/`Fluid`), `@media print` e-SKKP | `impeccable` (`adapt`), `responsive-design`, `mobile-app-ui-design` |
| `[x]` | **22** | `T-6.4` | **UI Craft Pass 4 (`/impeccable`)**: Critique, Technical Audit, Screenshot Verification (`#/`, `#/erd`, `#/design-system`) & Final Polish | `3.2` | `T-6.3` | Run `impeccable.cmd shot` (`#/`, `#/erd`, `#/design-system`), `detect --json`, tutup seluruh temuan P0/P1 dari `critique` & `audit`, final `polish` | `impeccable` (`critique`, `audit`, `polish`), `web-design-guidelines` |
| `[ ]` | **23** | `T-7.1` | Audit Performa React, Code Review Multi-Lensa (cek nol bypass `src/components/ds/` & nol plaintext NIK di `erdSampleData.ts`) & Verifikasi Build Statis (`dist/`) | `3.2` | `T-6.4` | `npx tsc --noEmit`, `npm run build`, verifikasi preview di browser localhost (`#/`, `#/erd`, `#/design-system`), hapus file contoh tak terpakai | `react-best-practices`, `bmad-code-review`, `verification`, `bmad-agent-dev` |
| `[ ]` | **24** | `T-7.2` | Pengujian Alur E2E (Opsional/Handover), Refresh `AGENTS.md` & Penutupan Epic BMad | `3.2` | `T-7.1` | Test suite E2E (jika diminta), update SHA & command live di `AGENTS.md`, jalankan `tickets.py` & `retrospective` | `bmad-qa-generate-e2e-tests`, `bmad-project-context`, `bmad-retrospective`, `bmad-agent-po` |

---

## 3. Rincian Mendetail Implementation Tasks per Fase

### Fase 0 — Pra-Eksekusi, Spesifikasi ERD & Sinkronisasi Konteks
**Skills:** `bmad-agent-pm`, `bmad-ux`, `bmad-agent-architect`, `postgresql-table-design`, `supabase-postgres-best-practices`, `database-schema-designer`, `impeccable` (`context`, `reference/operate.md`, `reference/craft-floor.md`)

- **Task `T-0.1`: Persiapan Konteks & Quality Floor**
  - **Tujuan:** Menyelaraskan seluruh batas produk, desain, arsitektur, aturan checklist AI, dan *DS-First Mutation Rule* sebelum kode ditulis.
  - **Langkah Teknis:**
    1. Baca penuh [BLUEPRINT_PROTOTYPE_WEB_PKB.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/BLUEPRINT_PROTOTYPE_WEB_PKB.md), [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md), [DESIGN.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/ux-pkb-web/DESIGN.md), [EXPERIENCE.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/ux-pkb-web/EXPERIENCE.md), dan [architecture-pkb-web.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/architecture-pkb-web/architecture-pkb-web.md).
    2. Jalankan `.agents/skills/impeccable/scripts/impeccable.cmd context --target .` (jika launcher tidak tersedia, baca `DESIGN.md` & `craft-floor.md` langsung).
    3. Kunci mode surface **`Operate`** untuk layar transaksi warga dan **`Operate/Read`** untuk halaman dev (`#/erd` dan `#/design-system`).
  - **Acceptance Criteria:**
    - **Given** repositori pre-scaffold saat ini, **When** agent memulai eksekusi, **Then** agent telah memuat daftar larangan `craft-floor.md`, aturan *DS-First Mutation*, aturan centang `Checklist AI`, dan status story `1.1` dari `_bmad/method/scripts/tickets.py next`.

- **Task `T-0.2`: Penyusunan Dokumen Spesifikasi Arsitektur Basis Data & ERD Kanonis (`[x]` Selesai)**
  - **Tujuan:** Menyelaraskan seluruh entitas basis data PostgreSQL 16+ untuk tim backend 3 instansi (Kominfo JSS × Samsat DIY × Bank BPD DIY) terhadap live payload [prototype_mobile_pkb.html](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/prototype_mobile_pkb.html) dan [docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md).
  - **Output Terverifikasi:** [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md) (27 tabel, 6 prefiks, 6 swimlane `PROTOTYPE_SWIMLANES`, 42 FK, 73 indeks, 18 trigger, lolos audit 6-poin `erd-verifier` dan kompatibel dengan parser `ErdCanvasPage`).

---

### Fase 1A — Pondasi Scaffold, `@reui` Registry & Dependensi `mermaid`
**Skills:** `bmad-build`, `bmad-architecture`, `bmad-agent-dev`, `react-best-practices`

- **Task `T-1.1`: Scaffold Minimum Vite 8 + React 19 + TS 7 + Tailwind CSS v4 (+ `mermaid`)** (`Story 1.1`)
  - Inisialisasi `package.json` dengan versi terpin: `react@^19.3.1`, `react-dom@^19.3.1`, `lucide-react@^1.80.0`, `qrcode.react@^4.2.0`, `sonner@^2.0.8`, `mermaid@^11.x`, `class-variance-authority@^0.7.1`, `clsx@^2.1.1`, `tailwind-merge@^3.7.1`, `@base-ui/react@^1.9.0`, serta devDependencies `vite@^8.3.8`, `typescript@^7.0.2`, `tailwindcss@^4.3.5`, `@tailwindcss/vite@^4.3.5`, `tw-animate-css@^1.4.0`.
  - Konfigurasi `vite.config.ts` & `tsconfig.json` (termasuk type import Vite `?raw` via `vite/client`) dengan path alias `@/*` → `./src/*` dan `"cn"` → `./src/lib/utils.ts`.
  - Siapkan router hash ringan awal (`#/` dan `#/erd`) di `App.tsx` tanpa menambah `react-router-dom`.
  - **Verifikasi:** `npx tsc --noEmit` & `npm run build` exit code `0`.

- **Task `T-1.2`: Konfigurasi `components.json` & Instalasi Resmi `@reui` (`base-nova` Free OSS)** (`Story 1.1`)
  - Buat `components.json` (`"style": "base-nova"`, `"rsc": false`, `"iconLibrary": "lucide"`, `"@reui": "https://reui.io/r/{style}/{name}.json"`).
  - Jalankan CLI resmi:
    ```bash
    npx shadcn@latest add @reui/alert @reui/badge @reui/frame @reui/stepper @reui/timeline
    npx shadcn@latest add @reui/c-button-1 @reui/c-card-1 @reui/c-alert-dialog-1 @reui/c-dialog-1 @reui/c-sheet-1 @reui/c-table-1 @reui/c-tabs-1 @reui/c-sonner-1 @reui/c-avatar-1 @reui/c-separator-1 @reui/c-scroll-area-1
    ```
  - Verifikasi resolusi `import { cn } from "cn"` di `src/components/reui/*.tsx` dan bersihkan contoh unused di `src/components/examples/`.

---

### Fase 1B — Halaman Interactive ERD Canvas (`#/erd`) & Backend Sign-Off Gate (Pra-Design Token)
**Skills:** `bmad-build`, `bmad-agent-architect`, `postgresql-table-design`, `supabase-postgres-best-practices`, `database-schema-designer`, `react-best-practices`

> [!IMPORTANT] Tujuan Gerbang Pra-Design Token (`Story 1.5` — `HITL`)
> Task `T-1.3` **wajib dieksekusi dan disetujui terlebih dahulu sebelum `T-1.4` (Design Tokens) dan `T-2.1` (DTO & Mock Adapter)** agar seluruh skema 27 tabel, kedaulatan 3 instansi, dan alur data backend dapat ditinjau secara visual di browser melalui `#/erd` sebelum masuk ke pembangunan antarmuka prototype.

- **Task `T-1.3`: Implementasi `ErdCanvasPage.tsx` (`#/erd`), `ErdDataViewerPage.tsx` (`#/erd/data`), `erdDdlParser.ts` & `erdSampleData.ts`** (`Story 1.5`)
  - **Langkah Teknis:**
    1. Buat `src/features/erd/erdDdlParser.ts` dan `src/data/erdSampleData.ts` bertipe TypeScript penuh yang mengekstrak `CREATE TABLE`, indeks, komentar, trigger (`+TRG`), dan view FIFO (`+VIEW`) langsung dari `docs/ERD.md?raw`, dilengkapi contoh baris zero-hallucination untuk **seluruh 27 tabel** sesuai `docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md` & `prototype_mobile_pkb.html` (tag kepemilikan `KOMINFO/JSS`, `SAMSAT DIY`, `BPD DIY`, `SHARED/INFRA`, **0 plaintext NIK** — seluruh contoh NIK berbentuk masked `347101******0002`).
    2. Buat `src/features/erd/ErdCanvasPage.tsx` mengadaptasi [references/ErdCanvasPage.jsx](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/references/ErdCanvasPage.jsx) ke TypeScript + `@reui`/`base-nova`:
       - Import langsung `import erdDocument from "../../../docs/ERD.md?raw"` sebagai sumber diagram tunggal (*single source of truth*).
       - Terapkan konfigurasi `PROTOTYPE_SWIMLANES` (6 tahap) & `SCHEMA_CATEGORIES` (`ALL: 27`, `ref_: 4`, `ms_: 4`, `sys_: 3`, `cfg_: 2`, `trx_: 11`, `log_: 3`) persis dari [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md) §5.2.
       - Sediakan fitur interaktif: pan canvas, wheel-zoom, tombol Zoom In (`+`), Zoom Out (`-`), Fit Screen, Reset View, filter kategori prefiks, tombol fokus per swimlane dengan smooth pan/zoom, serta styling warna pastel per prefiks tabel.
    3. Buat `src/features/erd/ErdDataViewerPage.tsx` mengadaptasi [references/ErdDataViewerPage.jsx](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/references/ErdDataViewerPage.jsx) menggunakan hash router `#/erd/data?table=<nama_tabel>&tab=<data|columns|ddl>` (tanpa `react-router-dom`) untuk menampilkan **Database Navigator**, **Multi-Tab Bar**, serta **3 Sub-Tab**: **Data (DBeaver Grid)**, **Kolom & Kamus** (dengan klik Referensi FK), dan **DDL SQL** (+ tab `+TRG`/`+VIEW` dengan syntax highlighting kontras tinggi, Copy SQL, & Download `.sql`).
    4. Pada tahap pra-design-token ini, rute `#/` sementara menampilkan gerbang pengantar singkat dengan tombol langsung menuju **`#/erd` (Interactive ERD Canvas)** dan **`#/erd/data` (DBeaver Grid)**; setelah `Epic 2` & `Story 3.1` selesai, `#/` penuh menjadi Layar 1 Warga dan akses UI ke `#/erd` dipindahkan eksklusif ke `DevInspectorSheet`.
  - **Verifikasi:**
    - Membuka `#/erd` merender 27/27 entitas & 6 swimlane tanpa error parsing Mermaid.
    - Filter prefiks (total 27 tabel), fokus 6 swimlane, pan/zoom, dan klik node langsung membuka `ErdDataViewerPage` (`#/erd/data?table=<nama_tabel>&tab=data`) berfungsi lancar.
    - `npx tsc --noEmit` & `npm run build` lulus; audit 7-gerbang mengonfirmasi 27/27 tabel & 354/354 kolom sinkron, 100% FK referential integrity, dan bebas plaintext NIK 16-digit.

---

### Fase 1C — Design Tokens JSS, Tipografi & Optimasi Aset SVG Resmi
**Skills:** `bmad-build`, `bmad-ux`, `impeccable` (`colorize`, `typeset`, `reference/craft-floor.md`)

- **Task `T-1.4`: Design Tokens JSS, Tipografi & Optimasi Wrapper Aset Brand** (`Story 1.2`, setelah `T-1.3` disetujui)
  - Muat `Plus Jakarta Sans` & `JetBrains Mono` di `index.html`, definisikan CSS tokens `DESIGN.md` di `src/index.css` (termasuk `.font-mono-tabular`, selection theme, custom scrollbar, focus ring).
  - Buat `src/assets/brand.ts` mengekspor URL statis [Pemda-DIY-Emblem.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Pemda-DIY-Emblem.svg) dan [Bank-BPD-DIY.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Bank-BPD-DIY.svg) secara tunggal.

---

### Fase 2 — Lapisan Domain, Mock Service Adapter & State Machine
**Skills:** `bmad-build`, `bmad-architecture`, `bmad-agent-architect`, `bmad-agent-dev`, `react-best-practices`

- **Task `T-2.1`: Kontrak DTO API v2/v1 (`src/types/pkb.ts`) & Helper Utilitas** (`Story 1.3`, bergantung pada `T-1.3`)
  - Definisikan seluruh interface DTO Bab 6.3 Blueprint Optimal yang sudah diselaraskan dengan [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md) (`VehicleSummary`, `TaxYearsResponse`, `BillingDetailResponse`, `BillingCreateResponse`, `PaymentSuccessWebhookPayload`, `TraceLogEntry`) serta type `AppRoute = 'vehicles' | 'years' | 'detail' | 'qris' | 'success' | 'document' | 'design-system' | 'erd'`.
  - Lengkapi `src/lib/utils.ts` dengan `formatRupiah()`, `normalizeNopol()`, `formatCountdown()`, `maskChassisOrEngine()`.

- **Task `T-2.2`: Dataset Mock Terisolasi & `ITaxIntegrationService` (`MockTaxServiceAdapter`)** (`Story 1.3`)
  - Buat `src/data/mockVehicles.ts` (profil `Raden Mas Danang P.`, NIK masked `347101******0002`, `AB 2481 XZ` & `AB 1892 YQ`, narasi 6 langkah).
  - Buat `src/services/taxService.ts` & `src/services/mockTaxService.ts` lengkap dengan trace emitter.

- **Task `T-2.3`: Pure State Machine (`transactionMachine.ts`) & Dynamic Session Store (`usePkbSession.tsx`)** (`Story 1.3`)
  - Implementasikan reducer murni `transitionTransaction(state, event)` menegakkan graf resmi (`IDLE` → `TAHUN_LOADED` → `DETAIL_CONFIRMED` → `INITIATED` → `BILLING_LOCKED` → `QRIS_GENERATED` → `PAID` → `SETTLED` + `EXPIRED`/`CANCELLED`).
  - Implementasikan `usePkbSession.tsx` mendukung status kendaraan lunas dinamis per sesi, `accelerateExpiryTo(3)`, `resetSession()`, serta sinkronisasi hash route `#/...` (termasuk `#/erd` dan `#/design-system`) tanpa mengubah progres transaksi warga di latar belakang saat masuk/keluar halaman dev.

---

### Fase 3 — App Shell Responsif, Varian Shared Awal & Halaman Showcase `#/design-system`
**Skills:** `bmad-build`, `bmad-agent-ux-designer`, `impeccable` (`shape`, `layout`, `adapt`, `extract`, `document`, `clarify`, `reference/operate.md`), `responsive-design`, `mobile-app-ui-design`, `react-best-practices`

- **Task `T-3.1`: `AppShell`, `AppHeaderBar`, Footer Seamless Inspector-Only & Global `Sonner` Toaster** (`Story 1.2`, `2.1`)
  - Bangun `AppHeaderBar.tsx` (gradien JSS `#073A74` → `#0A4F9D` → `#0D63C4`, Back button `>=44px`, Emblem Pemda DIY, `badge-var1`).
  - Bangun `AppShell.tsx` dengan mode lebar `wide` (`max-w-5xl`, Layar 1–3) dan `focused` (`max-w-lg`, Layar 4–6).
  - **Aturan Ketat Footer Warga:** Footer hanya menampilkan keterangan singkat portal Pemda DIY dan **1 pemicu seamless** `"Inspector API (Ctrl+Shift+I)"` bernada netral pudar — **tidak ada tautan atau tombol `#/erd` maupun `#/design-system` di UI/footer warga**.
  - Pasang `<Toaster position="top-center" richColors />` di `src/main.tsx`.

- **Task `T-3.2`: Komponen Varian Shared Dasar di `src/components/ds/`** (`Story 1.4`, `2.1`)
  - Bangun dan ekspor varian awal di atas `@reui` `base-nova`:
    - `ButtonVariants.tsx`: `btn-var1` (JSS Primary Gradient CTA), `btn-var2` (Secondary/Neutral Action), `btn-var3` (Destructive/Cancel Action).
    - `BadgeVariants.tsx`: `badge-var1` (Info/Brand), `badge-var2` (Danger/Tertunggak), `badge-var3` (Warning/Berjalan), `badge-var4` (Success/Lunas/SAH).
    - `AlertVariants.tsx`: `alert-var1` (Info Sinkronisasi), `alert-var2` (Warning Samsat Lock 15 Menit), `alert-var3` (Success Lunas Semua).
    - `TableVariants.tsx`: `table-var1` (Ringkasan Rincian Layar 3), `table-var2` (Tabel Resmi 4-Kolom e-SKKP Layar 6).
    - `DialogVariants.tsx`: `dialog-var1` (Confirmation `AlertDialog` keluar JSS, cancel billing, expired notice), `dialog-var2` (`Dialog` Bagikan e-SKKP).

- **Task `T-3.3`: Halaman Khusus Design System Showcase Dev-Only (`#/design-system`)** (`Story 1.4`)
  - **Tujuan:** Memberikan 1 halaman terpisah khusus tim developer & UI/UX designer untuk melihat, menguji, dan memelihara seluruh komponen `@reui` terdaftar & varian `src/components/ds/`.
  - **Langkah Teknis:**
    1. Buat `src/features/design-system/registry.tsx` sebagai sumber metadata terpusat (`id`, `name`, `category`, `reuiBase`, `usedInScreens`, `description`, dan fungsi `renderPreview()` yang me-render komponen asli dari `src/components/ds/` dalam multi-state).
    2. Buat `FoundationTokensSection.tsx` menampilkan: Color Swatches (hex + CSS var), Typography Ramp (`Plus Jakarta Sans` & `JetBrains Mono tabular-nums`), Radius/Spacing Scale, serta pratinjau aset SVG resmi.
    3. Buat `VariantShowcaseCard.tsx` berisi:
       - Badge ID menonjol (mis. `card-var1`) + **tombol sekali-klik `Copy Variant ID`** (menyalin teks ID ke clipboard & memunculkan `Sonner` toast).
       - Info `Basis @reui` & tag `Dipakai di Layar`.
       - **Toggle lebar preview `Mobile (390px)` vs `Full Width`** (di toolbar global maupun per kartu) untuk mengecek langsung responsivitas komponen di dalam frame simulasi lebar `390px` vs lebar penuh kontainer.
    4. Buat `DesignSystemScreen.tsx` lengkap dengan tombol header `"Kembali ke Prototype PKB"`, search bar Variant ID/nama, filter kategori (`Semua`, `Foundations`, `Cards`, `Buttons`, `Badges & Alerts`, `Tables & Dialogs`), dan empty-search recovery button.
  - **Verifikasi:** Mengakses `#/design-system` merender seluruh token fondasi & komponen varian awal dengan fitur `Copy Variant ID` dan toggle `390px`/`Full Width` berfungsi mulus.

---

### Fase 4 — Implementasi 6 Layar Inti PKB (Pola Build in `src/components/ds/` → Register → Compose)
**Skills:** `bmad-build`, `bmad-ux`, `impeccable` (`extract`, `layout`, `typeset`, `clarify`, `harden`, `animate`, `delight`), `responsive-design`, `mobile-app-ui-design`, `react-best-practices`

- **Task `T-4.1`: Layar 1 (`VehiclesScreen`) — `card-var1` & `card-var2`** (`Story 2.1`)
  - Ekstrak & desain **`card-var1`** (*Vehicle Action Card*: mendukung status `MENUNGGAK_2_TAHUN`, `PERIODE_BERJALAN`, dan `LUNAS` dalam sesi) serta **`card-var2`** (*Citizen Profile Summary Card*: inisial `DP`, NIK masked `347101******0002`, ikon `Landmark` `lucide-react`) di `src/components/ds/CardVariants.tsx`.
  - Daftarkan `card-var1` & `card-var2` ke `src/features/design-system/registry.tsx` agar langsung tampil multi-state di `#/design-system`.
  - Rakit `VehiclesScreen.tsx` memakai `card-var2`, `alert-var1`, grid responsif `card-var1`, mitra SVG `Bank-BPD-DIY.svg`, dan `dialog-var1` saat tombol Back header ditekan.

- **Task `T-4.2`: Layar 2 (`TaxYearsScreen`) — `card-var3`, `card-var4`, & `card-var5`** (`Story 2.1`)
  - Ekstrak **`card-var3`** (*Tax Year Unpaid Card FIFO*), **`card-var4`** (*Paid Archive History Card*), dan **`card-var5`** (*Highlight Total / Accumulation Box*) ke `src/components/ds/CardVariants.tsx`, lalu daftarkan ke `registry.tsx`.
  - Rakit `TaxYearsScreen.tsx`: 1 kolom di mobile, `7:5` di desktop; `@reui/frame` memisahkan grup atas (FIFO tanpa checkbox lompat tahun + `card-var5` + `btn-var1`, atau `alert-var3` jika sudah lunas di sesi) dan grup bawah (`card-var4` + `btn-var2` `Bukti e-SKKP`).

- **Task `T-4.3`: Layar 3 (`BillingDetailScreen`)** (`Story 2.2`)
  - Rakit ulang memakai komponen terdaftar (`table-var1`, `alert-var2` Samsat Lock, `card-var5`, `btn-var1` dengan loading lock mencegah *double submit*).
  - Layout 2 kolom (`7:5`) di desktop, 1 kolom di mobile.

- **Task `T-4.4`: Layar 4 (`QrisScreen`) — `card-var6` (QRIS)** (`Story 2.3`)
  - Ekstrak **`card-var6` (mode QRIS)** ke `src/components/ds/CardVariants.tsx` (header `QRIS` + `Bank-BPD-DIY.svg`, merchant `SAMSAT PROVINSI DIY`, `QRCodeSVG` ber-badge `BPD`, nominal `tabular-nums`) dan daftarkan ke `registry.tsx`.
  - Rakit `QrisScreen.tsx` (`max-w-lg mx-auto`), timer `15:00` terisolasi agar tidak memicu re-render satu halaman tiap detik, `btn-var2` (`Cek Status` → `Sonner` toast), `btn-var3` (`Batalkan` → `dialog-var1`), handling `EXPIRED`, dan **1 link simulasi halus** di bawah tombol warga.

- **Task `T-4.5`: Layar 5 (`SuccessScreen`), Layar 6 (`EskkpScreen` — `card-var6` Paper) & Update Sesi Lunas** (`Story 2.4`)
  - Ekstrak **`card-var6` (mode Official e-SKKP Paper)** ke `src/components/ds/CardVariants.tsx` (Kop [Pemda-DIY-Emblem.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Pemda-DIY-Emblem.svg), watermark samar `DIY`, `badge-var4`, `table-var2`, blok `NTPN` + mini `QRCodeSVG`) dan daftarkan ke `registry.tsx`.
  - Rakit `SuccessScreen.tsx` & `EskkpScreen.tsx` (`max-w-lg mx-auto`) beserta pembaruan status kendaraan menjadi `LUNAS` & penambahan riwayat arsip baru di `usePkbSession.tsx`, plus aksi Unduh PDF (`btn-var1` + `Sonner` toast + `@media print`) & Bagikan (`dialog-var2`).

---

### Fase 5 — Seamless Dev/API Inspector Drawer & Pintu Eksklusif `#/erd` + `#/design-system`
**Skills:** `bmad-build`, `impeccable` (`quieter`, `distill`), `react-best-practices`

- **Task `T-5.1`: `DevInspectorSheet`, Kontrol Simulasi & Tombol Akses `#/erd` serta `#/design-system`** (`Story 3.1`)
  - Implementasikan `DevInspectorSheet.tsx` memakai `Sheet` (`base-nova`), tertutup default, toggle via pemicu footer seamless atau `Ctrl/Cmd+Shift+I`.
  - Tempatkan **dua tombol UI eksklusif** di header/toolbar `DevInspectorSheet`:
    1. `"Buka ERD Canvas (#/erd)"` (+ shortcut `Ctrl/Cmd+Shift+E`) → menutup drawer dan menavigasi ke `#/erd`.
    2. `"Buka Design System (#/design-system)"` (+ shortcut `Ctrl/Cmd+Shift+D`) → menutup drawer dan menavigasi ke `#/design-system`.
  - Sediakan 3 Tab di dalam `Sheet`:
    1. **State & Flow (`@reui/stepper` + `@reui/timeline`)**: status FSM aktif + 6 langkah narasi teknis.
    2. **Live API Log (`ScrollArea`)**: terminal monospace `#020617` JSON payload.
    3. **Kontrol Simulasi**: `Simulasi Pembayaran QRIS Sukses`, `Percepat Timer → Expired (3 dtk)`, dan `Reset Seluruh Data Sesi`.

---

### Fase 6 — UI Craft, Beautification & Hardening Pass (Wajib `/impeccable`)
**Skills:** `impeccable` (wajib jalankan rangkaian *sub-commands* di bawah), `responsive-design`, `mobile-app-ui-design`, `web-design-guidelines`, `bmad-agent-ux-designer`

> [!IMPORTANT] Fase Wajib untuk Mempercantik & Mematuhi Aturan DS-First
> Seluruh perbaikan kosmetik maupun struktural yang ditemukan pada fase `/impeccable` **wajib diterapkan langsung pada varian komponen di `src/components/ds/`** (bukan menambal CSS di halaman front-office), sehingga halaman `#/design-system` dan 6 layar front-office ikut membaik secara serempak.

- **Task `T-6.1`: Visual Slop Audit, DS-First Compliance, Typography & Hierarchy Pass**
  - **Skills:** `impeccable` (`extract`, `typeset`, `colorize`, `layout`, `reference/craft-floor.md`), `bmad-agent-ux-designer`
  - Audit seluruh `src/components/ds/*`, `src/features/pkb/*`, `#/erd`, dan `#/design-system`: nol kicker/eyebrow di atas heading, nol nested bordered shadow cards, nol one-sided border accent bar, nol double elevation, nol emoji pengganti ikon `lucide-react`, verifikasi `tabular-nums` & kontras WCAG AA `>= 4.5:1`.
  - Pastikan tidak ada varian UI ad-hoc yang belum masuk ke `src/components/ds/` & `registry.tsx`.

- **Task `T-6.2`: UX Copy, Purposeful Motion & Edge-Case Hardening Pass**
  - **Skills:** `impeccable` (`clarify`, `animate`, `harden`)
  - Polish copy Bahasa Indonesia formal-ramah di label varian, dialog, & drawer ERD; transisi `150–250ms` (`cubic-bezier(0.16, 1, 0.3, 1)`) + `prefers-reduced-motion`; harden teks panjang (`min-w-0`), anti double-submit, dan cleanup timer interval.

- **Task `T-6.3`: Mobile-First & Hybrid Adaptive Responsive Pass**
  - **Skills:** `impeccable` (`adapt`), `responsive-design`, `mobile-app-ui-design`
  - Uji `375px`/`390px` (touch target `>=44px`, thumb-zone CTA, tanpa overflow), tablet `768px`, desktop `1280px` (grid `card-var1` 2 kolom, `max-w-lg` fokus QRIS/e-SKKP), keterpakaian canvas `#/erd` + `ErdDataViewerPage` (`#/erd/data`) pada desktop & mobile, fungsi toggle `390px` vs `Full Width` di `#/design-system`, dan `@media print` untuk e-SKKP.

- **Task `T-6.4`: Critique, Automated Detector Audit & Final Polish Pass**
  - **Skills:** `impeccable` (`critique`, `audit`, `polish`), `web-design-guidelines`
  - Jalankan capture & detector pada halaman utama warga, `#/erd`, **dan** `#/design-system`:
    ```cmd
    .agents\skills\impeccable\scripts\impeccable.cmd shot http://localhost:5173
    .agents\skills\impeccable\scripts\impeccable.cmd shot http://localhost:5173/#/erd
    .agents\skills\impeccable\scripts\impeccable.cmd shot http://localhost:5173/#/design-system
    .agents\skills\impeccable\scripts\impeccable.cmd detect --json src
    ```
  - Perbaiki seluruh temuan P0/P1 di `src/components/ds/` (dan `src/features/erd/` bila relevan), lalu jalankan `impeccable polish` & recapture konfirmasi.

---

### Fase 7 — Engineering QA & Kesiapan Handover FE/BE
**Skills:** `react-best-practices`, `bmad-code-review`, `verification`, `bmad-agent-dev`, `bmad-qa-generate-e2e-tests`, `bmad-project-context`, `bmad-retrospective`, `bmad-agent-po`

- **Task `T-7.1`: Audit React Performance, Code Review Multi-Lensa & Verifikasi Build Statis** (`Story 3.2`)
  - Audit aturan `react-best-practices` (isolasi countdown timer agar tidak me-rerender satu layar tiap detik, lazy-eval/memo di `#/erd` & `#/design-system` bila perlu, tree-shaking ikon).
  - Jalankan `bmad-code-review`: pastikan nol plaintext NIK (termasuk di `erdSampleData.ts` dan `mockVehicles.ts`), nol `alert()`/`confirm()`, nol tautan `#/erd` atau `#/design-system` di layar warga, dan **nol override komponen ad-hoc di `src/features/pkb/`**.
  - Verifikasi akhir: `npx tsc --noEmit && npm run build && npm run preview` + uji klik menyeluruh semua alur (`AB 2481 XZ`, `AB 1892 YQ`, `Cancel`, `Expired`, `e-SKKP`, `DevInspectorSheet` → `#/erd` → filter/swimlane/klik tabel drawer → `#/design-system` → `Copy Variant ID` → toggle `390px`/`Full Width`).

- **Task `T-7.2`: Sinkronisasi `AGENTS.md`, Tiket BMad & Serah Terima (Handover)** (`Story 3.2`)
  - *(Opsional jika disetujui)* Generate E2E smoke test Playwright via `bmad-qa-generate-e2e-tests`.
  - Refresh [AGENTS.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/AGENTS.md) via `bmad-project-context` dengan SHA dan command build/test nyata.
  - Tutup story `1.1`–`1.5`, `2.1`–`2.4`, & `3.1`–`3.2` via `tickets.py mark` (`bmad-agent-po`) dan jalankan `bmad-retrospective`.

---

## 4. Ringkasan Mapping Skill per Peran Eksekusi

| Kategori Kebutuhan | Skill yang Dipanggil | Kapan Dipanggil |
|---|---|---|
| **Orkestrasi Story & Implementasi Kode** | `bmad-build`, `bmad-agent-dev`, `bmad-architecture` | Sepanjang `Fase 1` – `Fase 5` |
| **Penyelarasan Basis Data & ERD Canvas (`#/erd`)** | `bmad-agent-architect`, `postgresql-table-design`, `supabase-postgres-best-practices`, `database-schema-designer` | `Fase 0` (`T-0.2`), `Fase 1B` (`T-1.3`), & `Fase 2` (`T-2.1`) |
| **Estetika, Katalog Komponen, Copy, Motion & Kualitas UI (Wajib)** | `impeccable` (`operate`, `craft-floor`, `extract`, `document`, `layout`, `typeset`, `colorize`, `clarify`, `animate`, `adapt`, `harden`, `critique`, `audit`, `polish`) | Sejak `Fase 0`, melekat saat ekstraksi DS di `Fase 3–5`, dan pass khusus di `Fase 6` |
| **Kepatuhan Mobile & Responsif** | `responsive-design`, `mobile-app-ui-design`, `web-design-guidelines` | `Fase 3`, `Fase 4`, & `Fase 6` |
| **Optimasi React & Review Akhir** | `react-best-practices`, `bmad-code-review`, `verification` | `Fase 1`, `Fase 2`, & `Fase 7` |
| **Kontinuitas Handover & Penutupan BMad** | `bmad-project-context`, `bmad-qa-generate-e2e-tests`, `bmad-retrospective`, `bmad-agent-po`, `bmad-agent-pm`, `bmad-agent-ux-designer` | `Fase 3` & `Fase 7` |

---

## 5. Protokol Kerja UI/UX Designer & Backend × Agent Setelah Prototype Berjalan

1. **Meninjau & Memvalidasi ERD Bersama Tim Backend:** Buka `#/erd` (secara langsung pada tahap pra-Design Token atau lewat menu footer halus `Inspector API` → `Buka ERD Canvas` setelah prototype utuh), uji filter prefiks (`ref_`, `ms_`, `sys_`, `cfg_`, `trx_`, `log_`), klik 6 swimlane alur pembayaran, dan klik entitas untuk meninjau data sampel, kamus kolom, & DDL SQL pada `ErdDataViewerPage` (`#/erd/data`).
2. **Melihat & Mengecek Komponen:** Buka menu footer halus `Inspector API` → klik `Buka Design System` (atau buka langsung `#/design-system`), pilih preview `390px` atau `Full Width`.
3. **Memakai Ulang Komponen di Layar Baru:** Klik tombol `Copy Variant ID` pada komponen yang diinginkan (mis. `card-var1`), lalu instruksikan agent: *"Pada halaman X, tampilkan daftar item menggunakan `card-var1`."*
4. **Mengubah Desain Komponen di Layar Front-Office:** Instruksikan agent (mis. *"Ubah padding dan badge pada `card-var1` di Dashboard"*). Agent **otomatis mengedit `src/components/ds/CardVariants.tsx`**, sehingga Layar 1, layar lain yang memakai `card-var1`, dan tampilan live di `#/design-system` ikut ter-update secara serentak tanpa inkonsistensi.
5. **Mengupdate Progres Eksekusi:** Setiap selesai menyelesaikan satu task di Tabel Master §2, AI **wajib** mencentang kolom `Checklist AI` (`[ ]` → `[x]`) pada `IMPLEMENTATION_TASKS_PKB_WEB.md`.
