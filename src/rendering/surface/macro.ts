import * as T from 'three'
import { createNoise, createRandom } from '../../simulation/index.ts'

// Unité locale en millimètres pour la précision des ombres.
const ripple = createNoise('Aster / rides')
// Les sillons suivent un champ continu commun à toutes les parcelles.
export function fissure(x: number, z: number) {
  const edge = Math.abs(
    ripple(x * 0.125, 23, z * 0.095) + 0.085 * ripple(x * 1.6, 17, z * 1.1),
  )
  return Math.max(0, 1 - edge / 0.057) ** 2
}
export function height(x: number, z: number) {
  return (
    0.46 * ripple(x * 0.13, 7, z * 0.16) +
    0.13 * ripple(x * 0.7, 6, z * 0.63) +
    0.04 * ripple(x * 3, 11, z * 3) -
    0.19 * fissure(x, z)
  )
}
const colors = [
  0xf1cfa0, 0x765844, 0x9a6340, 0xc38953, 0xb39375, 0x4e4137, 0xf6e6c6, 0xcba977,
]
export type Anchor = { x: number; z: number }
export function anchorAt(x: number, z: number): Anchor {
  return { x: Math.round(x * 1000), z: Math.round(z * 1000) }
}
type Grain = {
  x: number
  z: number
  r: number
  y: number
  color: number
  angle: number
  aspect: number
  variant: number
}
// Chaque cellule d’un millimètre propose les mêmes grains indépendamment
// du cadrage. Les candidats périphériques arbitrent aussi les contacts.
export function deposit(origin: Anchor = { x: 0, z: 0 }) {
  const result: Grain[] = []
  const bins = new Map<number, Grain[]>()
  for (let dz = -21; dz < 21; dz++)
    for (let dx = -25; dx < 25; dx++) {
      const rng = createRandom(
        'Aster / sable / ' + (origin.x + dx) + '/' + (origin.z + dz),
      )
      const bin: Grain[] = []
      bins.set(dx + dz * 64, bin)
      for (let i = 0; i < 38; i++) {
        const x = dx + rng.next(),
          z = dz + rng.next()
        const r =
          i === 0 && rng.next() < 0.17
            ? 0.38 + rng.next() ** 3 * 0.4
            : i < 5
              ? rng.range(0.16, 0.36)
              : rng.range(0.062, 0.16)
        if (bin.some((n) => (x - n.x) ** 2 + (z - n.z) ** 2 < (0.83 * (r + n.r)) ** 2))
          continue
        bin.push({
          x,
          z,
          r,
          y: 0,
          color: rng.pick(colors),
          angle: rng.next() * Math.PI,
          aspect: rng.range(0.63, 1.14),
          variant: rng.integer(0, 2),
        })
      }
    }
  // Un voisin plus gros a priorité même si son centre est hors du cadre.
  for (let dz = -19; dz < 19; dz++)
    for (let dx = -23; dx < 23; dx++) {
      const neighbors: Grain[] = []
      for (let j = -2; j <= 2; j++)
        for (let i = -2; i <= 2; i++) neighbors.push(...bins.get(dx + i + (dz + j) * 64)!)
      for (const g of bins.get(dx + dz * 64)!) {
        if (
          neighbors.some(
            (n) =>
              n.r > g.r &&
              (g.x - n.x) ** 2 + (g.z - n.z) ** 2 < (0.77 * (g.r + n.r)) ** 2,
          )
        )
          continue
        const u = g.x + origin.x,
          v = g.z + origin.z
        if (fissure(u, v) > 0.45) continue
        g.y = height(u, v) + g.r * 0.14
        result.push(g)
      }
    }
  return result
}
// Échelle au centre du plan de référence, en pixels CSS par millimètre.
export function pixelsPerMillimeter(height: number, fov: number) {
  return height / (2 * Math.hypot(14, 9) * Math.tan((fov * Math.PI) / 360))
}
function addMineral(
  material: T.MeshStandardMaterial,
  stone: T.Texture,
  loaded: { value: number },
  origin: Anchor,
) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.offsetMM = { value: new T.Vector3(origin.x % 100, 0, origin.z % 100) }
    shader.uniforms.mineral = { value: stone }
    shader.uniforms.loaded = loaded
    shader.vertexShader =
      'varying vec3 mm;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
 #include <project_vertex>
 #ifdef USE_INSTANCING
 mm=(instanceMatrix*vec4(position,1.)).xyz;
 #else
 mm=position;
 #endif`,
      )
    shader.fragmentShader =
      'varying vec3 mm; uniform vec3 offsetMM; uniform sampler2D mineral; uniform float loaded;\n' +
      shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
 #include <normal_fragment_maps>
 vec3 weights=abs(transpose(mat3(viewMatrix))*normal);
 weights*=weights;
 vec3 local=(mm+offsetMM)*.42;
 vec3 mineralTint=texture2D(mineral,local.zy).rgb*weights.x+texture2D(mineral,local.xz).rgb*weights.y+texture2D(mineral,local.xy).rgb*weights.z;
 float flecks=texture2D(mineral,(mm+offsetMM).xz*1.35+mm.y*.51).g;
 float rough=dot(mineralTint,vec3(.3,.55,.15));
 float h=(rough*.019+flecks*.007)*loaded;
 #ifndef USE_INSTANCING
 h*=2.6;
 #endif
 diffuseColor.rgb*=mix(vec3(1.),clamp(vec3(rough*rough*3.2+flecks*.72)+.27*(mineralTint-vec3(rough)),.2,2.),loaded);
 vec3 vx=dFdx(-vViewPosition),vy=dFdy(-vViewPosition);
 vec3 r1=cross(vy,normal),r2=cross(normal,vx);
 float det=dot(vx,r1);
 normal=normalize(abs(det)*normal-sign(det)*(dFdx(h)*r1+dFdy(h)*r2));
 `,
      )
  }
}
export function createMacro(stone: T.Texture, loaded: { value: number }, origin: Anchor) {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(33, 1, 0.1, 120)
  const sun = new T.DirectionalLight(0xfff0de, 3.8)
  sun.position.set(-30, 20, -16)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -28,
    right: 28,
    top: 25,
    bottom: -25,
    near: 1,
    far: 90,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.00004
  sun.shadow.normalBias = 0.012
  sun.shadow.mapSize.set(2048, 2048)
  scene.add(sun, new T.HemisphereLight(0xddeaff, 0x6d3921, 0.82))
  const ground = new T.PlaneGeometry(48, 40, 576, 480)
  ground.rotateX(-Math.PI / 2)
  const attr = ground.getAttribute('position')
  for (let i = 0; i < attr.count; i++)
    attr.setY(i, height(attr.getX(i) + origin.x, attr.getZ(i) + origin.z))
  ground.computeVertexNormals()
  const bed = new T.Mesh(
    ground,
    new T.MeshStandardMaterial({ color: 0x99745b, roughness: 0.96 }),
  )
  bed.receiveShadow = true
  scene.add(bed)
  const grains = deposit(origin)
  const material = new T.MeshStandardMaterial({ roughness: 0.43, vertexColors: true })
  addMineral(material, stone, loaded, origin)
  addMineral(bed.material, stone, loaded, origin)
  const transform = new T.Object3D()
  const groups = Array.from({ length: 6 }, (_, idx) => {
    const subset = grains.filter((g) => g.variant === idx % 3 && g.r > 0.19 === idx < 3)
    const shape = createNoise('quartz' + idx)
    const geometry = new T.IcosahedronGeometry(1, idx < 3 ? 4 : 1)
    const p = geometry.getAttribute('position')
    const tint = []
    for (let i = 0; i < p.count; i++) {
      const v = new T.Vector3().fromBufferAttribute(p, i)
      v.multiplyScalar(
        1 +
          shape(v.x * 1.6, v.y * 1.7, v.z * 1.3) * 0.33 -
          0.12 * Math.max(0, 1 - Math.abs(shape(v.x * 2.7, v.y * 3.1, v.z * 2.9)) * 9),
      )
      p.setXYZ(i, v.x, v.y, v.z)
      const ao = T.MathUtils.clamp(0.58 + v.y * 0.67, 0.21, 1)
      tint.push(ao, ao, ao)
    }
    geometry.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
    geometry.computeVertexNormals()
    const normal = geometry.getAttribute('normal')
    for (let i = 0; i < p.count; i++) {
      const v = new T.Vector3()
        .fromBufferAttribute(normal, i)
        .lerp(new T.Vector3().fromBufferAttribute(p, i).normalize(), 0.79)
        .normalize()
      normal.setXYZ(i, v.x, v.y, v.z)
    }
    const mesh = new T.InstancedMesh(geometry, material, subset.length)
    subset.forEach(({ x, y, z, r, color, angle, aspect }, i) => {
      transform.position.set(x, y, z)
      transform.rotation.set(
        0.25 * Math.sin(angle * 5),
        angle,
        0.32 * Math.cos(angle * 6),
      )
      transform.scale.set(r, r * aspect, r * 0.82)
      transform.updateMatrix()
      mesh.setMatrixAt(i, transform.matrix)
      mesh.setColorAt(i, new T.Color(color))
    })
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  })
  let x = 0,
    z = 0
  function frame() {
    camera.position.set(x, 14, z + 9)
    camera.lookAt(x, 0, z)
    camera.updateProjectionMatrix()
  }
  function pan(dx: number, dz: number) {
    x = T.MathUtils.clamp(x + dx, -6, 6)
    z = T.MathUtils.clamp(z + dz, -6, 6)
  }
  return {
    scene,
    origin,
    camera,
    pan,
    frame,
    reset() {
      x = z = 0
      camera.fov = 33
    },
    dispose() {
      for (const mesh of groups) {
        mesh.geometry.dispose()
        mesh.dispose()
      }
      ground.dispose()
      bed.material.dispose()
      material.dispose()
      sun.shadow.dispose()
    },
  }
}
