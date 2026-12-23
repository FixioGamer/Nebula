import { createLogging, type LogEntry } from '../logging/index.ts'

function consoleSink({ level, scope, message, details }: LogEntry) {
  console[level](`[${scope}] ${message}`, details ?? '')
}

export const logging = createLogging({
  minLevel: import.meta.env.DEV ? 'debug' : 'warn',
  sink: consoleSink,
  now: () => Date.now(),
})
