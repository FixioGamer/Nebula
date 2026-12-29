import { export8K } from './export.ts'
import { createNoise } from '../../simulation/index.ts'
import * as T from 'three'
import { decodeHeights, density, side, spacing, slope, visibility } from './massif.ts'

async function elevations(signal: AbortSignal) {
  const res = await fetch('/terrain/blanc.bin', { signal })
  if (!res.ok || !res.body) throw new Error('Carte du relief inaccessible')
  const stream = res.body.pipeThrough(new DecompressionStream('gzip'))
  return decodeHeights(await new Response(stream).arrayBuffer())
}
function mountain(heights: Float32Array) {
  const length = (side - 1) * spacing
  const mesh = new T.PlaneGeometry(length, length, side - 1, side - 1)
  mesh.rotateX(-Math.PI / 2)
  const coords = mesh.getAttribute('position')
  // Les variations ajoutées n’affectent que le maillage visuel.
  const noise = createNoise('mont-blanc / roche')
  const visual = heights.slice()
  for (let i = side + 1; i < heights.length - side - 1; i++) {
    const x = i % side,
      z = Math.floor(i / side)
    if (!x || x === side - 1) continue
    const grade =
      Math.hypot(
        heights[i + 1]! - heights[i - 1]!,
        heights[i + side]! - heights[i - side]!,
      ) /
      (2 * spacing)
    const mask = T.MathUtils.smoothstep(grade, 0.24, 0.89)
    const cut = Math.abs(
      noise(x * 0.21, 4, z * 0.115) + noise(x * 0.47, 2, z * 0.36) * 0.38,
    )
    visual[i] =
      heights[i]! + mask * ((0.25 - cut) * 40 + noise(x * 0.08, 6, z * 0.063) * 24)
  }
  for (let i = 0; i < visual.length; i++) coords.setY(i, visual[i]!)
  mesh.setAttribute('sunlight', new T.BufferAttribute(visibility(visual), 1))
  mesh.computeVertexNormals()
  return mesh
}
const vertexShader = `
 attribute float sunlight;
 varying vec3 world,up;
 varying float lit;
 void main(){
  world=position;
  up=normal;
  lit=sunlight;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const fragmentShader = `
 varying vec3 world,up;
 varying float lit;
 uniform sampler2D stone,relief;
 uniform float detail;
 uniform vec3 light;
 float ridge(vec2 uv){return texture2D(relief,uv).r-.5;}
 void main(){
 vec3 N=normalize(up);
 vec3 weights=pow(abs(N),vec3(4.));
 weights/=dot(weights,vec3(1.));
 vec3 P=world*.0023;
 vec2 a=P.zy,b=P.xz,c=P.xy;
 vec3 face=texture2D(stone,a).rgb*weights.x+texture2D(stone,b).rgb*weights.y+texture2D(stone,c).rgb*weights.z;
 float large=ridge(a*.28)*weights.x+ridge(b*.28)*weights.y+ridge(c*.28)*weights.z;
 float crag=ridge(a)*weights.x+ridge(b)*weights.y+ridge(c)*weights.z;
 float chip=dot(face,vec3(.29,.57,.14))-.46;
 float dist=length(world-cameraPosition);
 // Fissures et strates à une seconde échelle. Le filtrage dépend de la taille projetée.
 vec2 q=vec2(world.x*.017+world.z*.009, world.y*.023+world.z*.004);
 float vein=ridge(q+crag*.33);
 float flakes=ridge(q*3.71+large*.51);
 float layer=detail*(vein+.37*flakes);
 float h=layer*2.7+large*80.+crag*26.+chip*(1.+detail*2.);
 vec3 vx=dFdx(world),vy=dFdy(world);
 vec3 r1=cross(vy,N),r2=cross(N,vx);
 float det=dot(vx,r1);
 vec3 bumped=normalize(abs(det)*N-sign(det)*(dFdx(h)*r1+dFdy(h)*r2));
 float altitude=smoothstep(1780.,3250.,world.y+400.*large+100.*crag);
 float coverage=altitude*smoothstep(.70,.865,N.y+crag*.42+chip*.51+large*.27+layer*.25);
 vec3 granite=mix(vec3(.075,.085,.097),face*face,.33)*(.85+large*.43+crag*.58+chip*.6+layer*.58);
 vec3 base=mix(granite,vec3(.86,.91,.97)*(.99+chip*.1+layer*.09),coverage);
 vec3 normal=normalize(mix(bumped,N,coverage*.66));
 float lambert=max(0.,dot(normal,light));
 float ao=clamp(.65+.38*N.y+large*.29,.3,1.);
 vec3 sky=vec3(.155,.275,.48)*ao;
 vec3 direct=vec3(1.34,1.21,1.08)*lambert*smoothstep(.05,.97,lit);
 vec3 col=base*(sky+direct);
 col=col/(.93+col*.54);
 float mist=1.-exp(-dist*.000011*exp((2900.-world.y)*.0004));
 col=mix(col,vec3(.48,.65,.86),mist);
 float edge=max(abs(world.x),abs(world.z));
 col=mix(col,vec3(.54,.72,.92),smoothstep(9180.,10190.,edge));
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`

export async function createAlpine(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const loader = new T.TextureLoader()
  const [data, stone, relief] = await Promise.all([
    elevations(signal),
    loader.loadAsync('/terrain/rock.webp'),
    loader.loadAsync('/terrain/height.webp'),
  ])
  signal.throwIfAborted()
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(42, 1, 1, 65000)
  const detail = { value: 1 }
  const light = { value: new T.Vector3(1, slope, 0).normalize() }
  for (const map of [stone, relief]) {
    map.wrapS = map.wrapT = T.RepeatWrapping
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  }
  const terrain = new T.Mesh(
    mountain(data),
    new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { detail, light, stone: { value: stone }, relief: { value: relief } },
    }),
  )
  scene.add(terrain)
  const sky = new T.Mesh(
    new T.SphereGeometry(44000, 40, 28),
    new T.ShaderMaterial({
      uniforms: { light },
      depthWrite: false,
      side: T.BackSide,
      vertexShader:
        'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 dir;uniform vec3 light;
  void main(){
   vec3 d=normalize(dir);
   vec3 c=mix(vec3(.54,.72,.92),vec3(.012,.065,.187),1.-exp(-5.6*max(0.,d.y)));
   float s=max(0.,dot(d,light));
   c+=vec3(.85,.76,.62)*(.38*pow(s,15.)+.55*pow(s,250.)+pow(s,9000.));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`,
    }),
  )
  scene.add(sky)
  let yaw = Math.PI,
    pitch = 0,
    frame = 0,
    quality = 10
  function draw() {
    if (frame || signal.aborted) return
    frame = requestAnimationFrame(() => {
      frame = 0
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      sky.position.copy(camera.position)
      renderer.render(scene, camera)
    })
  }
  function resize() {
    const w = Math.max(1, canvas.clientWidth),
      h = Math.max(1, canvas.clientHeight)
    renderer.setDrawingBufferSize(w, h, density(quality, w, h))
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    draw()
  }
  function pose(i: number) {
    const [col, row, height, fov] = (
      [
        [531, 441, 2730, 35],
        [800, 701, 4140, 36],
        [399, 281, 3000, 42],
        [531, 441, 2730, 7],
      ] as const
    )[i]!
    camera.position.set((col - 511.5) * spacing, height, (row - 607.5) * spacing)
    yaw = Math.atan2(col - 537, row - 751)
    pitch =
      Math.atan2(4540 - height, spacing * Math.hypot(col - 537, row - 751)) -
      (i === 3 ? 0.002 : 0.1)
    camera.fov = fov
    camera.updateProjectionMatrix()
    draw()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  let x = 0,
    y = 0
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      canvas.setPointerCapture(e.pointerId)
      x = e.clientX
      y = e.clientY
    },
    { signal },
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!canvas.hasPointerCapture(e.pointerId)) return
      yaw -= (e.clientX - x) * camera.fov * 0.00006
      pitch = T.MathUtils.clamp(
        pitch - (e.clientY - y) * camera.fov * 0.00006,
        -1.45,
        1.45,
      )
      x = e.clientX
      y = e.clientY
      draw()
    },
    { signal },
  )
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      camera.fov = T.MathUtils.clamp(camera.fov * Math.exp(e.deltaY * 0.001), 2.5, 72)
      camera.updateProjectionMatrix()
      draw()
    },
    { signal, passive: false },
  )
  signal.addEventListener(
    'abort',
    () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      for (const obj of [sky, terrain]) {
        obj.geometry.dispose()
        obj.material.dispose()
      }
      stone.dispose()
      relief.dispose()
      renderer.dispose()
    },
    { once: true },
  )
  pose(0)
  resize()
  return {
    pose,
    capture(progress: (part: number) => void) {
      return export8K(renderer, scene, camera, signal, progress)
    },
    quality(q: number) {
      quality = q
      detail.value = q / 10
      resize()
    },
  }
}
