import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DataTexture,
  DirectionalLight,
  DoubleSide,
  FrontSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshBasicMaterial,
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
import type { SatelliteOrbit } from '../../simulation/index.ts'
import { CLOUD_HEIGHT } from '../camera/flyover.ts'
import { createMoon } from '../scene/satellite.ts'
import { localClouds, localSurface } from '../shaders/localDetail.ts'
import { MeshStandardNodeMaterial, MeshPhysicalNodeMaterial } from 'three/webgpu'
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
export const CLOUD_RADIUS = 1 + CLOUD_HEIGHT

/** La même scène pour les deux moteurs : seul le ciel change d'écriture. */
export function createPlanetScene(
  maps: PlanetMaps,
  atmosphere: Material,
  skySeed = 'ciel',
  count = 2500,
  detail?: { seed: string; levels: number; orbit: SatelliteOrbit },
) {
  const scene = new Scene()
  // Fond opaque : sur un fond transparent, le halo disparaît avec le moteur récent.
  scene.background = new Color(0x000000)
  const camera = new PerspectiveCamera(40, 1, 0.01, 200)
  camera.position.set(0.5, 0.6, 3.7)

  const sun = new DirectionalLight(LIGHT.sunColor, SUN_INTENSITY)
  sun.position.set(...SUN_DIRECTION)
  const background = stars(skySeed, count)
  const disk = sunDisk()
  scene.add(sun, background, disk)
  const moon = detail ? createMoon(detail.seed, detail.orbit) : null
  if (moon) {
    background.scale.setScalar(2)
    scene.add(moon)
  }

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
  if (detail)
    Object.assign(
      ground,
      localSurface(detail.seed, maps.coverage.family, detail.levels, textures),
    )
  ground.outputNode = shadows.outputNode
  const segments = maps.width >= 4096 ? 768 : maps.width >= 2048 ? 512 : 256
  const surface = new Mesh(new SphereGeometry(1, segments, segments / 2), ground)
  const clouds = new Mesh(
    new SphereGeometry(CLOUD_RADIUS, segments, segments / 2),
    new MeshStandardNodeMaterial({
      map: textures.clouds,
      side:
        detail && maps.coverage.family !== 'gas' && maps.coverage.family !== 'neptune'
          ? DoubleSide
          : FrontSide,
      transparent: true,
      depthWrite: false,
      roughness: 1,
    }),
  )
  if (detail)
    clouds.material.colorNode = localClouds(
      detail.seed,
      maps.coverage.family,
      detail.levels,
      textures.clouds,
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
    placeMoon(center: Vector3) {
      if (!moon) return
      moon.position.copy(center)
      moon.lookAt(0, 0, 0)
    },
    // Enveloppe céleste à l’infini pour la scène d’univers.
    alignSky(observer: Vector3) {
      background.position.copy(observer)
      // Approximation de la perte de contraste du ciel dans la haute atmosphère.
      const distance = observer.length()
      const inside = Math.min(1, Math.max(0, (ATMOSPHERE.radius - distance) / 0.013))
      const daylight = Math.min(
        1,
        Math.max(0, (observer.dot(worldSun) / distance + 0.19) / 0.14),
      )
      background.material.color
        .setHex(0x555a66)
        .multiplyScalar(1 - 0.98 * inside * daylight)
      disk.position.set(...SUN.center).add(observer)
    },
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
