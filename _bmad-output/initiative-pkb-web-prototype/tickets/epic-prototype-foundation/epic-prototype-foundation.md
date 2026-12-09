---
id: 1
type: epic
title: "Pondasi Aplikasi Statis, ERD Canvas (#/erd), Design System ReUI, dan Lapisan Mock Kontrak"
parent: initiative-pkb-web-prototype
covers: [R1, R2, R3, R4, R10, R11, R12]
sources:
  - _bmad-output/initiative-pkb-web-prototype/initiative-pkb-web-prototype.md
companions:
  - docs/ERD.md
  - _bmad-output/initiative-pkb-web-prototype/ux-pkb-web/DESIGN.md
  - _bmad-output/initiative-pkb-web-prototype/ux-pkb-web/EXPERIENCE.md
  - _bmad-output/initiative-pkb-web-prototype/architecture-pkb-web/architecture-pkb-web.md
after: []
refined: true
risk: medium
---

# Pondasi Aplikasi Statis, Design System ReUI, dan Lapisan Mock Kontrak

## Description

Menyiapkan fondasi proyek Vite + React 19 + TypeScript + Tailwind CSS v4 dengan konfigurasi `components.json` ke registry resmi `@reui` (`base-nova` Free Open-Source), mendefinisikan token visual JSS pada CSS, mengoptimalkan & memuat SVG Pemda DIY serta Bank BPD DIY, serta membangun kontrak TypeScript, Mock Tax Service Adapter, dan Transaction State Machine.

## Outcome

Developer dapat menjalankan `npm run dev` dan `npm run build` menghasilkan aplikasi shell kosong yang responsif mobile-first & desktop adaptif dengan komponen `@reui` resmi serta lapisan state dan data mock yang siap dikonsumsi fitur PKB.

## Requirements

- R1 (parent R1): Shell aplikasi menerapkan mobile-first 1 kolom pada `< 768px` dan container `max-w-5xl` pada desktop tanpa bingkai mockup smartphone.
- R2 (parent R2): Konfigurasi `components.json` terhubung ke `https://reui.io/r/{style}/{name}.json` dengan style `base-nova` tanpa `REUI_LICENSE_KEY`, dan seluruh komponen dasar (`alert`, `badge`, `frame`, `stepper`, `button`, `card`, `dialog`, `alert-dialog`, `sheet`, `table`, `sonner`, `separator`) terpasang via shadcn CLI.
- R3 (parent R3): Token warna JSS Civic-Fintech (`#073a74`, `#0a4f9d`, `#0d63c4`), font `Plus Jakarta Sans` + `JetBrains Mono`, dan aset [Pemda-DIY-Emblem.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Pemda-DIY-Emblem.svg) serta [Bank-BPD-DIY.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Bank-BPD-DIY.svg) terpasang pada header dan badge mitra pembayaran.
- R4 (parent R4): Lapisan domain (`src/types/pkb.ts`, `src/data/mockVehicles.ts`, `src/services/taxService.ts`, `src/state/usePkbSession.tsx`) memodelkan payload kontrak API v2/v1 Blueprint Optimal dan state machine resmi tanpa mengikat langsung data mock ke komponen presentasional.
- R5 (parent R11): Kerangka Variant ID Registry (`src/components/ds/` berpola `<category>-var<n>`) dan halaman showcase dev-only (`#/design-system`) dengan fitur `Copy Variant ID` dan toggle preview `Mobile (390px)` vs `Full Width` tersedia untuk memelihara seluruh komponen terdaftar `@reui` & varian custom.
- R6 (parent R12): Halaman dev-only Interactive ERD Canvas (`#/erd` — `ErdCanvasPage.tsx` + `ErdTableDrawer.tsx` + `src/data/erdSampleData.ts`) terpasang berbasis `mermaid` dan memuat langsung `docs/ERD.md?raw` (27 tabel, 6 swimlane, filter 6 prefiks, data sampel masked NIK `347101******0002`) tepat setelah scaffold Story `1.1` dan **sebelum** implementasi Design Tokens (`Story 1.2`) sebagai gerbang validasi skema backend (`HITL`).

## Constraints

- Mengikuti seluruh constraint C1–C6 pada [initiative-pkb-web-prototype.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/initiative-pkb-web-prototype.md) serta `AD-1` sampai `AD-8` di [architecture-pkb-web.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/architecture-pkb-web/architecture-pkb-web.md).

## Done when

- `npm run build` dan `npx tsc --noEmit` sukses tanpa error.
- Halaman `#/erd` merender seluruh 27 entitas & 6 swimlane dari `docs/ERD.md?raw`, mendukung filter prefiks, pan/zoom/fit, dan klik tabel ke `ErdTableDrawer` dengan 0 plaintext NIK sebelum Design Tokens diterapkan.
- Seluruh komponen `@reui` `base-nova` yang dibutuhkan berada di `src/components/reui/` dan `src/components/ui/` serta ter-render dalam App Shell responsif.
- Halaman dev-only `#/design-system` aktif dan siap menerima pendaftaran varian dari `src/components/ds/` tanpa tautan apa pun di header/footer warga.
- Unit logic state machine memvalidasi transisi valid (`INITIATED` → `BILLING_LOCKED` → `QRIS_GENERATED` → `PAID` → `SETTLED` / `EXPIRED` / `CANCELLED`) dan menolak transisi invalid.

## Boundaries

- Belum mengimplementasikan konten lengkap ke-6 layar warga (milik `epic-pkb-core-flow`).
- Belum mengimplementasikan tab lengkap di Dev/API Inspector Drawer (milik `epic-inspector-handover`).

## References

- parent — `_bmad-output/initiative-pkb-web-prototype/initiative-pkb-web-prototype.md`, section Requirements
- design — `_bmad-output/initiative-pkb-web-prototype/ux-pkb-web/DESIGN.md`
- architecture — `_bmad-output/initiative-pkb-web-prototype/architecture-pkb-web/architecture-pkb-web.md`

## Notes

- Decision (2026-11-25): Story 1.1 bertindak sebagai tracer bullet foundation untuk memastikan `@reui` `base-nova` berjalan mulus di Vite + Tailwind v4 sebelum membangun layar bisnis.
