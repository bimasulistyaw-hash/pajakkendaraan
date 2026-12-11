import pemdaEmblemUrl from '../../assets/Pemda-DIY-Emblem.svg'
import bankBpdDiyUrl from '../../assets/Bank-BPD-DIY.svg'
import heroMascotUrl from '../../assets/hero-mascot-pkb.png'
import vehicleCarIconUrl from '../../assets/vehicle-category-car.png'
import vehicleMotorcycleIconUrl from '../../assets/vehicle-category-motorcycle.png'
import vehicleMotorcycleOnDeepUrl from '../../assets/vehicle-category-motorcycle-on-deep.png'
import qrisLogoUrl from '../../assets/qris-standar-nasional.png'
import gpnLogoUrl from '../../assets/gpn-logo.svg'

/**
 * Static asset URLs for official Pemda D.I. Yogyakarta, Bank BPD DIY marks,
 * QRIS Standar Nasional logo, homepage 3D mascot illustration, and 3D isometric vehicle category icons.
 * Imported once as module URLs (never inlined into JSX) so Vite emits hashed
 * asset files and the browser caches Pemda-DIY-Emblem.svg (1.3 MB) once.
 */
export {
  pemdaEmblemUrl,
  bankBpdDiyUrl,
  heroMascotUrl,
  vehicleCarIconUrl,
  vehicleMotorcycleIconUrl,
  vehicleMotorcycleOnDeepUrl,
  qrisLogoUrl,
  gpnLogoUrl,
}

export interface BrandAssetMetadata {
  readonly url: string
  readonly alt: string
  readonly aspectRatio: string
  readonly width: number
  readonly height: number
  readonly recommendedClass: string
  readonly loading: 'eager' | 'lazy'
  readonly decoding: 'async' | 'sync' | 'auto'
  readonly dimensions: Readonly<Record<string, string>>
  readonly optimizationNote: string
}

export const BRAND_ASSETS = {
  pemdaDiy: {
    url: pemdaEmblemUrl,
    alt: 'Lambang Resmi Pemerintah Daerah Istimewa Yogyakarta',
    aspectRatio: '45 / 62',
    width: 45,
    height: 62,
    recommendedClass: 'h-8 w-auto shrink-0 object-contain select-none',
    loading: 'lazy',
    decoding: 'async',
    dimensions: {
      header: 'h-7 w-auto',
      documentHeader: 'h-14 w-auto',
      watermark: 'h-48 w-auto',
      showcase: 'h-16 w-auto',
    },
    optimizationNote:
      'Prototype: static URL single-import (1.3 MB embedded PNG 1778x2465). Produksi: konversi ke WebP/PNG 128x176 px (~12 KB) atau pure vector SVG.',
  },
  bankBpdDiy: {
    url: bankBpdDiyUrl,
    alt: 'Logo Resmi Bank BPD DIY',
    aspectRatio: '51.5 / 8.74',
    width: 195,
    height: 33,
    recommendedClass: 'h-5 w-auto shrink-0 object-contain select-none',
    loading: 'eager',
    decoding: 'async',
    dimensions: {
      partnerBadge: 'h-5 w-auto',
      qrisHeader: 'h-5 w-auto',
      compact: 'h-4 w-auto',
      showcase: 'h-6 w-auto',
    },
    optimizationNote:
      'Pure vector SVG (27 KB, rasio 5.89:1) dengan ukuran proporsional h-5 w-auto.',
  },
  heroMascot: {
    url: heroMascotUrl,
    alt: 'Ilustrasi 3D warga menggunakan layanan pembayaran PKB QRIS',
    aspectRatio: '430 / 640',
    width: 430,
    height: 640,
    recommendedClass: 'pointer-events-none select-none object-contain',
    loading: 'eager',
    decoding: 'async',
    dimensions: {
      mobileBanner: 'h-[154px] w-auto',
      desktopBanner: 'h-[176px] w-auto',
    },
    optimizationNote:
      'Aset ilustrasi 3D transparan beranda (430x640 px) dengan posisi menjorok atas pada kartu hero promo.',
  },
  qris: {
    url: qrisLogoUrl,
    alt: 'Logo Resmi QRIS — QR Code Standar Pembayaran Nasional',
    aspectRatio: '410 / 66',
    width: 410,
    height: 66,
    recommendedClass: 'h-6 w-auto max-w-full object-contain select-none sm:h-7',
    loading: 'eager',
    decoding: 'async',
    dimensions: {
      cardHeader: 'h-6 w-auto sm:h-7',
      showcase: 'h-7 w-auto',
    },
    optimizationNote:
      'Logo resmi QRIS Standar Pembayaran Nasional (410x66 px, rasio 6.21:1) terpusat pada header kartu QRIS.',
  },
  gpn: {
    url: gpnLogoUrl,
    alt: 'Logo Resmi GPN — Gerbang Pembayaran Nasional',
    aspectRatio: '397 / 508',
    width: 397,
    height: 508,
    recommendedClass: 'h-7 w-auto shrink-0 object-contain select-none sm:h-8',
    loading: 'eager',
    decoding: 'async',
    dimensions: {
      cardHeader: 'h-7 w-auto sm:h-8',
      showcase: 'h-12 w-auto',
    },
    optimizationNote:
      'Pure vector SVG hasil konversi langsung stream PostScript resmi GPN (397x508, ~4.6 KB) untuk header kanan kartu QRIS.',
  },
} as const satisfies Record<
  'pemdaDiy' | 'bankBpdDiy' | 'heroMascot' | 'qris' | 'gpn',
  BrandAssetMetadata
>
