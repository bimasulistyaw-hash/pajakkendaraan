---
type: initiative
title: "Prototype Website Statis Layanan PKB JSS (Mobile-First + Handover-Ready)"
parent: none
sources:
  - docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md
  - prototype_mobile_pkb.html
companions:
  - docs/ERD.md
  - _bmad-output/initiative-pkb-web-prototype/prototype-plan-pkb-web/prototype-plan-pkb-web.md
  - _bmad-output/initiative-pkb-web-prototype/ux-pkb-web/DESIGN.md
  - _bmad-output/initiative-pkb-web-prototype/ux-pkb-web/EXPERIENCE.md
  - _bmad-output/initiative-pkb-web-prototype/architecture-pkb-web/architecture-pkb-web.md
  - BLUEPRINT_PROTOTYPE_WEB_PKB.md
risk: medium
---

# Prototype Website Statis Layanan PKB JSS (Mobile-First + Handover-Ready)

## Description

Membangun ulang simulasi tunggal [prototype_mobile_pkb.html](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/prototype_mobile_pkb.html) menjadi prototype website statis modular yang *clickable*, memprioritaskan pengalaman *mobile-first* dengan dukungan *desktop view* adaptif (*Hybrid Adaptive Layout*), menggunakan seluruh komponen antarmuka dari registry resmi **ReUI (`@reui`, style `base-nova`, tier Free Open-Source)** di atas stack minimum **Vite + React 19 + TypeScript + Tailwind CSS v4**, serta memisahkan lapisan mock data/API dan *state machine* agar mudah di-handover ke tim Front-End dan Back-End berdasarkan [BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md).

## Outcome

UI/UX Designer, pemangku kepentingan (Kominfo, Samsat DIY, Bank BPD DIY), serta tim developer Front-End dan Back-End memiliki prototype web *clickable* yang bersih, responsif, dan terstruktur sebagai kontrak visual serta arsitektural sebelum integrasi API produksi dilakukan.

## Requirements

- R1 (prototype_mobile_pkb.html §Viewport, Keputusan /grill-me #1 & #10): Aplikasi web menyajikan tata letak *mobile-first* satu kolom pada viewport mobile (`< 768px`) dan *Hybrid Adaptive Layout* (`max-w-5xl` container dengan grid 2-kolom untuk daftar/rincian serta `max-w-lg` terpusat untuk QRIS/Sukses/e-SKKP) pada desktop tanpa bingkai mockup smartphone.
- R2 (Keputusan /grill-me #6, #7, #8): Seluruh komponen UI dibangun dari registry resmi ReUI (`@reui`, style `base-nova`, Free Open-Source tanpa `REUI_LICENSE_KEY`) di atas Vite + React + TypeScript + Tailwind CSS v4 dengan output build statis (`dist/`).
- R3 (assets/, Keputusan /grill-me #5): Antarmuka mempertahankan tema *JSS Civic-Fintech Light Theme* dan merender logo resmi [Pemda-DIY-Emblem.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Pemda-DIY-Emblem.svg) serta [Bank-BPD-DIY.svg](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets/Bank-BPD-DIY.svg) secara proporsional.
- R4 (BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md §4 & §6.3): Seluruh data mock kendaraan, tahun pajak FIFO, rincian billing, status QRIS, NTPN, dan dokumen e-SKKP terisolasi pada *Service Port & Mock Adapter* terpisah serta dikendalikan oleh *State Machine* eksplisit sehingga tim FE/BE dapat mengganti adapter ke API nyata tanpa merombak komponen UI.
- R5 (BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md §5.2, prototype_mobile_pkb.html §Screen 1-2, Keputusan /grill-me #2): Wajib Pajak langsung masuk ke Layar 1 (Daftar Kendaraan berdasarkan NIK *masked* `347101******0002`, menampilkan `AB 2481 XZ` menunggak 2 tahun & `AB 1892 YQ` periode berjalan) lengkap dengan konfirmasi dialog keluar ke Beranda JSS, lalu dapat membuka Layar 2 (Daftar Tahun Pajak: kartu tertunggak FIFO di atas dan riwayat lunas + tombol arsip e-SKKP di bawah).
- R6 (BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md §5.2-5.3, prototype_mobile_pkb.html §Screen 3): Wajib Pajak dapat meninjau rincian billing resmi Samsat (PKB Pokok, SWDKLLJ, PNBP, Denda, Total Akumulasi) serta informasi penguncian tagihan 15 menit pada Layar 3 sebelum memicu penerbitan billing dan Dynamic QRIS.
- R7 (BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md §5.3 & §5.7, Keputusan /grill-me #3 & #9): Pada Layar 4, sistem menampilkan Dynamic QRIS ASPI Bank BPD DIY, kode billing Samsat, timer hitung mundur 15:00, tombol Cek Status, tombol Batalkan (via AlertDialog konfirmasi native UI), serta penanganan state `EXPIRED` dan `CANCELLED` tanpa `alert()`/`confirm()` browser.
- R8 (BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md §5.4 & §5.4.1, Keputusan /grill-me #9): Setelah simulasi pembayaran QRIS sukses, aplikasi beralih melalui state `PAID` → `SETTLED` menuju Layar 5 (Ringkasan Pelunasan & NTPN) dan Layar 6 (Dokumen Digital e-SKKP Sah dengan Kop Pemda DIY, tabel PKB/SWDKLLJ, QR verifikasi, aksi unduh/bagikan via Toast/Dialog), serta memperbarui status kendaraan terkait menjadi LUNAS dan masuk ke riwayat arsip selama sesi browser berjalan.
- R9 (prototype_mobile_pkb.html §Panel Architecture, Keputusan /grill-me #4 & #9): Tersedia drawer opsional `"Dev/API Inspector"` yang tertutup secara default, dibuka melalui pemicu *seamless* di area footer/sudut tanpa mengganggu tampilan utama warga, untuk menampilkan State Machine live, riwayat mock API payload, alur 6 langkah, kontrol simulasi bayar/percepat expired, dan tombol reset data sesi.
- R10 (BLUEPRINT_PROTOTYPE_WEB_PKB.md, AGENTS.md): Dokumentasi blueprint teknis, spesifikasi desain, roadmap eksekusi, dan Tabel Matriks Pemilihan Tech Stack tersedia lengkap untuk proses handover ke developer FE & BE.
- R11 (Keputusan /plan Design System): Tersedia 1 halaman khusus tim developer/designer (`#/design-system`) yang me-render secara live seluruh komponen `@reui` terdaftar dan varian custom (`<category>-var<n>`, mis. `card-var1`), dilengkapi tombol `Copy Variant ID` dan toggle preview `Mobile (390px)` vs `Full Width`, yang diakses eksklusif melalui tombol di dalam `DevInspectorSheet` (plus URL hash langsung `#/design-system`) tanpa tautan apa pun di UI warga.
- R12 (docs/ERD.md, Keputusan /plan ERD Gate): Tersedia halaman Interactive ERD Canvas (`#/erd` — `ErdCanvasPage.tsx`) dan DBeaver Data Viewer (`#/erd/data` — `ErdDataViewerPage.tsx`, `erdDdlParser.ts`, dan `src/data/erdSampleData.ts`) berbasis `mermaid` yang memuat blok `erDiagram` dan DDL PostgreSQL 16+ langsung dari [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md) (`?raw`) untuk 27 tabel, 6 swimlane, filter 6 prefiks, pan/zoom/fit, dan grid data sampel bergaya DBeaver (`Data`, `Kolom & Kamus`, `DDL SQL` + `+TRG`/`+VIEW`, NIK masked `347101******0002`). Halaman `#/erd` dibangun lebih awal tepat setelah scaffold dasar (`Story 1.1`) dan **sebelum** implementasi Design Tokens (`Story 1.2`) sebagai gerbang validasi skema backend, lalu diakses eksklusif melalui URL `#/erd` atau tombol di dalam `DevInspectorSheet` setelah layar warga aktif.

## Constraints

- C1 (BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md §5.1, UU PDP No. 27/2022): Data NIK pada layer client/UI dan mock API response harus selalu dalam bentuk *masked* (`347101******0002`); NIK plaintext tidak boleh disimpan di client storage atau diekspos di URL parameter.
- C2 (BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md §5.2): Aturan pembayaran sekuensial FIFO (First In, First Out) wajib ditegakkan di UI dan state logic; pengguna tidak dapat membayar tahun pajak berjalan dengan melompati tahun tertunggak sebelumnya.
- C3 (Keputusan /grill-me #6 & #7): Tahap prototype statis tidak boleh menambahkan backend server, database nyata, atau komponen berbayar ReUI Pro (`REUI_LICENSE_KEY`).
- C4 (Keputusan /grill-me #3): Dilarang keras memakai `window.alert()`, `window.confirm()`, atau `window.prompt()` native browser; seluruh konfirmasi dan umpan balik wajib memakai komponen `@reui` / shadcn `base-nova` (`AlertDialog`, `Dialog`, `Sonner`).
- C5 (BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md §4): Transisi state transaksi di prototype harus mematuhi diagram state machine resmi (`INITIATED`, `BILLING_LOCKED`, `QRIS_GENERATED`, `PAID`, `SETTLED`, `EXPIRED`, `CANCELLED`).
- C6 (Keputusan /plan Design System — DS-First Mutation Rule): Setiap perubahan visual atau struktur pada komponen halaman front-office (`src/features/pkb/`) wajib dilakukan melalui lapisan Design System (`src/components/ds/` & registry `#/design-system`), baik dengan memperbarui varian eksisting maupun mendaftarkan Variant ID baru (`<category>-var<n>`); dilarang melakukan override CSS/markup ad-hoc langsung di file halaman front-office.

## Done when

- Seluruh 6 layar inti PKB, modal keluar ke Beranda JSS, simulasi `EXPIRED`/`CANCELLED`, pembaruan status lunas dalam sesi, dan arsip e-SKKP berjalan interaktif pada build statis (`dist/`) tanpa error console.
- Tampilan responsif terverifikasi pada viewport mobile (`390px`) dan desktop (`>= 1024px`) dengan aset SVG Pemda DIY & Bank BPD DIY terpasang rapi.
- Drawer `"Dev/API Inspector"` tertutup secara default dengan pemicu seamless, namun dapat menampilkan live state machine, payload trace, kontrol simulasi, reset sesi, serta tombol akses eksklusif ke halaman `#/erd` dan `#/design-system`.
- Halaman dev-only `#/erd` merender seluruh 27 tabel & 6 swimlane dari [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md) beserta data sampel *masked* NIK sebelum masuk implementasi Design Tokens, dan halaman `#/design-system` menampilkan seluruh varian (`card-var1..6`, `btn-var1..3`, `badge-var1..4`, `alert-var1..3`, `table-var1..2`, `dialog-var1..2`) dengan `Copy Variant ID` serta toggle preview `390px` vs `Full Width`, tanpa ada tautan `#/erd` maupun `#/design-system` pada layar front-office warga.
- Seluruh komponen UI bersumber dari registry resmi `@reui` (`base-nova` Free Open-Source) melalui `src/components/ds/` dan lolos pemeriksaan TypeScript (`tsc --noEmit`) serta production build (`vite build`).
- File [BLUEPRINT_PROTOTYPE_WEB_PKB.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/BLUEPRINT_PROTOTYPE_WEB_PKB.md), [IMPLEMENTATION_TASKS_PKB_WEB.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/IMPLEMENTATION_TASKS_PKB_WEB.md), [AGENTS.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/AGENTS.md), dan artefak BMad siap diserahkan ke tim FE & BE.

## Boundaries

- Tidak mengimplementasikan layar Login SSO JSS, Beranda SuperApp JSS penuh, atau halaman publik verifikasi QR e-SKKP terpisah (keluar ke JSS cukup disimulasikan dengan `AlertDialog` + `Toast` seperti alur di `prototype_mobile_pkb.html`).
- Tidak mengimplementasikan tool showcase eksternal terpisah seperti Storybook atau Ladle; halaman `#/design-system` dibangun ringan di dalam Vite SPA khusus untuk tim developer/designer.
- Tidak mengimplementasikan skenario error `403`, `404`, `503`, `PAID_PENDING_SETTLE`, DLQ `MANUAL_REVIEW`, maupun pajak 5 tahunan/ganti STNK pada fase prototype statis ini (didokumentasikan di blueprint sebagai fase integrasi FE/BE berikutnya).
- Tidak menghubungkan mTLS, HMAC-SHA256, atau payment gateway nyata Bank BPD DIY pada fase statis.
- Touch point: Integrasi Backend API Samsat DIY & Bank BPD DIY — dikontrakkan melalui interface adapter mock (`src/services/taxService.ts`); owner: handover ke Tim Back-End & Front-End produksi.
- Tracer path: Dari Layar 1 (Daftar Kendaraan) → Layar 2 (Tahun FIFO) → Layar 3 (Rincian) → Layar 4 (Dynamic QRIS) → Simulasi Bayar → Layar 5 (Sukses) → Layar 6 (e-SKKP) dan kembali ke Layar 1 dengan status lunas terbarui.

## References

- source — `docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md` (Arsitektur optimal, State Machine, Aturan FIFO, Kontrak API v2/v1)
- source — `prototype_mobile_pkb.html` (Referensi visual awal, skenario 2 kendaraan, alur 6 layar, narasi teknis)
- architecture — `docs/ERD.md` (Spesifikasi Arsitektur Basis Data PostgreSQL 16+ kanonis: 27 tabel, 6 swimlane, & DDL)
- plan — `_bmad-output/initiative-pkb-web-prototype/prototype-plan-pkb-web/prototype-plan-pkb-web.md`
- design — `_bmad-output/initiative-pkb-web-prototype/ux-pkb-web/DESIGN.md`
- experience — `_bmad-output/initiative-pkb-web-prototype/ux-pkb-web/EXPERIENCE.md`
- architecture — `_bmad-output/initiative-pkb-web-prototype/architecture-pkb-web/architecture-pkb-web.md`
- handover — `BLUEPRINT_PROTOTYPE_WEB_PKB.md` (Master Blueprint konsolidasi & Tabel Matriks Tech Stack FE Dev)

## Notes

- Decision (2026-11-25): Mobile-first responsive website dengan Hybrid Adaptive Layout di desktop (`max-w-5xl` grid untuk daftar/detail, `max-w-lg` fokus untuk QRIS/Sukses/e-SKKP).
- Decision (2026-11-25): Scope layar dikunci pada 6 layar inti PKB + modal keluar JSS + arsip e-SKKP; scope state dikunci pada Happy Path + `EXPIRED` + `CANCELLED` dengan komponen UI asli pengganti `alert()`/`confirm()`.
- Decision (2026-11-25): Seluruh komponen wajib menggunakan registry resmi `@reui` (`base-nova`, Free Open-Source) di atas Vite + React + TypeScript + Tailwind CSS v4 (Static SPA).
- Decision (2026-11-25): Panel Dev/API Inspector dikemas sebagai drawer opsional tertutup default dengan tombol trigger seamless dan tombol simulasi/reset sesi, ditambah trigger simulasi halus di bawah layar QRIS.
- Decision (2026-11-25): Ditambahkan halaman khusus developer/designer `#/design-system` (diakses eksklusif dari `DevInspectorSheet` atau URL hash langsung) dengan Variant ID `<category>-var<n>` (`card-var1`, dll.), `Copy Variant ID`, toggle `390px` vs `Full Width`, serta aturan wajib DS-First Mutation untuk semua perubahan komponen front-office.
- Decision (2026-11-26): Ditambahkan dokumen [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md) dan halaman dev-only `#/erd` & `#/erd/data` (`ErdCanvasPage.tsx` + `ErdDataViewerPage.tsx` + `erdDdlParser.ts` + `erdSampleData.ts`) yang dibangun lebih awal sebelum Design Tokens (`Story 1.5`) agar arsitektur backend 27 tabel terkunci sebelum pembangunan UI, serta aturan AI wajib mencentang kolom `Checklist AI` pada [IMPLEMENTATION_TASKS_PKB_WEB.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/IMPLEMENTATION_TASKS_PKB_WEB.md) tiap selesai satu task.
