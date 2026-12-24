import { CustomBlending, OneFactor, SrcAlphaFactor, ZeroFactor } from 'three'

/** Lumière ajoutée + arrière-plan atténué par la transmission (canal alpha). */
export const atmosphereBlending = {
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: CustomBlending,
  blendSrc: OneFactor,
  blendDst: SrcAlphaFactor,
  blendSrcAlpha: ZeroFactor,
  blendDstAlpha: OneFactor,
} as const
