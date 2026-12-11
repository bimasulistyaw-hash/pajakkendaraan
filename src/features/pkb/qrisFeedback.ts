import { toast, type ExternalToast } from 'sonner'

export const qrisToastOptions = {
  id: 'pkb-qris-feedback',
  duration: 3500,
  position: 'bottom-center',
} satisfies ExternalToast

export function showQrisCancellationFeedback(cancelled: boolean) {
  if (cancelled) {
    toast.info('Kode billing QRIS dibatalkan', {
      ...qrisToastOptions,
      description: 'Penguncian tagihan di Samsat DIY telah dilepas. Anda dapat membuat QRIS baru kapan saja.',
    })
  } else {
    toast.error('Gagal membatalkan kode billing', {
      ...qrisToastOptions,
      description: 'Silakan coba kembali dalam beberapa saat.',
    })
  }
}
