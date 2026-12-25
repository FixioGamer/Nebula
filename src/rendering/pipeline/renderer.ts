/*
 * La chaîne de rendu de NEBULA : la lumière est calculée en valeurs réelles
 * (HDR, 16 bits flottants) puis ramenée à l'écran par une seule courbe.
 */
import {
  ACESFilmicToneMapping,
  AgXToneMapping,
  HalfFloatType,
  NeutralToneMapping,
  SRGBColorSpace,
  type ToneMapping,
} from 'three'
import { WebGPURenderer } from 'three/webgpu'
import type { ToneMappingId } from '../../config/index.ts'

const CURVES: Record<ToneMappingId, ToneMapping> = {
  agx: AgXToneMapping,
  aces: ACESFilmicToneMapping,
  neutral: NeutralToneMapping,
}

export interface Look {
  readonly toneMapping: ToneMappingId
  readonly exposure: number
}

export interface CameraLook {
  readonly toneMapping: ToneMappingId
  /** Exposition mesurée sur la scène, ou fixe. */
  readonly automatic: boolean
  /** Correction voulue, en crans. */
  readonly compensation: number
}

export function applyLook(
  renderer: {
    toneMapping: ToneMapping
    toneMappingExposure: number
    outputColorSpace: string
  },
  look: Look,
) {
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = CURVES[look.toneMapping]
  renderer.toneMappingExposure = look.exposure
}

interface Options {
  /** Fourni par React Three Fiber ; ses types de canevas diffèrent de ceux du DOM. */
  readonly canvas?: unknown
  readonly antialias: boolean
}

/** Moteur WebGPU, avec repli automatique sur WebGL 2. */
export async function createRenderer({ canvas, antialias }: Options) {
  const renderer = new WebGPURenderer({
    ...(canvas ? { canvas: canvas as HTMLCanvasElement } : {}),
    antialias,
    powerPreference: 'high-performance',
    outputBufferType: HalfFloatType,
  })
  await renderer.init()
  return renderer
}

export function backendName(renderer: WebGPURenderer): string {
  return 'isWebGPUBackend' in renderer.backend
    ? 'WebGPU'
    : 'WebGL 2 (WebGPU indisponible)'
}
