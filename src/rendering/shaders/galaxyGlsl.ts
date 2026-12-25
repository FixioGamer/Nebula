/* Points lumineux du décor d'accueil (GLSL, moteur WebGL). */

export const galaxyVertexShader = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  uniform float uScale;
  varying vec3 vColor;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    float size = aSize * uScale / -viewPosition.z;
    gl_PointSize = max(size, 1.0);
    // Sous un pixel, on baisse l'éclat pour éviter le scintillement.
    vColor = aColor * min(size, 1.0);
  }
`

export const galaxyFragmentShader = /* glsl */ `
  uniform float uOpacity;
  uniform float uSoftness;
  varying vec3 vColor;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float alpha = pow(1.0 - d, uSoftness) * uOpacity;
    gl_FragColor = vec4(vColor, alpha);
  }
`
