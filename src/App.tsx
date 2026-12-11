import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { DialogVar1, DialogVar4 } from '@/components/ds'
import { AppShell, type AppShellLayoutMode } from '@/components/shared/AppShell'
import type { AppHeaderBarProps } from '@/components/shared/AppHeaderBar'
import { DevInspectorSheet } from '@/features/inspector/DevInspectorSheet'
import { showQrisCancellationFeedback } from '@/features/pkb/qrisFeedback'
import {
  AllVehiclesScreen,
  EskkpScreen,
  NotificationsScreen,
  QrisScreen,
  SuccessScreen,
  TaxYearsScreen,
  TransactionHistoryScreen,
  VehiclesScreen,
} from '@/features/pkb/screens'
import { buildAppHash, usePkbSession } from '@/state/usePkbSession'

const ErdCanvasPage = lazy(() => import('@/features/erd/ErdCanvasPage'))
const ErdDataViewerPage = lazy(() => import('@/features/erd/ErdDataViewerPage'))
const DesignSystemScreen = lazy(
  () => import('@/features/design-system/DesignSystemScreen'),
)

function RouteLoadingFallback({ label }: { label: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--surface-base)] jss-page-px jss-page-py text-center text-sm font-medium text-[var(--ink-secondary)]">
      <Loader2
        className="size-6 animate-spin text-[var(--brand-primary)]"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  )
}

export function App() {
  const {
    citizenProfile,
    unreadNotificationCount,
    activeRoute,
    hashState,
    yearsReturnRoute,
    documentReturnRoute,
    navigateToRoute,
    returnToCitizenFlow,
    syncErdDataRoute,
    selectedVehicle,
    activeBilling,
    settlement,
    activeDocument,
    transactionStatus,
    isCancellingBilling,
    openTransactionHistory,
    openAllVehicles,
    cancelActiveBilling,
    acknowledgeExpired,
    goBackToYears,
    returnHome,
    resetSession,
    setInspectorOpen,
    toggleInspector,
  } = usePkbSession()

  const [qrisBackCancelOpen, setQrisBackCancelOpen] = useState(false)
  const [profileDialogOpen, setProfileDialogOpen] = useState(false)

  // Shortcut pengembang: Ctrl/Cmd+Shift+I (Inspector), E (#/erd), D (#/design-system)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || !event.shiftKey || event.altKey) {
        return
      }
      const key = event.key.toLowerCase()
      if (key === 'i') {
        event.preventDefault()
        toggleInspector()
      } else if (key === 'e') {
        event.preventDefault()
        setInspectorOpen(false)
        navigateToRoute('erd')
      } else if (key === 'd') {
        event.preventDefault()
        setInspectorOpen(false)
        navigateToRoute('design-system')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [navigateToRoute, setInspectorOpen, toggleInspector])

  // Pastikan setiap transisi antar layar front-office dimulai dari puncak viewport
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [activeRoute])

  const handleOpenDataViewer = useCallback(
    (tableName?: string, fromCanvas = false) => {
      navigateToRoute('erd-data', {
        erdTable: tableName ?? null,
        erdTab: 'data',
        erdFromCanvas: fromCanvas,
      })
    },
    [navigateToRoute],
  )

  const handleConfirmQrisBackCancel = useCallback(async () => {
    const response = await cancelActiveBilling()
    showQrisCancellationFeedback(Boolean(response))
  }, [cancelActiveBilling])

  const handleLogoutSession = useCallback(async () => {
    await resetSession()
    toast.info('Sesi keluar berhasil', {
      description: 'Anda telah keluar dari sesi prototype Jogja Smart Service.',
      duration: 3000,
    })
  }, [resetSession])

  if (activeRoute === 'erd') {
    return (
      <Suspense
        fallback={
          <RouteLoadingFallback label="Memuat Interactive ERD Canvas (27 Tabel · 6 Swimlane)..." />
        }
      >
        <ErdCanvasPage
          onNavigateHome={returnToCitizenFlow}
          onOpenDataViewer={handleOpenDataViewer}
        />
      </Suspense>
    )
  }

  if (activeRoute === 'erd-data') {
    return (
      <Suspense
        fallback={
          <RouteLoadingFallback label="Memuat DBeaver Grid Viewer Data Sampel (27 Tabel)..." />
        }
      >
        <ErdDataViewerPage
          initialTable={hashState.erdTable}
          initialTab={hashState.erdTab}
          openedFromCanvas={hashState.erdFromCanvas}
          onNavigateHome={returnToCitizenFlow}
          onNavigateCanvas={() => navigateToRoute('erd')}
          onSyncRoute={syncErdDataRoute}
        />
      </Suspense>
    )
  }

  if (activeRoute === 'design-system') {
    return (
      <Suspense
        fallback={
          <RouteLoadingFallback label="Memuat JSS PKB Design System & Variant Registry..." />
        }
      >
        <DesignSystemScreen onNavigateHome={returnToCitizenFlow} />
      </Suspense>
    )
  }

  const layoutMode: AppShellLayoutMode = 'compact'

  let headerProps: Omit<AppHeaderBarProps, 'layoutMode'> = {
    variant: 'home',
    title: 'Pembayaran Pajak Kendaraan Bermotor',
    subtitle: 'Pemerintah Kota Yogyakarta',
    greetingPrefix: 'Selamat Datang,',
    greetingName: citizenProfile.nama_lengkap,
    avatarInitials: citizenProfile.inisial_avatar,
    renderProfileTrigger: (button) => (
      <DialogVar4
        open={profileDialogOpen}
        onOpenChange={setProfileDialogOpen}
        profile={citizenProfile}
        onLogout={handleLogoutSession}
        trigger={button}
      />
    ),
    notificationCount: unreadNotificationCount,
    notificationsHref: buildAppHash('notifications'),
  }

  switch (activeRoute) {
    case 'notifications': {
      headerProps = {
        variant: 'subpage',
        title: 'Notifikasi',
        subtitle: 'Tagihan dan pembayaran pajak kendaraan',
        backLabel: 'Kembali ke Beranda',
        onBack: () => navigateToRoute('vehicles'),
        focusTitle: true,
      }
      break
    }
    case 'history': {
      headerProps = {
        variant: 'subpage',
        title: 'Riwayat Transaksi',
        subtitle: 'Arsip Pelunasan & e-SKKP Sah',
        backLabel: 'Kembali ke Beranda',
        onBack: returnHome,
      }
      break
    }
    case 'fleet': {
      headerProps = {
        variant: 'subpage',
        title: 'Daftar Kendaraan',
        subtitle: 'Samsat Provinsi DIY',
        backLabel: 'Kembali ke Beranda',
        onBack: returnHome,
      }
      break
    }
    case 'years': {
      const fromFleet = yearsReturnRoute === 'fleet'
      const fromNotifications = yearsReturnRoute === 'notifications'
      headerProps = {
        variant: 'subpage',
        title: 'Pilih Tahun Pajak',
        subtitle: selectedVehicle
          ? `${selectedVehicle.nopol} · ${selectedVehicle.merk} ${selectedVehicle.tipe}`
          : 'Tagihan & Aturan FIFO Samsat',
        backLabel: fromNotifications
          ? 'Kembali ke Notifikasi'
          : fromFleet ? 'Kembali ke Daftar Kendaraan' : 'Kembali ke Beranda',
        onBack: fromNotifications ? () => navigateToRoute('notifications') : fromFleet ? openAllVehicles : returnHome,
      }
      break
    }
    case 'qris': {
      headerProps = {
        variant: 'subpage',
        title: 'Pembayaran QRIS BPD DIY',
        subtitle: activeBilling
          ? `${activeBilling.nopol} · ${activeBilling.billing_samsat_id}`
          : 'Dynamic QRIS Standar ASPI',
        backLabel: 'Batalkan dan Kembali ke Pilih Tahun Pajak',
        onBack: () => {
          if (transactionStatus === 'EXPIRED') {
            acknowledgeExpired()
            return
          }
          if (activeBilling) {
            setQrisBackCancelOpen(true)
            return
          }
          returnHome()
        },
      }
      break
    }
    case 'success': {
      headerProps = {
        variant: 'subpage',
        title: 'Pembayaran Berhasil',
        subtitle: settlement
          ? `${settlement.nopol} · Ter-settle Bank BPD DIY`
          : 'Pengesahan Samsat DIY',
        backLabel: 'Kembali ke Beranda',
        onBack: returnHome,
      }
      break
    }
    case 'document': {
      const isArchiveDoc = activeDocument?.source === 'archive'
      const fromHistory = documentReturnRoute === 'history'
      const fromNotifications = documentReturnRoute === 'notifications'
      headerProps = {
        variant: 'subpage',
        title: 'Dokumen Sah e-SKKP',
        subtitle: activeDocument
          ? `${activeDocument.nopol} · ${isArchiveDoc ? 'Arsip Lunas Samsat' : 'Pengesahan Elektronik'}`
          : 'Samsat Provinsi DIY',
        backLabel: fromNotifications
          ? 'Kembali ke Notifikasi'
          : fromHistory
          ? 'Kembali ke Riwayat Transaksi'
          : isArchiveDoc
            ? 'Kembali ke Pilih Tahun Pajak'
            : 'Kembali ke Pembayaran Berhasil',
        onBack: () => {
          if (fromNotifications) {
            navigateToRoute('notifications')
            return
          }
          if (fromHistory) {
            void openTransactionHistory()
            return
          }
          if (isArchiveDoc) {
            goBackToYears()
            return
          }
          if (settlement) {
            navigateToRoute('success')
            return
          }
          returnHome()
        },
      }
      break
    }
    default:
      break
  }

  return (
    <AppShell
      layoutMode={layoutMode}
      headerProps={headerProps}
      inspectorSlot={<DevInspectorSheet />}
    >
      {activeRoute === 'notifications' ? (
        <NotificationsScreen />
      ) : activeRoute === 'history' ? (
        <TransactionHistoryScreen />
      ) : activeRoute === 'fleet' ? (
        <AllVehiclesScreen />
      ) : activeRoute === 'years' ? (
        <TaxYearsScreen />
      ) : activeRoute === 'qris' ? (
        <QrisScreen />
      ) : activeRoute === 'success' ? (
        <SuccessScreen />
      ) : activeRoute === 'document' ? (
        <EskkpScreen />
      ) : (
        <VehiclesScreen />
      )}

      <DialogVar1
        open={qrisBackCancelOpen}
        onOpenChange={setQrisBackCancelOpen}
        intent="cancel-billing"
        isConfirmLoading={isCancellingBilling}
        onConfirm={handleConfirmQrisBackCancel}
      />
    </AppShell>
  )
}

export default App
