import type { Camera, Scene } from 'three'
import { bloom } from 'three/addons/tsl/display/BloomNode.js'
import { pass } from 'three/tsl'
import { RenderPipeline, type WebGPURenderer } from 'three/webgpu'
import { LIGHT } from '../../config/index.ts'

/*
 * Éclat autour des zones très lumineuses, comme dans l'objectif d'un appareil.
 * Calculé sur les valeurs HDR, avant l'exposition et la courbe de couleurs.
 */
const { strength, radius, threshold } = LIGHT.bloom

export function createBloom(renderer: WebGPURenderer, scene: Scene, camera: Camera) {
  const scenePass = pass(scene, camera)
  const color = scenePass.getTextureNode()
  const glow = bloom(color, strength, radius, threshold)
  const pipeline = new RenderPipeline(renderer, color.add(glow))

  return {
    render: () => pipeline.render(),
    dispose() {
      glow.dispose()
      scenePass.dispose()
      pipeline.dispose()
    },
  }
}
