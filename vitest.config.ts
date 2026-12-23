import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    // Les tests qui ont besoin d'un DOM le déclarent en tête de fichier.
    environment: 'node',
    restoreMocks: true,
    unstubGlobals: true,
    // Sans cela, Vitest vide les fichiers CSS importés.
    css: { include: [/tokens\.css/] },
  },
})
