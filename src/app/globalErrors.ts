import { logging } from './logging.ts'

const log = logging.logger('global')

/** Journalise les erreurs qui échappent à React. */
export function installGlobalErrorHandlers() {
  window.addEventListener('error', (event) => {
    log.error('Erreur non interceptée', event.error ?? event.message)
  })
  window.addEventListener('unhandledrejection', (event) => {
    log.error('Promesse rejetée sans traitement', event.reason)
  })
}
