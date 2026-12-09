import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from '@/components/ui/sonner'
import { PkbSessionProvider } from '@/state/usePkbSession'
import './index.css'
import { App } from './App'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Root element #root not found')
}

createRoot(rootElement).render(
  <StrictMode>
    <PkbSessionProvider>
      <App />
      <Toaster position="top-center" richColors theme="light" />
    </PkbSessionProvider>
  </StrictMode>,
)
