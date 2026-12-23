const LEVELS = ['debug', 'info', 'warn', 'error'] as const

export type LogLevel = (typeof LEVELS)[number]

export interface LogEntry {
  readonly level: LogLevel
  readonly scope: string
  readonly message: string
  readonly time: number
  readonly details?: unknown
}

export interface LoggerOptions {
  readonly minLevel: LogLevel
  /** Destination des messages (console, fichier, serveur). */
  readonly sink: (entry: LogEntry) => void
  /** Horloge fournie par l'appelant : le moteur ne lit pas l'heure lui-même. */
  readonly now: () => number
  readonly historySize?: number
}

export type Logger = Readonly<
  Record<LogLevel, (message: string, details?: unknown) => void>
>

export function createLogging(options: LoggerOptions) {
  const { minLevel, sink, now, historySize = 200 } = options
  const history: LogEntry[] = []

  function write(level: LogLevel, scope: string, message: string, details?: unknown) {
    if (LEVELS.indexOf(level) < LEVELS.indexOf(minLevel)) return
    const entry: LogEntry = { level, scope, message, time: now(), details }
    history.push(entry)
    if (history.length > historySize) history.shift()
    try {
      sink(entry)
    } catch {
      // Un journal défaillant ne doit jamais arrêter l'application.
    }
  }

  return {
    logger(scope: string): Logger {
      return {
        debug: (message, details) => write('debug', scope, message, details),
        info: (message, details) => write('info', scope, message, details),
        warn: (message, details) => write('warn', scope, message, details),
        error: (message, details) => write('error', scope, message, details),
      }
    },
    /** Derniers messages, du plus ancien au plus récent. */
    history: (): readonly LogEntry[] => [...history],
  }
}
