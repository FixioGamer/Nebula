import { createUniverse, type UniverseInput } from '../simulation/index.ts'
import { CreateUniverse, type SubmitResult } from '../ui/CreateUniverse.tsx'
import { logging } from './logging.ts'
import { randomHex } from './random.ts'
import { universes } from './universes.ts'

const log = logging.logger('create')

interface Props {
  readonly onCreated: () => void
  readonly onCancel: () => void
}

export function CreateScreen({ onCreated, onCancel }: Props) {
  async function submit(input: UniverseInput): Promise<SubmitResult> {
    const result = createUniverse(input, Date.now())
    if (!result.ok) return { errors: result.errors }
    try {
      await universes.add(randomHex(16), result.universe)
    } catch (error) {
      log.error('Enregistrement impossible', error)
      return { failed: true }
    }
    onCreated()
    return {}
  }

  return (
    <CreateUniverse
      randomSeed={() => randomHex(6)}
      onSubmit={submit}
      onCancel={onCancel}
    />
  )
}
