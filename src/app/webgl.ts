export function supportsWebGl() {
  return document.createElement('canvas').getContext('webgl2') !== null
}
