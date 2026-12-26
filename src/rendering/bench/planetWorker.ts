import { serveJob } from '../../jobs/jobs.ts'
import { generatePlanetMaps, type PlanetMaps } from './planetMaps.ts'

export interface PlanetRequest {
  readonly seed: string
  readonly width: number
}

serveJob<PlanetRequest, PlanetMaps>(({ seed, width }, onProgress) => {
  const maps = generatePlanetMaps(seed, width, onProgress)
  return {
    result: maps,
    transfer: [
      maps.color.buffer,
      maps.normal.buffer,
      maps.roughness.buffer,
      maps.specular.buffer,
      maps.clouds.buffer,
      maps.relief.buffer,
    ],
  }
})
