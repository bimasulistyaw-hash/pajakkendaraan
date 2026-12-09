---
id: 2
type: epic
title: "Implementasi 6 Layar Inti Layanan PKB Responsif (FIFO hingga e-SKKP)"
parent: initiative-pkb-web-prototype
covers: [R5, R6, R7, R8]
sources:
  - _bmad-output/initiative-pkb-web-prototype/initiative-pkb-web-prototype.md
companions:
  - _bmad-output/initiative-pkb-web-prototype/ux-pkb-web/DESIGN.md
  - _bmad-output/initiative-pkb-web-prototype/ux-pkb-web/EXPERIENCE.md
  - _bmad-output/initiative-pkb-web-prototype/architecture-pkb-web/architecture-pkb-web.md
after: [epic-prototype-foundation]
refined: true
risk: medium
---

# Implementasi 6 Layar Inti Layanan PKB Responsif (FIFO hingga e-SKKP)

## Description

Mengimplementasikan seluruh 6 layar inti layanan Pajak Kendaraan Bermotor (PKB) JSS beserta dialog keluar ke Beranda JSS, aturan akumulasi FIFO, countdown QRIS 15 menit, penanganan `EXPIRED` & `CANCELLED` dengan komponen `@reui` (`AlertDialog`, `Dialog`, `Sonner`), pembaruan status lunas dinamis selama sesi, dan tampilan dokumen digital e-SKKP sah.

## Outcome

Wajib Pajak dan stakeholder dapat mengklik seluruh perjalanan pembayaran PKB dari Daftar Kendaraan hingga membuka/mengunduh e-SKKP baik pada tampilan mobile maupun desktop adaptif.

## Requirements

- R1 (parent R5): Layar 1 menampilkan kartu profil warga (NIK masked `347101******0002`), banner informasi Samsat DIY, daftar kendaraan (`AB 2481 XZ` & `AB 1892 YQ`) dalam grid responsif, dan tombol kembali dengan `AlertDialog` konfirmasi keluar ke JSS + `Sonner` toast; Layar 2 menampilkan pemisahan kartu belum terbayar (FIFO) di atas dan riwayat lunas + tombol arsip e-SKKP di bawah.
- R2 (parent R6): Layar 3 menampilkan rincian komponen tagihan resmi (PKB, SWDKLLJ, PNBP, Denda, Total) dalam tata letak 2-kolom pada desktop serta peringatan penguncian tagihan 15 menit sebelum klik bayar.
- R3 (parent R7): Layar 4 menampilkan Dynamic QRIS ASPI Bank BPD DIY (dirender via QR SVG bersih), kode billing Samsat, timer hitung mundur 15:00, tombol Cek Status, tombol Batalkan dengan `AlertDialog`, state `EXPIRED` dengan aksi terbitkan ulang QRIS, serta trigger simulasi pembayaran halus (*discreet*) di area footer layar QRIS.
- R4 (parent R8): Layar 5 menampilkan ringkasan pelunasan dengan NTPN dan masa pajak baru; Layar 6 menampilkan dokumen digital e-SKKP sah berkop Pemda DIY, rincian PKB/SWDKLLJ, QR verifikasi, aksi Unduh PDF (simulasi via `Sonner` toast) & Bagikan, serta pembaruan status kendaraan lunas dan arsip baru secara dinamis dalam sesi.

## Constraints

- Mematuhi aturan C1–C6 pada [initiative-pkb-web-prototype.md](file:///c:/Users/Bagas%20R/Documents/GitHub/pajakkendaraan/_bmad-output/initiative-pkb-web-prototype/initiative-pkb-web-prototype.md), komponen `@reui` `base-nova`, serta wajib membangun dan memodifikasi komponen UI melalui `src/components/ds/` (`<category>-var<n>`) agar tersinkronisasi ke `#/design-system`.

## Done when

- Seluruh happy path (2 kendaraan), path `EXPIRED`, path `CANCELLED`, dan pembukaan arsip e-SKKP lampau maupun baru bekerja penuh di browser.
- Nol penggunaan `alert()`/`confirm()`/`prompt()` native browser di seluruh kode.
- Layout mobile (`390px`) dan desktop (`>= 1024px`) bebas overflow horizontal dan sesuai spesifikasi `EXPERIENCE.md`.

## Boundaries

- Tidak mencakup konten detail di dalam drawer `"Dev/API Inspector"` (milik `epic-inspector-handover`), selain mengirim event trace ke store.

## References

- parent — `_bmad-output/initiative-pkb-web-prototype/initiative-pkb-web-prototype.md`, section Requirements
- experience — `_bmad-output/initiative-pkb-web-prototype/ux-pkb-web/EXPERIENCE.md`
- design — `_bmad-output/initiative-pkb-web-prototype/ux-pkb-web/DESIGN.md`

## Notes

- Decision (2026-11-25): Pembaruan status lunas kendaraan dan penambahan entri e-SKKP ke riwayat lunas terjadi secara otomatis dalam state sesi setelah pembayaran sukses, tanpa mutasi backend permanen.
