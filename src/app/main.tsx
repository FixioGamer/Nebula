import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../ui/theme/index.ts'
import App from './App.tsx'
import { ErrorBoundary } from './ErrorBoundary.tsx'
import { installGlobalErrorHandlers } from './globalErrors.ts'
import { logging } from './logging.ts'

installGlobalErrorHandlers()

const log = logging.logger('app')
const container = document.getElementById('root')
if (!container) throw new Error('Élément #root introuvable')

createRoot(container, {
  onCaughtError: (error, info) => log.error('Erreur d’affichage', { error, ...info }),
}).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)

log.info('Application démarrée')
