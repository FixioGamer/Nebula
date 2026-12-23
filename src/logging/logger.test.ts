import { describe, expect, it } from 'vitest'
import { createLogging, type LogEntry } from './logger.ts'

describe('journal', () => {
  it('filtre par gravité et date les messages', () => {
    const entries: LogEntry[] = []
    const logging = createLogging({
      minLevel: 'warn',
      now: () => 7,
      sink: (entry) => entries.push(entry),
    })
    const log = logging.logger('test')
    log.info('ignoré')
    log.warn('gardé')
    expect(entries).toEqual([
      { level: 'warn', scope: 'test', message: 'gardé', time: 7, details: undefined },
    ])
  })

  it('limite l’historique et survit à une sortie défaillante', () => {
    const logging = createLogging({
      minLevel: 'debug',
      now: () => 0,
      historySize: 2,
      sink: () => {
        throw new Error('sortie cassée')
      },
    })
    const log = logging.logger('test')
    log.error('a')
    log.error('b')
    log.error('c')
    expect(logging.history().map((entry) => entry.message)).toEqual(['b', 'c'])
  })
})
