export function supportsWebGl() {
  return document.createElement('canvas').getContext('webgl2') !== null
}

/** Nom de la carte graphique utilisée par le navigateur, s'il le communique. */
export function graphicsCardName(): string {
  const gl = document.createElement('canvas').getContext('webgl2', {
    powerPreference: 'high-performance',
  })
  if (!gl) return 'inconnue'
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const name: unknown = gl.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER)
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return typeof name === 'string' ? name : 'inconnue'
}
