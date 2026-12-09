---
name: JSS PKB Civic-Fintech Web Prototype
status: final
sources:
  - ../initiative-pkb-web-prototype.md
updated: 2026-11-25
---

# JSS PKB Web Prototype — Experience Spine

## Foundation

Website aplikasi tunggal (*Single-Page Web Application*) yang mengutamakan kenyamanan layar ponsel (*mobile-first*) dan beradaptasi rapi ke *desktop view* tanpa bingkai simulator perangkat keras. Seluruh elemen UI dibangun di atas sistem komponen resmi **ReUI (`@reui`, style `base-nova`)**. Identitas visual mengacu pada [DESIGN.md](./DESIGN.md). Mode warna default adalah **Light Theme** agar kejelasan angka pajak, pemindaian QRIS, dan keabsahan dokumen e-SKKP selalu prima.

## Information Architecture

| Surface | Reached from | Purpose |
|---|---|---|
| Layar 1: Daftar Kendaraan (`vehicles`) | Cold load aplikasi | Menampilkan profil warga terverifikasi (NIK masked) & daftar nopol terdaftar di Samsat DIY |
| Layar 2: Pilih Tahun Pajak (`years`) | Klik kartu kendaraan di Layar 1 | Memisahkan tagihan belum bayar (aturan FIFO di atas) dan riwayat lunas + arsip e-SKKP (di bawah) |
| Layar 3: Rincian Tagihan Resmi (`detail`) | Klik tombol Bayar pada panel akumulasi di Layar 2 | Meninjau breakdown PKB/SWDKLLJ/PNBP/Denda & memahami penguncian tagihan 15 menit sebelum create billing |
| Layar 4: Dynamic QRIS BPD DIY (`qris`) | Klik "Bayar dengan QRIS BPD DIY" di Layar 3 | Menampilkan QRIS ASPI aktif, kode billing, hitung mundur 15 menit, Cek Status, & Batalkan |
| Layar 5: Pembayaran Sukses (`success`) | Simulasi webhook pembayaran sukses dari Layar 4 / Drawer | Menampilkan konfirmasi pelunasan sah, NTPN Bank BPD DIY, & masa pajak baru |
| Layar 6: Dokumen Sah e-SKKP (`document`) | Klik "Buka Dokumen e-SKKP Sah" di Layar 5 atau "Bukti e-SKKP" di Layar 2 | Menampilkan surat digital berkop Pemda DIY, rincian komponen, QR verifikasi, aksi Unduh/Bagikan |
| Modal Konfirmasi (`ConfirmationAlertDialog`) | Tombol Back di Layar 1 / Batalkan di Layar 4 / Timeout 15m | Menangani konfirmasi keluar ke JSS, pembatalan lock billing, dan pemberitahuan expired tanpa alert browser |
| Drawer Inspektor (`DevInspectorSheet`) | Trigger halus di footer atau `Ctrl/Cmd+Shift+I` | Menampilkan live State Machine, JSON API trace, 6-step flow tracker, simulasi bayar/expired, reset sesi, dan tombol pembuka Design System |
| Design System Showcase (`#/design-system`) | Tombol di dalam `DevInspectorSheet` atau URL hash langsung `#/design-system` *(Dev-Only)* | Halaman terpisah khusus tim developer/designer untuk melihat, menguji responsivitas (`390px` vs `Full Width`), dan menyalin ID semua komponen terdaftar `@reui` & varian (`card-var1`, `btn-var1`, dst.) |

## Voice and Tone

Bahasa Indonesia formal-ramah khas layanan publik Yogyakarta: ringkas, transparan soal kewajiban hukum & denda, serta menenangkan saat terjadi pembatalan atau kadaluarsa.

| Do | Don't |
|---|---|
| "Tagihan 2025 & 2026 dilunasi berurutan (FIFO) dalam satu QRIS." | "Error: Anda tidak boleh lompat tahun!" |
| "Masa berlaku QRIS habis (15:00). Kunci tagihan dilepas otomatis oleh Samsat." | "Timeout 408! Coba lagi." |
| "Pembayaran berhasil disahkan Samsat DIY & Bank BPD DIY." | "Transaksi selesai!!" |
| Gunakan nominal jelas berformat `Rp 750.000` | Menulis `IDR 750000.00` atau singkatan ambigu |

## Component Patterns

Spesifikasi perilaku tiap komponen (spesifikasi visual mengacu pada `DESIGN.md.Components`):

| Component | Use | Behavioral rules |
|---|---|---|
| `AppHeaderBar` | Semua layar | Menampilkan tombol kembali ke layar sebelumnya; di Layar 1, tombol kembali membuka `ConfirmationAlertDialog` keluar ke Beranda JSS. |
| `ProfileSummaryCard` | Layar 1 | Read-only. Hanya menampilkan nama pemilik & NIK *masked* (`347101******0002`); klik tidak menavigasi. |
| `VehicleCard` | Layar 1 | Seluruh area kartu dapat diklik (`cursor-pointer`, hover lift halus) menuju Layar 2 untuk nopol terkait. Jika seluruh tahun lunas dalam sesi, kartu tetap dapat dibuka untuk melihat arsip e-SKKP. |
| `TaxYearFrame` | Layar 2 | Grup atas menampilkan kartu tahun tertunggak/berjalan berurutan FIFO tanpa checkbox parsial agar user tidak melompati tunggakan; satu tombol aksi utama pada panel Total Akumulasi. Grup bawah menampilkan arsip tahun lunas dengan tombol "Bukti e-SKKP". |
| `BillingBreakdownTable` | Layar 3 & Layar 6 | Menampilkan baris PKB Pokok, SWDKLLJ, PNBP, Denda (highlight merah jika > 0, hijau "Nihil" jika 0), dan baris total tebal. |
| `QrisPaymentCard` | Layar 4 | Menampilkan QR dinamis + timer hitung mundur `MM:SS` real-time (`15:00` → `00:00`). Saat `00:00`, otomatis memicu transisi ke state `EXPIRED` dan membuka `ConfirmationAlertDialog` expired. |
| `EskkpDocumentSheet` | Layar 6 | Read-only printable layout dengan Kop Pemda DIY, watermark rendah opasitas, NTPN, dan tombol Unduh PDF (memicu loading state singkat + `FeedbackSonnerToast` sukses) serta Bagikan (membuka dialog/toast salin ringkasan). |
| `ConfirmationAlertDialog` | Global | Menjebak fokus (*focus trap*), dapat ditutup via tombol pilihan yang jelas atau `Escape` (kecuali saat loading). |
| `FeedbackSonnerToast` | Global | Muncul di pojok atas/bawah selama `3500ms` dengan tombol tutup manual, tidak pernah memblokir interaksi layar. |
| `SeamlessInspectorTrigger` | Footer shell global | Tautan/pill bernada netral pudar (`opacity-65 hover:opacity-100`) di footer paling bawah agar tidak terlihat seperti CTA warga. |
| `DevInspectorSheet` | Global (overlay) | Tertutup saat cold load. Membuka panel samping (`right` pada desktop, `bottom/full` pada mobile) tanpa menghilangkan progres transaksi warga di belakangnya; memuat satu-satunya tombol UI menuju `#/design-system`. |
| `FoundationTokensSection` | `#/design-system` | Menampilkan palet warna JSS/semantik, skala tipografi tunggal `Inter` (`400`–`900`) & `.font-tabular` (`tabular-nums`), radius/spasi, dan aset SVG resmi. |
| `VariantShowcaseCard` | `#/design-system` | Merender komponen hidup langsung dari `src/components/ds/`, lengkap dengan tombol `Copy Variant ID` (`card-var1`), tag layar pemakai, dan toggle lebar `Mobile (390px)` vs `Full Width`. |

## State Patterns

| State | Surface | Treatment |
|---|---|---|
| `IDLE / READY` (Cold load) | Layar 1 | Langsung menampilkan 2 kendaraan uji (`AB 2481 XZ` & `AB 1892 YQ`) dan log inquiry awal di store inspector. |
| `ALL_PAID` (Pasca bayar dalam sesi) | Layar 1 & Layar 2 | Kartu kendaraan berubah badge menjadi `Lunas (Tertib Pajak)`, panel tagihan belum bayar di Layar 2 berganti `SystemNoticeAlert` sukses ("Tidak ada tagihan aktif"), dan transaksi baru langsung muncul paling atas di Riwayat Lunas. |
| `TAHUN_LOADED` | Layar 2 | Memisahkan kartu tertunggak + berjalan di atas dan riwayat lunas di bawah. |
| `DETAIL_CONFIRMED` | Layar 3 | Tombol "Bayar dengan QRIS BPD DIY" aktif dengan label nominal dinamis; saat diklik masuk state loading singkat (`BILLING_LOCKED` → `QRIS_GENERATED`), tombol ter-disable agar mencegah klik ganda (*idempotency*). |
| `QRIS_GENERATED` | Layar 4 | Timer aktif berjalan mundur. Tombol "Cek Status" menampilkan feedback `Sonner` toast ("Status BPD DIY: Menunggu pembayaran masuk"). Tombol "Batalkan" membuka `ConfirmationAlertDialog`. |
| `EXPIRED` | Layar 4 → Dialog / Layar 3 | Countdown `00:00` (atau klik "Percepat Expired" di Dev Drawer) melepaskan lock dan menawarkan tombol "Buat QRIS Baru" kembali ke Layar 3. |
| `CANCELLED` | Layar 4 → Layar 3 | Konfirmasi pembatalan melepas lock billing, mencatat trace `DELETE /api/v2/billing/{id}`, menampilkan `Sonner` toast, dan mengembalikan user ke Layar 3. |
| `PAID` → `SETTLED` | Layar 4 → Layar 5 | Trigger simulasi pembayaran (dari Dev Drawer atau trigger halus di footer Layar 4) menjalankan transisi berurutan `PAID` → `SETTLED`, men-generate NTPN baru, memperbarui kendaraan terkait di sesi menjadi lunas, dan menampilkan Layar 5. |
| `DS_CATALOG_FILTERED` / `COPIED` | `#/design-system` | Filter kategori atau pencarian Variant ID menyaring daftar secara instan (empty state menampilkan tombol reset filter); klik `Copy Variant ID` memunculkan `Sonner` toast konfirmasi salin ID; toggle `390px` membatasi bingkai pratinjau agar responsivitas mobile terlihat jelas di layar desktop. |

## Interaction Primitives

- Single tap / click untuk seluruh kartu kendaraan, tombol aksi, dan tab inspector.
- Keyboard navigation penuh (`Tab`, `Enter`, `Escape` menutup `Sheet`/`Dialog`), plus pintasan `Ctrl+Shift+I` / `Cmd+Shift+I` untuk toggle `DevInspectorSheet`.
- **Dilarang:** `window.alert()`, `window.confirm()`, double-tap action, atau carousel horizontal yang menyembunyikan informasi tagihan pajak.

## Accessibility Floor

- Target sentuh minimal `44×44 px` untuk semua tombol interaktif pada mobile view.
- Kontras teks >= 4.5:1 di seluruh kartu terang dan panel inspector gelap.
- `aria-live="polite"` pada timer countdown (update periodik tidak spam screen reader) dan notifikasi toast `Sonner`.
- Mendukung `prefers-reduced-motion` untuk animasi transisi modal/drawer.

## Inspiration & Anti-patterns

- **Diadopsi dari fintech pembayaran resmi modern:** Ringkasan nominal `Inter` (`tabular-nums`) di atas tombol bayar, kartu QRIS ASPI berkode merchant & NMID jelas, serta konfirmasi pembatalan non-destruktif berbasis modal sheet/dialog.
- **Ditolak dari `prototype_mobile_pkb.html` lama:** Bingkai mockup HP 390px permanen di tengah desktop, tombol hijau simulasi bank yang mencolok di dalam UI warga, dialog native `alert()`/`confirm()`, dan data kendaraan yang tidak ikut ter-update setelah pembayaran selesai.

## Responsive & Platform

- **Mobile (`< 768px`):** Tata letak 1 kolom penuh, header ringkas, aksi tombol `w-full` di bawah konten, dan `DevInspectorSheet` membuka full-height/bottom sheet.
- **Tablet & Desktop (`>= 768px`):** Shell web `max-w-5xl` ber-background `#F8FAFC`:
  - Layar 1 & Layar 2: Grid 2 kolom (`grid-cols-1 md:grid-cols-12`, misalnya profil/identitas kendaraan atau daftar kartu kendaraan 2 kolom, serta kolom kiri tagihan FIFO vs kolom kanan ringkasan akumulasi/riwayat).
  - Layar 3: Grid 2 kolom (kiri: ringkasan kendaraan + rincian komponen tabel; kanan: info Samsat Lock + ringkasan total & CTA bayar sticky).
  - Layar 4, 5, 6: Kolom fokus terpusat (`max-w-lg mx-auto`) agar QRIS nyaman dipindai dan surat e-SKKP tetap proporsional layaknya dokumen resmi A5/portrait.

## Key Flows

### Flow 1 — Pelunasan Pajak Akumulasi FIFO (`AB 2481 XZ`, Raden Mas Danang P., pengguna ponsel pribadi)

1. Raden Mas Danang P. membuka website PKB JSS di ponselnya (Layar 1) dan melihat profil NIK *masked* serta `AB 2481 XZ` berstatus `Menunggak 2 Thn — Rp 750.000`.
2. Ia mengetuk kartu `AB 2481 XZ` → Layar 2 menampilkan kartu Tahun 2025 (denda Rp 50.000) dan Tahun 2026 (berjalan) di bagian atas, serta tombol `Bayar Akumulasi 2 Tahun via QRIS BPD DIY`, dengan arsip 2024 & 2023 di bawah.
3. Ia mengetuk tombol bayar akumulasi → Layar 3 merinci PKB Pokok Rp 630.000, SWDKLLJ Rp 70.000, PNBP Rp 0, Denda Rp 50.000, dan peringatan Samsat Lock 15 menit.
4. Ia mengetuk `Bayar dengan QRIS BPD DIY (Rp 750.000)` → sistem mengunci tagihan (`BILLING_LOCKED`) lalu menampilkan Layar 4 berisi Dynamic QRIS BPD DIY dengan timer `14:59` dan kode billing `BILL-DIY-...`.
5. Setelah pembayaran disimulasikan via Dev Drawer atau trigger halus di footer Layar 4 (`PAID` → `SETTLED`), layar berpindah ke Layar 5 menampilkan NTPN resmi dan masa pajak baru `28 November 2027`.
6. **Climax:** Ia mengetuk `Buka Dokumen e-SKKP Sah` (Layar 6), melihat dokumen digital berkop Pemda DIY lengkap dengan QR verifikasi, dan saat kembali ke Layar 1, status `AB 2481 XZ` telah berubah menjadi `LUNAS` beserta arsip e-SKKP terbarunya di Layar 2.

Failure / Cancel / Expired paths:
- Jika pada Layar 4 ia menekan `Batalkan`, `ConfirmationAlertDialog` meminta konfirmasi, melepas lock tagihan (`CANCELLED`), memunculkan toast, dan mengembalikannya ke Layar 3.
- Jika timer `15:00` habis (atau dipicu via `Percepat Expired` di Dev Drawer), status berubah menjadi `EXPIRED`, `ConfirmationAlertDialog` memberitahu tagihan telah dilepas otomatis, dan menawarkan generate QRIS baru di Layar 3.

### Flow 2 — Akses Arsip e-SKKP Lampau (`AB 1892 YQ`, dari Desktop Browser)

1. Pada layar laptop (`1280px`), pengguna membuka Layanan PKB dan melihat dua kartu kendaraan tersusun rapi dalam grid 2 kolom.
2. Ia mengklik `AB 1892 YQ`, meninjau Riwayat Pembayaran (Lunas) tahun 2026 & 2025 di kolom riwayat, lalu mengklik `Bukti e-SKKP` tahun 2026.
3. **Climax:** Dokumen e-SKKP 2026 tampil terpusat (`max-w-lg`) siap diunduh atau dibagikan, tanpa mengganggu tagihan periode berjalan 2027.

### Flow 3 — Pemeliharaan, Perubahan via Design System, & Reuse Varian (Bagas, UI/UX Designer)

1. Bagas membuka halaman front-office (Layar 1) lalu membuka `DevInspectorSheet` lewat trigger seamless di footer (atau `Ctrl+Shift+I`) dan mengklik tombol `Buka Halaman Design System`.
2. Di `#/design-system`, ia mencari `card-var1` yang telah dibuat untuk Layar 1, mengganti toggle preview antara `Mobile (390px)` dan `Full Width` untuk mengecek responsivitasnya, lalu meminta perbaikan radius/spasi pada `card-var1`.
3. Agent/developer memperbarui `card-var1` langsung di `src/components/ds/CardVariants.tsx` (bukan di halaman front-office), sehingga tampilan di Layar 1 maupun `#/design-system` langsung berubah seragam.
4. **Climax:** Ketika hendak memakai ulang pola kartu tersebut di halaman lain, Bagas cukup mengklik `Copy Variant ID` (`card-var1`) dan me-mention-nya ke agent atau developer Front-End tanpa harus menjelaskan ulang spesifikasi visual dari nol.
