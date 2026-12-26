/*
 * Un calcul long dans un Web Worker : une demande, des nouvelles de
 * l'avancement, puis un résultat ou une erreur. Un worker par calcul.
 */

type Message<Result> =
  | { readonly type: 'progress'; readonly fraction: number }
  | { readonly type: 'done'; readonly result: Result }
  | { readonly type: 'failed'; readonly message: string }

type WorkerHandle = Pick<Worker, 'postMessage' | 'terminate' | 'onmessage' | 'onerror'>

/** Le minimum de `self` dont le worker a besoin. */
export interface WorkerScope {
  onmessage: ((event: { readonly data: unknown }) => void) | null
  postMessage(message: unknown, options?: { transfer: Transferable[] }): void
}

export interface JobResult<Result> {
  readonly result: Result
  /** Mémoires cédées à la page au lieu d'être copiées. */
  readonly transfer?: Transferable[]
}

/** Côté worker : répond à la demande avec le calcul donné. */
export function serveJob<Request, Result>(
  compute: (
    request: Request,
    onProgress: (fraction: number) => void,
  ) => JobResult<Result>,
  scope: WorkerScope = self as unknown as WorkerScope,
) {
  const send = (message: Message<Result>, transfer: Transferable[] = []) =>
    scope.postMessage(message, { transfer })

  scope.onmessage = ({ data }) => {
    try {
      const { result, transfer } = compute(data as Request, (fraction) =>
        send({ type: 'progress', fraction }),
      )
      send({ type: 'done', result }, transfer)
    } catch (error) {
      send({
        type: 'failed',
        message: error instanceof Error ? error.message : String(error),
      })
    }
  }
}

interface Options {
  readonly onProgress?: (fraction: number) => void
  /** Annuler arrête le worker, même au milieu d'un calcul. */
  readonly signal?: AbortSignal
}

/** Côté page : lance le calcul et arrête le worker dans tous les cas. */
export function runJob<Request, Result>(
  createWorker: () => WorkerHandle,
  request: Request,
  { onProgress, signal }: Options = {},
): Promise<Result> {
  return new Promise((resolve, reject) => {
    const cancelled = () => new DOMException('Calcul annulé.', 'AbortError')
    if (signal?.aborted) return reject(cancelled())
    const worker = createWorker()
    const end = () => {
      signal?.removeEventListener('abort', abort)
      // Un message déjà en route ne doit plus rien déclencher.
      worker.onmessage = null
      worker.onerror = null
      worker.terminate()
    }
    const fail = (error: Error) => {
      end()
      reject(error)
    }
    const abort = () => fail(cancelled())
    signal?.addEventListener('abort', abort)
    worker.onmessage = ({ data }: MessageEvent<Message<Result>>) => {
      if (data.type === 'progress') return onProgress?.(data.fraction)
      if (data.type === 'failed') return fail(new Error(data.message))
      end()
      resolve(data.result)
    }
    // Le worker n'a pas pu être chargé, ou a échoué hors du calcul.
    worker.onerror = (event) => fail(new Error(event.message || 'Worker en panne.'))
    worker.postMessage(request)
  })
}
