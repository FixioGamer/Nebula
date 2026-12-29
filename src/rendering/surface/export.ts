import * as T from 'three'

// Le cliché conserve le champ vertical et adopte un cadre 16:9.
export async function export8K(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  source: T.PerspectiveCamera,
  signal: AbortSignal,
  progress: (value: number) => void,
) {
  const width = 7680,
    height = 4320
  const w = width / 2,
    h = height / 2
  const output = document.createElement('canvas')
  output.width = width
  output.height = height
  const ctx = output.getContext('2d', { alpha: false })
  if (!ctx) throw new Error('Mémoire insuffisante')
  const camera = source.clone()
  const target = new T.WebGLRenderTarget(w, h, { colorSpace: T.SRGBColorSpace })
  const pixels = new Uint8Array(w * h * 4)
  const image = ctx.createImageData(w, h)
  try {
    for (let i = 0; i < 4; i++) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
      signal.throwIfAborted()
      const left = (i % 2) * w,
        top = Math.floor(i / 2) * h
      camera.setViewOffset(width, height, left, top, w, h)
      const prev = renderer.getRenderTarget()
      try {
        renderer.setRenderTarget(target)
        renderer.render(scene, camera)
        renderer.readRenderTargetPixels(target, 0, 0, w, h, pixels)
        if (
          renderer.getContext().isContextLost() ||
          renderer.getContext().getError() !== 0
        )
          throw new Error('Lecture GPU impossible')
      } finally {
        renderer.setRenderTarget(prev)
      }
      for (let j = 0; j < h; j++)
        image.data.set(pixels.subarray(j * w * 4, (j + 1) * w * 4), (h - j - 1) * w * 4)
      ctx.putImageData(image, left, top)
      progress(i + 1)
    }
    return await new Promise<Blob>((resolve, reject) =>
      output.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('PNG indisponible'))),
        'image/png',
      ),
    )
  } finally {
    target.dispose()
    output.width = 0
    output.height = 0
  }
}
