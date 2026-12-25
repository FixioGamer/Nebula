# Shaders

Les programmes qui tournent sur la carte graphique.

- Nouveaux shaders en TSL (WebGPU, repli WebGL 2) : ici seulement, ESLint le vérifie.
- Un fichier par sujet ; les fonctions réutilisables à part (`raySphere`, `phases`).
- Les constantes physiques vivent dans un module sans shader (`atmosphereModel.ts`).
- `galaxyGlsl.ts` : ancien GLSL du décor d'accueil, à convertir (étape 116).
- Une erreur de shader fait échouer le test du banc d'essai.
