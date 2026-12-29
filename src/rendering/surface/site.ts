import { export8K } from './export.ts'
import { createMacro, pixelsPerMillimeter, anchorAt, type Anchor } from './macro.ts'
import { sediment } from './sediment.ts'
import * as T from 'three'
import { createRandom, createNoise } from '../../simulation/index.ts'
import { elevation, march } from './terrain.ts'

function land() {
  const count = 512
  const geo = new T.PlaneGeometry(1, 1, count, count)
  const attr = geo.getAttribute('position')
  function coord(i: number) {
    const u = (i / count - 0.5) * 2
    return 20 * u + 200 * u ** 6 * Math.sign(u) + 250 * u ** 13
  }
  for (let i = 0; i < attr.count; i++) {
    const x = coord(i % (count + 1)),
      z = coord(Math.floor(i / (count + 1)))
    attr.setXYZ(i, x, elevation(x, z), z)
  }
  geo.computeVertexNormals()
  // Même diagonale que les deux triangles de chaque cellule de PlaneGeometry.
  function cell(v: number) {
    let lo = 0,
      hi = count
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1
      if (coord(m) <= v) lo = m
      else hi = m
    }
    return [lo, (v - coord(lo)) / (coord(hi) - coord(lo))] as const
  }
  function floor(x: number, z: number) {
    const [i, u] = cell(x),
      [j, v] = cell(z)
    const k = j * (count + 1) + i
    const a = attr.getY(k),
      b = attr.getY(k + 1),
      c = attr.getY(k + count + 1),
      d = attr.getY(k + count + 2)
    return u + v <= 1
      ? a + (b - a) * u + (c - a) * v
      : d + (c - d) * (1 - u) + (b - d) * (1 - v)
  }
  return { geo, floor }
}

function grain() {
  const rng = createRandom('Aster / grain')
  const size = 256
  const tex = new T.DataTexture(
    Uint8Array.from({ length: size * size }, () => rng.integer(0, 255)),
    size,
    size,
    T.RedFormat,
  )
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipMapLinearFilter
  tex.generateMipmaps = true
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.needsUpdate = true
  return tex
}

function stoneField(
  start: number,
  end: number,
  count: number,
  detail: number,
  material: T.Material,
  floor: (x: number, z: number) => number,
  variant = 0,
) {
  const rand = createRandom('Aster / ' + start + (variant ? ' / ' + variant : ''))
  const shape = createNoise('éboulis' + variant)
  const geo = new T.IcosahedronGeometry(1, detail)
  const pos = geo.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(pos, i)
    v.multiplyScalar(
      1 +
        0.39 * shape(v.x * 1.7, v.y * 1.7, v.z * 1.7) +
        0.095 * shape(v.x * 5, v.y * 6, v.z * 5),
    )
    pos.setXYZ(
      i,
      v.x,
      Math.min(0.52 + 0.14 * variant + 0.055 * Math.sin(v.z * 7), v.y + 0.12 * v.x),
      v.z,
    )
  }
  geo.computeVertexNormals()
  const normals = geo.getAttribute('normal')
  for (let i = 0; i < pos.count; i++) {
    const radial = new T.Vector3().fromBufferAttribute(pos, i).normalize()
    const normal = new T.Vector3()
      .fromBufferAttribute(normals, i)
      .lerp(radial, 0.42)
      .normalize()
    normals.setXYZ(i, normal.x, normal.y, normal.z)
  }
  const mesh = new T.InstancedMesh(geo, material, count)
  const obj = new T.Object3D()
  for (let i = 0; i < count; i++) {
    const a = rand.next() * Math.PI * 2
    const r =
      (start < 0.02 ? 0.06 : 0.55) +
      (start > 0.2 ? 4 : 0) +
      (start < 0.02 ? rand.next() ** 0.68 : Math.sqrt(rand.next())) *
        (start > 0.2 ? 62 : 17)
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r
    const s = start + (end - start) * rand.next() ** 4
    obj.position.set(x, floor(x, z) - s * 0.24, z)
    obj.rotation.set(rand.range(-0.42, 0.42), a, rand.range(-0.37, 0.37))
    obj.scale.set(s, rand.range(0.46, 1.04) * s, s * rand.range(0.6, 1.4))
    obj.updateMatrix()
    mesh.setMatrixAt(i, obj.matrix)
    mesh.setColorAt(i, new T.Color(0x926650).multiplyScalar(rand.range(0.27, 1.1)))
  }
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

// Carte locale des contacts. Les canaux séparent blocs, pierres et gravier
// pour ne pas laisser d’ombre quand une classe de détail est masquée.
function contacts(fields: T.InstancedMesh[]) {
  const size = 2048
  const scale = size / 32
  const pixels = new Uint8Array(size * size * 4)
  const matrix = new T.Matrix4(),
    center = new T.Vector3(),
    extent = new T.Vector3(),
    rotation = new T.Quaternion()
  fields.forEach((field, index) => {
    const channel = index > 2 ? 1 : index
    for (let i = 0; i < field.count; i++) {
      field.getMatrixAt(i, matrix)
      matrix.decompose(center, rotation, extent)
      const r = Math.max(1.3, 1.7 * scale * Math.sqrt(extent.x * extent.z))
      const x = (center.x + 0.24 * extent.x) * scale + size / 2
      const z = (center.z + 0.14 * extent.x) * scale + size / 2
      for (let j = Math.max(0, Math.floor(z - r)); j <= Math.min(size - 1, z + r); j++) {
        for (
          let k = Math.max(0, Math.floor(x - r));
          k <= Math.min(size - 1, x + r);
          k++
        ) {
          const d = ((k + 0.5 - x) ** 2 + (j + 0.5 - z) ** 2) / (r * r)
          if (d >= 1) continue
          const offset = (j * size + k) * 4 + channel
          pixels[offset] = Math.max(pixels[offset]!, 235 * (1 - d) ** 2)
        }
      }
    }
  })
  const tex = new T.DataTexture(pixels, size, size)
  tex.magFilter = T.LinearFilter
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

export function createSite(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  onError: (error: unknown) => void,
  onScale: (pixels: number) => void,
  onAnchor: (anchor: Anchor | null) => void,
) {
  const renderer = new T.WebGLRenderer({ canvas, context })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(64, 1, 0.018, 1300)
  const sun = new T.DirectionalLight(0xffedda, 4.5)
  sun.position.set(-37, 14, -22)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -24,
    right: 24,
    top: 24,
    bottom: -24,
    near: 0.1,
    far: 110,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.00006
  sun.shadow.normalBias = 0.009
  scene.add(sun, new T.HemisphereLight(0xc0d3f0, 0xd89574, 0.82))
  scene.fog = new T.FogExp2(0xd7b59c, 0.0028)
  const sky = new T.Mesh(
    new T.SphereGeometry(900, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { light: { value: sun.position.clone().normalize() } },
      vertexShader:
        'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 dir;uniform vec3 light;
 void main(){
 vec3 d=normalize(dir);
 float a=max(0.,dot(d,light));
 vec3 c=mix(vec3(.71,.46,.34),vec3(.108,.14,.192),1.-exp(-3.2*max(d.y,0.)));
 c+=vec3(.37,.32,.28)*(pow(a,9.)+.8*pow(a,80.)+1.5*pow(a,900.));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  scene.add(sky)
  const noise = grain()
  const ready = { value: 0 }
  const cliff = new T.TextureLoader().load('/terrain/rock.webp', () => {
    if (abort.signal.aborted) return
    ready.value = 1
    request()
  })
  cliff.wrapS = cliff.wrapT = T.RepeatWrapping
  cliff.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  const grains = sediment()
  const level = { value: 2 }
  const sand = new T.MeshStandardMaterial({ color: 0xb4896d, roughness: 0.96 })
  const rock = new T.MeshStandardMaterial({ roughness: 0.91 })
  rock.defines = { ...rock.defines, LITHIC: 1 }
  for (const mat of [sand, rock]) {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.contact = { value: contact }
      shader.uniforms.sedimentMap = { value: grains }
      shader.uniforms.cliff = { value: cliff }
      shader.uniforms.hasRock = ready
      shader.uniforms.dust = { value: noise }
      shader.uniforms.grade = level
      shader.vertexShader =
        'varying vec3 place;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
 #include <project_vertex>
 #ifdef USE_INSTANCING
 place=(instanceMatrix*vec4(position,1.)).xyz;
 #else
 place=position;
 #endif`,
        )
      shader.fragmentShader =
        `varying vec3 place;
 uniform sampler2D cliff;
 uniform float hasRock;
 uniform sampler2D dust;
 uniform sampler2D sedimentMap;
 uniform sampler2D contact;
 uniform float grade;
 float grit(vec2 p){return texture2D(dust,p/256.).r-.5;}
 ` +
        shader.fragmentShader.replace(
          '#include <normal_fragment_maps>',
          `
 #include <normal_fragment_maps>
 vec2 p=place.xz+place.y*vec2(.48,.75);
 mat2 turn=mat2(.8,.6,-.6,.8);
 vec2 warp=vec2(grit(p*.55),grit(turn*p*.37));
 p+=warp*.21;
 float grain=grit(turn*p*1.7)+.5*grit(p*6.)+.28*grit(turn*p*18.);
 float dist=length(vViewPosition);
 float strata=sin(place.y*6.+place.x*.1+grain*.8+grit(p*.24)*2.);
 float spots=grit(p*.34)+.5*grit(p*.07);
 diffuseColor.rgb*=1.+grain*.29+spots*.39+strata*.055*smoothstep(.4,5.,place.y);
 #ifndef LITHIC
 vec3 occlusion=texture2D(contact,place.xz/32.+.5).rgb;
 float strength=dot(occlusion,vec3(1.,step(.5,grade),step(1.5,grade)));
 diffuseColor.rgb*=1.-min(.82,strength)*(1.-smoothstep(14.,16.,max(abs(place.x),abs(place.z))));
 #endif
 if(grade>.5){
 vec3 wn=normalize(transpose(mat3(viewMatrix))*normal);
 vec3 blend=pow(abs(wn),vec3(4.));
 blend/=dot(blend,vec3(1.));
 #ifdef LITHIC
 float amount=hasRock;
 vec3 uvw=place/2.7;
 #else
 float amount=hasRock*smoothstep(14.,42.,dist);
 vec3 uvw=place/23.;
 #endif
 vec3 mineral=texture2D(cliff,uvw.zy).rgb*blend.x+texture2D(cliff,uvw.xz).rgb*blend.y+texture2D(cliff,uvw.xy).rgb*blend.z;
 diffuseColor.rgb*=mix(vec3(1.),clamp(mineral*mineral*4.8,vec3(.17),vec3(2.15)),amount);
 float fine=grit(turn*p*55.)+.65*grit(p*160.);
 float sandRipple=sin(p.x*46.+p.y*21.+5.*grit(p*.8)+spots*4.);
 #ifdef LITHIC
 float split=abs(grit(turn*p*13.)+.28*grit(p*46.)+.1*fine);
 float seam=(1.-smoothstep(.006,.066,split))*(1.-smoothstep(1.,5.,dist));
 float h=grain*.025+spots*.09+fine*.0023-.003*seam;
 diffuseColor.rgb*=mix(vec3(1.),vec3(.39,.33,.32),seam);
 diffuseColor.rgb*=1.+grain*.33+fine*.32;
 #else
 float h=grain*.025+spots*.08+strata*.009+fine*.0012+sandRipple*.001*(1.-smoothstep(1.,6.,dist));
 float beds=grit(vec2(place.y*1.45+grain*.36,place.x*.05+place.z*.03));
 float ridge=smoothstep(7.,32.,dist);
 diffuseColor.rgb*=1.+ridge*(.54*beds+.34*grain);
 h+=beds*.115*ridge;
 #endif
 if(grade>1.5){
 #ifndef LITHIC
 vec4 chips=texture2D(sedimentMap,p*.92);
 vec4 flecks=texture2D(sedimentMap,turn*p*2.35);
 float nearField=1.-smoothstep(2.,11.,dist);
 float cover=clamp(.65+.9*spots+.5*grain,.12,1.)*nearField;
 diffuseColor.rgb*=mix(1.,(chips.r*1.95)*chips.b*(.66+flecks.r*.82)*flecks.b,cover);
 vec2 slope=chips.ga-vec2(128./255.)+.5*transpose(turn)*(flecks.ga-vec2(128./255.));
 normal=normalize(normal-mat3(viewMatrix)*vec3(slope.x,0.,slope.y)*cover*1.65);
 #endif
 float micro=grit(turn*p*480.)+.55*grit(p*960.);
 diffuseColor.rgb*=1.+micro*.48+fine*.24;
 h+=.00016*micro;
 diffuseColor.rgb*=1.+.44*grit(p*1450.+fine);
 }
 h+=amount*(mineral.g-.45)*min(.045,.0025*dist);
 vec3 vx=dFdx(-vViewPosition),vy=dFdy(-vViewPosition);
 vec3 r1=cross(vy,normal),r2=cross(normal,vx);
 float det=dot(vx,r1);
 normal=normalize(abs(det)*normal-sign(det)*(dFdx(h)*r1+dFdy(h)*r2)*(1.-smoothstep(90.,320.,dist)));
 }`,
        )
    }
  }
  const { geo, floor } = land()
  const ground = new T.Mesh(geo, sand)
  ground.receiveShadow = ground.castShadow = true
  const fields = [
    stoneField(0.26, 1.75, 520, 7, rock, floor),
    stoneField(0.042, 0.29, 740, 4, rock, floor),
    stoneField(0.009, 0.065, 17000, 1, rock, floor),
  ]
  const variants = [1, 2, 3].map((i) => stoneField(0.042, 0.29, 320, 4, rock, floor, i))
  const contact = contacts([...fields, ...variants])
  scene.add(ground, ...fields, ...variants)
  let macro: ReturnType<typeof createMacro> | undefined
  let inspecting = false
  const keys = new Set<string>()
  let x = 0,
    z = 0,
    yaw = 0,
    pitch = -0.105,
    height = 1.62,
    frame = 0,
    last = 0,
    dirty = true
  function render(time: number) {
    frame = 0
    const dt = Math.min(0.06, (time - last) / 1000)
    last = time
    if (keys.size) {
      const held = (k: string) => Number(keys.has(k))
      const forward = held('KeyW') + held('ArrowUp') - held('KeyS') - held('ArrowDown')
      const side = held('KeyD') + held('ArrowRight') - held('KeyA') - held('ArrowLeft')
      if (inspecting) macro?.pan(side * dt * 5, -forward * dt * 5)
      else {
        ;[x, z] = march(x, z, yaw, forward, side, dt * 1.9)
      }
      dirty = true
      request()
    }
    if (!dirty) return
    dirty = false
    camera.position.set(x, floor(x, z) + height, z)
    camera.rotation.set(pitch, yaw, 0, 'YXZ')
    sky.position.copy(camera.position)
    try {
      if (inspecting && macro) {
        macro.camera.aspect = camera.aspect
        macro.frame()
        onScale(pixelsPerMillimeter(canvas.clientHeight, macro.camera.fov))
        renderer.render(macro.scene, macro.camera)
      } else renderer.render(scene, camera)
    } catch (error) {
      onError(error)
    }
  }
  function request() {
    dirty = true
    if (!frame) frame = requestAnimationFrame(render)
  }
  function resize() {
    const w = Math.max(1, canvas.clientWidth),
      h = Math.max(1, canvas.clientHeight)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const ratio =
      level.value === 0
        ? 0.75
        : level.value === 1
          ? 1
          : Math.min(
              2,
              Math.max(1.5, devicePixelRatio),
              Math.max(1, Math.sqrt(8294400 / (w * h))),
            )
    renderer.setDrawingBufferSize(w, h, ratio)
    request()
  }
  const observer = new ResizeObserver(resize)
  observer.observe(canvas)
  const abort = new AbortController()
  const options = { signal: abort.signal }
  window.addEventListener(
    'keydown',
    (e) => {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        ![
          'KeyW',
          'KeyS',
          'KeyA',
          'KeyD',
          'ArrowLeft',
          'ArrowRight',
          'ArrowUp',
          'ArrowDown',
        ].includes(e.code)
      )
        return
      e.preventDefault()
      keys.add(e.code)
      request()
    },
    options,
  )
  window.addEventListener('keyup', (e) => keys.delete(e.code), options)
  window.addEventListener('blur', () => keys.clear(), options)
  let px = 0,
    py = 0
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      canvas.setPointerCapture(e.pointerId)
      px = e.clientX
      py = e.clientY
    },
    options,
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!canvas.hasPointerCapture(e.pointerId)) return
      if (inspecting && macro) {
        const scale = (macro.camera.fov * 0.32) / canvas.clientHeight
        macro.pan((px - e.clientX) * scale, (py - e.clientY) * scale)
        px = e.clientX
        py = e.clientY
        request()
        return
      }
      yaw -= (e.clientX - px) * 0.004
      pitch = T.MathUtils.clamp(pitch - (e.clientY - py) * 0.004, -1.55, 1.5)
      px = e.clientX
      py = e.clientY
      request()
    },
    options,
  )
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      if (inspecting && macro) {
        macro.camera.fov = T.MathUtils.clamp(
          macro.camera.fov * Math.exp(e.deltaY * 0.001),
          3,
          36,
        )
        request()
        return
      }
      camera.fov = T.MathUtils.clamp(camera.fov + e.deltaY * 0.035, 9, 82)
      camera.updateProjectionMatrix()
      request()
    },
    { ...options, passive: false },
  )
  function inspectAt(anchor: Anchor) {
    if (!macro || macro.origin.x !== anchor.x || macro.origin.z !== anchor.z) {
      macro?.dispose()
      macro = createMacro(cliff, ready, anchor)
    }
    inspecting = true
    macro.reset()
    onAnchor(anchor)
    renderer.shadowMap.needsUpdate = true
    request()
  }
  canvas.addEventListener(
    'dblclick',
    (e) => {
      if (inspecting) return
      const box = canvas.getBoundingClientRect()
      const ray = new T.Raycaster()
      ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - box.left) * 2) / box.width - 1,
          1 - ((e.clientY - box.top) * 2) / box.height,
        ),
        camera,
      )
      const hit = ray.intersectObject(ground, false)[0]
      if (hit) inspectAt(anchorAt(hit.point.x, hit.point.z))
    },
    options,
  )
  return {
    quality(q: number) {
      level.value = q
      for (const field of variants) field.visible = q > 0
      fields[1]!.visible = q > 0
      fields[2]!.visible = q > 1
      renderer.shadowMap.needsUpdate = true
      resize()
    },
    inspect() {
      inspectAt(anchorAt(x, z))
    },
    leave() {
      inspecting = false
      onAnchor(null)
      renderer.shadowMap.needsUpdate = true
      request()
    },
    capture(progress: (part: number) => void) {
      if (!inspecting || !macro) throw new Error('Loupe fermée')
      macro.frame()
      return export8K(renderer, macro.scene, macro.camera, abort.signal, progress)
    },
    pose(close: boolean) {
      inspecting = false
      renderer.shadowMap.needsUpdate = true
      x = z = yaw = 0
      pitch = close ? -0.48 : -0.105
      height = close ? 0.22 : 1.62
      camera.fov = close ? 52 : 64
      camera.updateProjectionMatrix()
      request()
    },
    dispose() {
      macro?.dispose()
      abort.abort()
      observer.disconnect()
      cancelAnimationFrame(frame)
      for (const mesh of [...fields, ...variants]) {
        mesh.geometry.dispose()
        mesh.dispose()
      }
      ground.geometry.dispose()
      sky.geometry.dispose()
      sky.material.dispose()
      sand.dispose()
      rock.dispose()
      grains.dispose()
      cliff.dispose()
      noise.dispose()
      contact.dispose()
      sun.shadow.dispose()
      renderer.dispose()
    },
  }
}
