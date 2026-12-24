import { BackSide, ShaderMaterial, Vector3 } from 'three'
import { ATMOSPHERE, SUN_DIRECTION, SUN_INTENSITY } from './atmosphereModel.ts'
import { atmosphereBlending } from './atmosphereBlending.ts'

const vertexShader = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uRayleigh;
  varying vec3 vWorld;

  // Entrée, sortie et discriminant d'un rayon contre une sphère centrée.
  vec3 sphere(vec3 origin, vec3 direction, float radius) {
    float b = dot(origin, direction);
    float d = b * b - dot(origin, origin) + radius * radius;
    float s = sqrt(max(d, 0.0));
    return vec3(-b - s, -b + s, d);
  }

  void main() {
    vec3 direction = normalize(vWorld - cameraPosition);
    vec3 shell = sphere(cameraPosition, direction, ${ATMOSPHERE.radius});
    if (shell.z < 0.0) discard;
    float start = max(shell.x, 0.0);
    float end = shell.y;
    vec3 ground = sphere(cameraPosition, direction, 1.0);
    if (ground.z > 0.0 && ground.x > 0.0) end = min(end, ground.x);

    float stepSize = (end - start) / float(STEPS);
    float depthR = 0.0;
    float depthM = 0.0;
    vec3 sumR = vec3(0.0);
    vec3 sumM = vec3(0.0);
    for (int i = 0; i < STEPS; i++) {
      vec3 p = cameraPosition + direction * (start + (float(i) + 0.5) * stepSize);
      float altitude = length(p) - 1.0;
      float dR = exp(-altitude / ${ATMOSPHERE.rayleighHeight}) * stepSize;
      float dM = exp(-altitude / ${ATMOSPHERE.mieHeight}) * stepSize;
      depthR += dR;
      depthM += dM;

      vec3 shadow = sphere(p, uSun, 1.0);
      if (shadow.z > 0.0 && shadow.x > 0.0) continue;
      float lightStep = sphere(p, uSun, ${ATMOSPHERE.radius}).y / float(LIGHT_STEPS);
      float lightR = 0.0;
      float lightM = 0.0;
      for (int k = 0; k < LIGHT_STEPS; k++) {
        float h = max(length(p + uSun * (float(k) + 0.5) * lightStep) - 1.0, 0.0);
        lightR += exp(-h / ${ATMOSPHERE.rayleighHeight}) * lightStep;
        lightM += exp(-h / ${ATMOSPHERE.mieHeight}) * lightStep;
      }
      vec3 through = exp(-(uRayleigh * (depthR + lightR)
        + vec3(${ATMOSPHERE.mie}.0 * 1.1 * (depthM + lightM))));
      sumR += through * dR;
      sumM += through * dM;
    }

    float mu = dot(direction, uSun);
    float g = ${ATMOSPHERE.mieDirection};
    float phaseR = 0.0596831 * (1.0 + mu * mu);
    float phaseM = 0.1193662 * (1.0 - g * g) * (1.0 + mu * mu)
      / ((2.0 + g * g) * pow(1.0 + g * g - 2.0 * g * mu, 1.5));
    vec3 light = ${SUN_INTENSITY} * (sumR * uRayleigh * phaseR
      + sumM * ${ATMOSPHERE.mie}.0 * phaseM);
    vec3 transmitted = exp(-(uRayleigh * depthR + vec3(${ATMOSPHERE.mie}.0 * depthM)));
    gl_FragColor = vec4(light, dot(transmitted, vec3(1.0 / 3.0)));
  }
`

export function createGlslAtmosphere(steps: number) {
  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    defines: { STEPS: steps, LIGHT_STEPS: ATMOSPHERE.lightSteps },
    uniforms: {
      uSun: { value: new Vector3(...SUN_DIRECTION).normalize() },
      uRayleigh: { value: new Vector3(...ATMOSPHERE.rayleigh) },
    },
    side: BackSide,
    ...atmosphereBlending,
  })
}
