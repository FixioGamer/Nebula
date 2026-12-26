import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  DirectionalLight,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  ObjectSpaceNormalMap,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  type Material,
} from 'three'
import { MeshPhysicalNodeMaterial } from 'three/webgpu'
import { LIGHT } from '../../config/index.ts'
import { createNoise } from '../../simulation/index.ts'
import { createPlanetShadows } from '../shaders/planetShadows.ts'
import { ATMOSPHERE, SUN_DIRECTION, SUN_INTENSITY } from '../shaders/atmosphereModel.ts'
import { SUN } from './objects.ts'
import type { PlanetMaps } from './planetMaps.ts'

function texture(maps: PlanetMaps, data: Uint8Array<ArrayBuffer>, srgb = false) {
  const result = new DataTexture(data, maps.width, maps.height)
  result.wrapS = RepeatWrapping
  result.magFilter = LinearFilter
  result.minFilter = LinearMipmapLinearFilter
  result.generateMipmaps = true
  result.anisotropy = 8
  if (srgb) result.colorSpace = SRGBColorSpace
  result.needsUpdate = true
  return result
}

/** Étoiles faibles : face à une planète éclairée, l'œil les distingue à peine. */
function stars(seed: string, count: number) {
  const noise = createNoise(seed)
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count
    const ring = Math.sqrt(1 - y * y)
    const angle = i * 2.399963 + noise(i * 0.731, 0.5, 0.5) * 6
    positions.set(
      [Math.cos(angle) * ring * 80, y * 80, Math.sin(angle) * ring * 80],
      i * 3,
    )
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  return new Points(
    geometry,
    new PointsMaterial({ color: 0x555a66, size: 1, sizeAttenuation: false }),
  )
}

/** Le Soleil visible dans le ciel ; la planète le cache quand il passe derrière. */
function sunDisk() {
  const disk = new Mesh(
    new SphereGeometry(SUN.radius, 32, 16),
    new MeshBasicMaterial({
      color: new Color(LIGHT.sunColor).multiplyScalar(LIGHT.sunDiskLuminance),
    }),
  )
  disk.position.set(...SUN.center)
  return disk
}

/** Très exagéré, comme le relief, pour que les ombres se voient de l'orbite. */
const CLOUD_RADIUS = 1.006

/** La même scène pour les deux moteurs : seul le ciel change d'écriture. */
export function createPlanetScene(
  maps: PlanetMaps,
  atmosphere: Material,
  skySeed = 'ciel',
  count = 2500,
) {
  const scene = new Scene()
  // Fond opaque : sur un fond transparent, le halo disparaît avec le moteur récent.
  scene.background = new Color(0x000000)
  const camera = new PerspectiveCamera(40, 1, 0.01, 200)
  camera.position.set(0.5, 0.6, 3.7)

  const sun = new DirectionalLight(LIGHT.sunColor, SUN_INTENSITY)
  sun.position.set(...SUN_DIRECTION)
  scene.add(sun, stars(skySeed, count), sunDisk())

  const textures = {
    map: texture(maps, maps.color, true),
    normalMap: texture(maps, maps.normal),
    roughnessMap: texture(maps, maps.roughness),
    specularColorMap: texture(maps, maps.specular),
    clouds: texture(maps, maps.clouds, true),
    relief: texture(maps, maps.relief),
  }
  const shadows = createPlanetShadows({
    elevation: textures.relief,
    clouds: textures.clouds,
    cloudRadius: CLOUD_RADIUS,
  })
  const worldSun = new Vector3(...SUN_DIRECTION).normalize()
  // Matériau « physique » : la réflectance de face change avec la matière.
  const ground = new MeshPhysicalNodeMaterial({
    map: textures.map,
    normalMap: textures.normalMap,
    normalMapType: ObjectSpaceNormalMap,
    roughnessMap: textures.roughnessMap,
    specularColorMap: textures.specularColorMap,
    metalness: 0,
  })
  ground.outputNode = shadows.outputNode
  const surface = new Mesh(new SphereGeometry(1, 256, 128), ground)
  const clouds = new Mesh(
    new SphereGeometry(CLOUD_RADIUS, 256, 128),
    new MeshStandardMaterial({
      map: textures.clouds,
      transparent: true,
      depthWrite: false,
      roughness: 1,
    }),
  )
  clouds.renderOrder = 1
  const sky = new Mesh(new SphereGeometry(ATMOSPHERE.radius * 1.002, 128, 64), atmosphere)
  sky.renderOrder = 2
  scene.add(surface, clouds, sky)

  const updateShadows = () =>
    shadows.update(worldSun, surface.rotation.y, clouds.rotation.y)
  updateShadows()

  return {
    scene,
    camera,
    rotate(seconds: number) {
      surface.rotation.y += seconds * 0.012
      clouds.rotation.y += seconds * 0.015
      updateShadows()
    },
    /** Remet la planète dans sa position de départ. */
    resetRotation() {
      surface.rotation.y = 0
      clouds.rotation.y = 0
      updateShadows()
    },
    setShadows: (enabled: boolean) => shadows.setEnabled(enabled),
    dispose() {
      for (const item of Object.values(textures)) item.dispose()
      scene.traverse((object) => {
        if (object instanceof Mesh || object instanceof Points) {
          ;(object.geometry as BufferGeometry).dispose()
          ;(object.material as Material).dispose()
        }
      })
    },
  }
}
