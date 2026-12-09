import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { VehicleCategory, VehicleSummary } from '@/types/pkb'

const RUPIAH_FORMATTER = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const MASKED_NIK_PATTERN = /^[0-9]{6}\*{6}[0-9]{4}$/
const MOTORCYCLE_KEYWORDS =
  /\b(vario|beat|scoopy|pcx|adv|nmax|aerox|lexi|vespa|mio|fazzio|stylo|supra|revo|cbr|ninja|r15|r25|gsx|satria|nex|klx|crf|motor|sepeda\s*motor)\b/i

/**
 * Menggabungkan class Tailwind CSS secara aman dengan resolusi konflik via `tailwind-merge`.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

/**
 * Menentukan kategori kendaraan (`MOTOR` atau `MOBIL`) dari field `jenis` atau fallback model/merk.
 */
export function inferVehicleCategory(
  vehicle: Pick<VehicleSummary, 'jenis' | 'merk' | 'tipe'>,
): VehicleCategory {
  if (vehicle.jenis === 'MOTOR' || vehicle.jenis === 'MOBIL') {
    return vehicle.jenis
  }
  const signature = `${vehicle.merk} ${vehicle.tipe}`.trim()
  return MOTORCYCLE_KEYWORDS.test(signature) ? 'MOTOR' : 'MOBIL'
}

/**
 * Memformat integer nominal Rupiah ke format baku Bahasa Indonesia (`Rp 750.000`).
 * Mengganti non-breaking space dari `Intl.NumberFormat` menjadi spasi reguler agar konsisten.
 */
export function formatRupiah(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0
  return RUPIAH_FORMATTER.format(safeAmount).replace(/\u00A0/g, ' ')
}

/**
 * Menormalisasi nomor polisi kendaraan untuk key lookup & URL query (`AB 2481 XZ` -> `AB2481XZ`).
 */
export function normalizeNopol(nopol: string): string {
  return nopol.replace(/\s+/g, '').trim().toUpperCase()
}

/**
 * Memformat sisa detik countdown QRIS menjadi `MM:SS` (`900` -> `"15:00"`, `3` -> `"00:03"`).
 */
export function formatCountdown(totalSeconds: number): string {
  const clamped = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0
  const minutes = Math.floor(clamped / 60)
  const seconds = clamped % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

/**
 * Memotong/menyamarkan nomor rangka atau nomor mesin untuk tampilan ringkas Layar 3.
 * Contoh: `maskChassisOrEngine('MH1KF8123NK098124', 10)` -> `'MH1KF8123N...'`.
 */
export function maskChassisOrEngine(value: string, visiblePrefixLength = 10): string {
  const cleaned = value.trim()
  if (cleaned.length === 0) return '-'
  const safePrefix = Math.max(4, Math.floor(visiblePrefixLength))
  if (cleaned.length <= safePrefix) return cleaned
  return `${cleaned.slice(0, safePrefix)}...`
}

/**
 * Memvalidasi bahwa string NIK mematuhi format tersamar UU PDP No. 27/2022 (`347101******0002`).
 */
export function isMaskedNik(value: string): boolean {
  return MASKED_NIK_PATTERN.test(value)
}
