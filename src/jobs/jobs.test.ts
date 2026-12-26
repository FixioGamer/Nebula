import { describe, expect, it, vi } from 'vitest'
import { runJob, serveJob, type WorkerScope } from './jobs.ts'

/** Relie les deux côtés sans vrai worker, en différé comme de vrais messages. */
function fakeWorker(compute: Parameters<typeof serveJob<number, number>>[0]) {
  const terminate = vi.fn()
  const scope: WorkerScope = {
    onmessage: null,
    postMessage: (data) =>
      queueMicrotask(() => {
        worker.onmessage?.call(null as never, { data } as never)
      }),
  }
  const worker = {
    onmessage: null as Worker['onmessage'],
    onerror: null as Worker['onerror'],
    terminate,
    postMessage: (data: unknown) => queueMicrotask(() => scope.onmessage?.({ data })),
  }
  serveJob(compute, scope)
  return { worker, terminate }
}

const double = (value: number, onProgress: (fraction: number) => void) => {
  onProgress(0.5)
  return { result: value * 2 }
}

describe('calculs en arrière-plan', () => {
  it('rend le résultat, signale l’avancement et arrête le worker', async () => {
    const { worker, terminate } = fakeWorker(double)
    const onProgress = vi.fn()
    await expect(runJob(() => worker, 21, { onProgress })).resolves.toBe(42)
    expect(onProgress).toHaveBeenCalledWith(0.5)
    expect(terminate).toHaveBeenCalledOnce()
  })

  it('remonte l’erreur du calcul', async () => {
    const { worker, terminate } = fakeWorker(() => {
      throw new Error('graine illisible')
    })
    await expect(runJob(() => worker, 1)).rejects.toThrow('graine illisible')
    expect(terminate).toHaveBeenCalledOnce()
  })

  it('s’annule, avant ou pendant le calcul', async () => {
    const running = fakeWorker(double)
    const controller = new AbortController()
    const job = runJob(() => running.worker, 1, { signal: controller.signal })
    controller.abort()
    await expect(job).rejects.toMatchObject({ name: 'AbortError' })
    expect(running.terminate).toHaveBeenCalledOnce()

    const create = vi.fn(() => fakeWorker(double).worker)
    await expect(runJob(create, 1, { signal: controller.signal })).rejects.toThrow(
      'annulé',
    )
    expect(create).not.toHaveBeenCalled()
  })

  it('signale un worker en panne', async () => {
    const { worker } = fakeWorker(double)
    worker.postMessage = () =>
      queueMicrotask(() => {
        worker.onerror?.call(null as never, { message: 'introuvable' } as never)
      })
    await expect(runJob(() => worker, 1)).rejects.toThrow('introuvable')
  })
})
