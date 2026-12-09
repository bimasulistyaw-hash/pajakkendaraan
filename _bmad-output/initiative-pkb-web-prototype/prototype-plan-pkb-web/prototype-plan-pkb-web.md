---
title: "Prototype Website Statis Layanan PKB JSS (Mobile-First + ReUI)"
template: prototype-plan
version: 1.2.0
description: "Rencana build clickable prototype web statis Layanan Pajak Kendaraan Bermotor (PKB) JSS dengan stack minimum berbasis ReUI serta Interactive ERD Canvas (#/erd) pra-Design Token untuk handover FE & BE."
status: final
created: "2026-11-25"
updated: "2026-11-26"
---

# Prototype Website Statis Layanan PKB JSS (Mobile-First + ReUI)

## Table of Contents
- [Ask and goal](#ask-and-goal)
- [Where to build](#where-to-build)
- [Platform and technology](#platform-and-technology)
- [Existing ground truth](#existing-ground-truth)
- [Look and feel](#look-and-feel)
- [Validation](#validation)
- [Decisions](#decisions)
- [Build](#build)

## Ask and goal
Mentransformasi simulasi satu berkas [prototype_mobile_pkb.html](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/prototype_mobile_pkb.html) menjadi **prototype website statis yang dapat diklik (*clickable prototype*)** dengan prioritas pengalaman **mobile-first** serta dukungan **desktop view adaptif**. Pertanyaan utama yang dijawab prototype ini: *apakah alur 6 layar pembayaran PKB (aturan FIFO, Dynamic QRIS BPD DIY, countdown/expired/cancel, e-SKKP digital, dan pembaruan status lunas per sesi) dapat berjalan utuh di web responsif tanpa backend nyata sekaligus memiliki pemisahan kode yang bersih untuk handover ke tim Front-End dan Back-End?* Prototype dianggap gagal jika komponen UI tidak berasal dari registry resmi `@reui`, jika kontrol simulasi/API mengotori pengalaman warga, atau jika struktur kode menyulitkan FE/BE dev melakukan *swap-in* API produksi.

## Where to build
- Repositori saat ini: `c:\Users\Bagas R\Documents\GitHub\pajakkendaraan`
- File [prototype_mobile_pkb.html](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/prototype_mobile_pkb.html) dan [BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md) dipertahankan sebagai referensi historis; aplikasi web statis dibangun pada struktur proyek Vite SPA di root repo (atau branch kerja terpisah saat eksekusi dimulai).

## Platform and technology
- **Target Platform**: Web browser mobile (`390px` ke atas) dan desktop (`1024px+`), menghasilkan build statis murni (`dist/`).
- **Minimum Stack untuk Prototype**: **Vite 8 + React 19 + TypeScript 7 + Tailwind CSS v4**, menggunakan **shadcn CLI (`base-nova`)** terhubung ke registry resmi **ReUI (`@reui` Free Open-Source)** tanpa `REUI_LICENSE_KEY`.
- **Opsi Produksi Handover**: Dirinci pada **Tabel Matriks Pemilihan Tech Stack** di [BLUEPRINT_PROTOTYPE_WEB_PKB.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/BLUEPRINT_PROTOTYPE_WEB_PKB.md) agar FE Developer dapat memutuskan kelanjutan ke Vite SPA, Next.js App Router, React Router v7, atau integrasi ke portal JSS.

## Existing ground truth
- [docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/BLUEPRINT_INTEGRASI_PAJAK_SKEMA_OPTIMAL.md) menetapkan arsitektur *Kominfo-as-Portal / Samsat-Orchestrated Chain*, perlindungan NIK (UU PDP No. 27/2022, NIK selalu *masked* di client), aturan FIFO wajib lunas berurutan, state machine resmi (`INITIATED`, `BILLING_LOCKED`, `QRIS_GENERATED`, `PAID`, `SETTLED`, `EXPIRED`, `CANCELLED`), serta skema payload API v2 & v1.
- [docs/ERD.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/docs/ERD.md) menetapkan arsitektur basis data PostgreSQL 16+ (27 tabel lintas 3 institusi, 6 swimlane, DDL siap produksi, dan pemetaan 1:1 ke live payload JSS).
- [prototype_mobile_pkb.html](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/prototype_mobile_pkb.html) menyimpan dataset simulasi 2 kendaraan (`AB 2481 XZ` menunggak 2 tahun Rp 750.000; `AB 1892 YQ` periode berjalan Rp 2.450.000), alur 6 layar inti, dan narasi teknis rapat lintas instansi.
- Folder [assets/](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/assets) berisi aset resmi `Pemda-DIY-Emblem.svg` (1,3 MB — perlu optimasi saat dipakai di UI) dan `Bank-BPD-DIY.svg` (27 KB).

## Look and feel
- **JSS Civic-Fintech Light Theme**: Biru JSS (`#073a74`–`#0a4f9d`–`#0d63c4`), permukaan bersih (`#f8fafc` / `#ffffff`), warna status semantik tegas (Rose untuk tunggakan/denda, Amber untuk periode berjalan/countdown, Emerald untuk lunas/e-SKKP sah), font `Plus Jakarta Sans` + `JetBrains Mono`.
- **Hybrid Adaptive Layout**: 1 kolom *edge-to-edge* di mobile; container `max-w-5xl` dengan grid 2 kolom di daftar kendaraan & rincian pada desktop, dan fokus terpusat `max-w-lg` pada layar QRIS, Sukses, dan Dokumen e-SKKP.
- **Seamless Dev/API Inspector**: Drawer `Sheet` tertutup secara default; dibuka melalui trigger halus di footer atau pintasan keyboard tanpa mengganggu CTA warga.

## Validation
- Ditinjau langsung oleh UI/UX Designer bersama tim FE & BE pada viewport mobile (`390×844`), tablet (`768×1024`), dan desktop (`1280×800`).
- Seluruh alur *happy path* (kedua kendaraan), *cancel billing*, *expired countdown*, pembaruan status lunas dalam sesi, arsip e-SKKP, dan Dev/API Inspector Drawer diuji tanpa `alert()`/`confirm()` native browser.

## Decisions
- Memfokuskan prototype pada **6 Layar Inti PKB** + modal konfirmasi keluar ke JSS + arsip e-SKKP (tanpa membangun halaman Login SSO JSS atau SuperApp JSS penuh).
- Membatasi skenario error pada **`EXPIRED` dan `CANCELLED`** di fase prototype statis; skenario `409 Conflict`, `503`, `403`, dan `PAID_PENDING_SETTLE` didokumentasikan pada kontrak blueprint untuk implementasi tahap produksi.
- Mewajibkan seluruh komponen berasal dari registry resmi `@reui` (`base-nova` Free Open-Source) sehingga stack minimum dikunci ke Vite + React + TypeScript + Tailwind v4.
- Membangun halaman dev-only Interactive ERD Canvas (`#/erd`) berbasis `mermaid` + `docs/ERD.md?raw` + `src/data/erdSampleData.ts` lebih awal sebelum Design Tokens (`Story 1.5`) untuk mengunci kesiapan backend 27 tabel sebelum masuk pembuatan antarmuka prototype, lalu menaruh akses UI-nya secara eksklusif bersama `#/design-system` di dalam `DevInspectorSheet`.
- Menerapkan pembaruan status lunas dinamis dalam state sesi (dengan tombol Reset di Dev Drawer) agar demo alur terasa utuh dari tunggakan hingga arsip e-SKKP baru.

## Build
Ini adalah prototype website statis yang dibangun mengikuti 3 Epic dan 11 Story BMad pada `_bmad-output/initiative-pkb-web-prototype/tickets/`. Diperbolehkan menggunakan mock JSON & simulated latency (`setTimeout` terukur) di `src/services/mockTaxService.ts`, serta melewatkan autentikasi mTLS/HMAC dan PDF generator server-side (digantikan feedback Toast/Print-friendly preview). Kedalaman review eksekusi: `quick` (lint TypeScript, build statis `vite build`, dan inspeksi visual mobile/desktop).
