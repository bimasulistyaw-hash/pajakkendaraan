---
id: 3
type: epic
title: "Seamless Dev/API Inspector Drawer dan Kesiapan Handover FE/BE"
parent: initiative-pkb-web-prototype
covers: [R9, R10]
sources:
  - _bmad-output/initiative-pkb-web-prototype/initiative-pkb-web-prototype.md
companions:
  - _bmad-output/initiative-pkb-web-prototype/ux-pkb-web/DESIGN.md
  - _bmad-output/initiative-pkb-web-prototype/ux-pkb-web/EXPERIENCE.md
  - _bmad-output/initiative-pkb-web-prototype/architecture-pkb-web/architecture-pkb-web.md
after: [epic-pkb-core-flow]
refined: true
risk: low
---

# Seamless Dev/API Inspector Drawer dan Kesiapan Handover FE/BE

## Description

Menyediakan drawer opsional `"Dev/API Inspector"` berbasis ReUI `Sheet` yang tertutup secara default dan dipicu secara *seamless* (ikon/link halus di footer atau pintasan keyboard `Ctrl/Cmd + Shift + I`) agar tampilan warga tetap 100% murni, berisi tab State Machine Live, Live Payload Tracer, Flowchart 6 langkah, serta tombol simulasi (*Bayar Sukses*, *Percepat Expired*, *Reset Data Sesi*).

## Outcome

Reviewer bisnis dan developer FE/BE dapat menginspeksi perilaku transaksi, payload API, serta menguji skenario edge-case dalam hitungan detik tanpa mengotori antarmuka utama Wajib Pajak.

## Requirements

- R1 (parent R9): Pemicu drawer `"Dev/API Inspector"` tidak menggunakan floating action button mencolok dan tidak bersaing dengan CTA utama; drawer tertutup secara default saat cold load.
- R2 (parent R9): Di dalam drawer (`Sheet`), tersedia: (a) indikator state machine resmi & stepper 6 langkah interaktif, (b) live API payload log dengan syntax-readable JSON, (c) panel kontrol simulasi (*Simulasi Bayar QRIS Sukses*, *Percepat Expired (00:03)*, *Reset Semua Data Sesi*), dan (d) dua tombol UI eksklusif pembuka halaman dev **`#/erd`** (`Ctrl/Cmd+Shift+E`) dan **`#/design-system`** (`Ctrl/Cmd+Shift+D`).
- R3 (parent R10): Verifikasi build statis (`vite build`), responsivitas viewport 390px / 768px / 1280px pada front-office, `#/erd`, maupun `#/design-system`, audit kepatuhan *DS-First Mutation Rule* (nol override ad-hoc di `src/features/pkb/`), nol plaintext NIK (termasuk di `erdSampleData.ts`), dan kesesuaian dokumen handover FE/BE tuntas tanpa regresi.

## Constraints

- Drawer harus menggunakan komponen `@reui` `Sheet` dan `Tabs` / `Stepper` / `Timeline` (`base-nova`), serta tidak mengubah tampilan utama saat drawer dalam kondisi tertutup.

## Done when

- Cold load menampilkan 100% UI warga bersih; membuka drawer menampilkan state sinkron dengan aksi terakhir di layar utama.
- Menekan "Percepat Expired" dari drawer membuat layar QRIS memasuki state `EXPIRED` dalam 3 detik; menekan "Reset Data Sesi" mengembalikan kendaraan `AB 2481 XZ` & `AB 1892 YQ` ke kondisi awal.
- `npm run build` dan audit aksesibilitas dasar (kontras, focus trap pada drawer/dialog, keyboard Escape) lulus.

## Boundaries

- Tidak menambahkan autentikasi atau panel admin operasional Samsat/BPD DIY di luar lingkup inspektor prototype.

## References

- parent — `_bmad-output/initiative-pkb-web-prototype/initiative-pkb-web-prototype.md`, section Requirements
- experience — `_bmad-output/initiative-pkb-web-prototype/ux-pkb-web/EXPERIENCE.md`
- architecture — `_bmad-output/initiative-pkb-web-prototype/architecture-pkb-web/architecture-pkb-web.md`

## Notes

- Decision (2026-11-25): Refactor sweep & QA checklist responsif dimasukkan sebagai story penutup di Epic 3 agar handover ke tim FE & BE berada pada kondisi kode paling bersih.
