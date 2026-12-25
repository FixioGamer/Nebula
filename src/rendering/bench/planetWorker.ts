import { generatePlanetMaps, type PlanetMaps } from './planetMaps.ts'

export interface PlanetRequest {
  readonly seed: string
  readonly width: number
}

export type PlanetMessage =
  | { readonly type: 'progress'; readonly fraction: number }
  | { readonly type: 'done'; readonly maps: PlanetMaps }

const send = (message: PlanetMessage, transfer: Transferable[] = []) =>
  self.postMessage(message, { transfer })

self.onmessage = ({ data }: MessageEvent<PlanetRequest>) => {
  const maps = generatePlanetMaps(data.seed, data.width, (fraction) =>
    send({ type: 'progress', fraction }),
  )
  send({ type: 'done', maps }, [
    maps.color.buffer,
    maps.normal.buffer,
    maps.roughness.buffer,
    maps.specular.buffer,
    maps.clouds.buffer,
    maps.relief.buffer,
  ])
}
