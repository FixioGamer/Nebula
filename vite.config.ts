import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // La 3D est chargée à la demande : sans cette liste, le premier lancement de
  // `npm run dev` peut charger React deux fois.
  optimizeDeps: {
    include: [
      'three',
      '@react-three/fiber',
      'three/webgpu',
      'three/tsl',
      'three/addons/controls/OrbitControls.js',
      'three/addons/postprocessing/EffectComposer.js',
      'three/addons/postprocessing/OutputPass.js',
      'three/addons/postprocessing/RenderPass.js',
    ],
  },
})
