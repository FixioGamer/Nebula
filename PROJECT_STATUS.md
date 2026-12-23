# NEBULA — État du projet

Référence : docs/CAHIER_DES_CHARGES.md

## Étape actuelle

09 — Créer l'abstraction de sauvegarde locale : réalisée le 2026-12-23, en attente de validation.

## Étapes terminées

01 à 08 (validées).

## Étapes restantes

10 à 100, après validation de la 09.

## Fonctionnalités opérationnelles

Projet qui démarre et se compile. `npm run check`. Journal, écran d'erreur avec rechargement, capture des erreurs globales. Bibliothèques 3D installées, pas encore utilisées.

## Fonctionnalités incomplètes

Les modules de simulation ne contiennent aucun code. La sauvegarde fonctionne mais l'application ne l'appelle pas encore ; les univers ne sont pas définis. Les niveaux de qualité ne sont pas appliqués (étape 21).

## Environnement constaté (atelier distant)

- Au départ (étape 01) : dossier vide, pas de dépôt Git.
- Ubuntu 24.04, x86_64, 2 cœurs, 7,8 Go de RAM, 61 Go libres.
- Node 22.24.0, npm 10.9.9, pnpm 10.28.0, Git 2.43.0, Python 3.13.
- Registre npm accessible.
- Chrome 159 + Playwright : WebGL2 en rendu logiciel (llvmpipe), pas de GPU, pas de WebGPU.

## Versions npm relevées le 2026-12-23

vite 8.4.5, react 19.3.1, typescript 7.1.2 (6.0.3 retenue, voir ci-dessous),
three 0.188.0, @react-three/fiber 9.8.2, @react-three/drei 10.7.9,
zustand 5.1.1, vitest 5.1.2, eslint 10.17.0, prettier 3.10.3, idb 8.0.4.

## Contraintes et problèmes connus

- typescript-eslint exige TypeScript < 6.1 : utiliser TypeScript 6.0.x.
- @react-three/fiber exige React >= 19 < 19.4 : garder React en ~19.3.
- Performances et rendu final non mesurables ici (pas de GPU).
- L'atelier distant est temporaire : prévoir un dépôt GitHub.

- Avertissement console « THREE.Clock deprecated » avec @react-three/fiber 9.8.2 et three 0.188 (sans effet sur le rendu testé).

## Points à décider

- Dépôt GitHub : FixioGamer/Nebula (branche main), relié le 2026-12-23.
- Proposition : installer Vitest à l'étape 04 au lieu de l'étape 10.

Machine cible : Windows, RTX 4060, 32 Go de RAM.

## Prochaine étape autorisée

Aucune tant que l'étape 09 n'est pas validée. Ensuite : 10.
