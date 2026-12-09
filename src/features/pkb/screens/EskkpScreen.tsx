import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Download } from 'lucide-react'
import { toast } from 'sonner'
import {
  AlertVar1,
  BtnVar2,
  CardVar6,
} from '@/components/ds'
import { normalizeNopol } from '@/lib/utils'
import { usePkbSession } from '@/state/usePkbSession'

/**
 * Layar 6 — Dokumen Digital Sah e-SKKP (`#/document`).
 * Merender tombol minimalis Unduh PDF di bagian atas (`.no-print`) dan lembar
 * dokumen resmi `card-var6` mode `eskkp` (`.print-eskkp-sheet`) di bawahnya.
 */
export function EskkpScreen() {
  const {
    activeDocument,
    vehicles,
    returnHome,
  } = usePkbSession()

  const [isDownloading, setIsDownloading] = useState(false)
  const downloadTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (downloadTimerRef.current !== null) {
        window.clearTimeout(downloadTimerRef.current)
      }
    }
  }, [])

  const matchedVehicle = useMemo(() => {
    if (!activeDocument) return null
    const targetKey = normalizeNopol(activeDocument.nopol)
    return vehicles.find((item) => normalizeNopol(item.nopol) === targetKey) ?? null
  }, [activeDocument, vehicles])

  const handleDownloadPdf = useCallback(() => {
    if (!activeDocument || isDownloading) return

    setIsDownloading(true)
    if (downloadTimerRef.current !== null) {
      window.clearTimeout(downloadTimerRef.current)
    }

    downloadTimerRef.current = window.setTimeout(() => {
      setIsDownloading(false)
      toast.success('Dokumen e-SKKP resmi siap diunduh', {
        description: `Pilih "Simpan sebagai PDF" untuk menyimpan bukti ${activeDocument.nopol} (${activeDocument.ntpn}).`,
        duration: 3500,
      })
      if (typeof window !== 'undefined' && typeof window.print === 'function') {
        window.print()
      }
    }, 350)
  }, [activeDocument, isDownloading])

  if (!activeDocument) {
    return (
      <div className="w-full min-w-0 space-y-4">
        <AlertVar1
          title="Dokumen e-SKKP Tidak Tersedia"
          description="Buka bukti e-SKKP dari riwayat pembayaran lunas pada kendaraan Anda atau setelah menyelesaikan pembayaran QRIS."
        />
        <BtnVar2 fullWidth tone="brand" onClick={returnHome}>
          Kembali ke Beranda
        </BtnVar2>
      </div>
    )
  }

  return (
    <div className="w-full min-w-0 space-y-4">
      {/* Aksi Unduh PDF Minimalis di Atas Dokumen (disembunyikan saat mencetak) */}
      <div className="no-print">
        <BtnVar2
          fullWidth
          tone="brand"
          leftIcon={<Download className="size-4" />}
          loading={isDownloading}
          loadingText="Menyiapkan PDF..."
          onClick={handleDownloadPdf}
        >
          Unduh PDF
        </BtnVar2>
      </div>

      <CardVar6
        mode="eskkp"
        document={activeDocument}
        noRangka={matchedVehicle?.no_rangka}
        noMesin={matchedVehicle?.no_mesin}
      />
    </div>
  )
}

export default EskkpScreen
