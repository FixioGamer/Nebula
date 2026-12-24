# NEBULA — État du projet

Référence : docs/CAHIER_DES_CHARGES.md

## Étape actuelle

15 — Créer les panneaux et fenêtres : réalisée le 2026-12-24, en attente de validation.

## Étapes terminées

01 à 14 (validées).

## Étapes restantes

16 à 100, après validation de la 15.

## Fonctionnalités opérationnelles

Projet qui démarre et se compile. `npm run check` (types, lint, format, 39 tests). Journal, écran d'erreur avec rechargement, capture des erreurs globales. Store des réglages et sauvegarde locale (testés, pas encore utilisés par l'écran). Fenêtre des paramètres : qualité graphique de la galaxie, enregistrée. Création d'un univers (nom, graine) avec contrôle des champs. Bibliothèque d'univers : liste les sauvegardes, supprime après confirmation. Barre de chargement basée sur le travail réel (polices, moteur 3D, étoiles, première image). Écran de démarrage avec galaxie spirale barrée animée (décor 3D, immobile si le système demande moins d'animations, masqué sans WebGL). Le niveau de qualité par défaut s'applique à ce décor.

## Fonctionnalités incomplètes

Les modules de simulation ne contiennent aucun code. La sauvegarde fonctionne mais l'application ne l'appelle pas encore ; un univers ne peut pas encore être ouvert et sa graine ne génère rien pour le moment (étape 32 et suivantes). L'écran de démarrage n'a pas encore de bouton d'entrée (rien à ouvrir avant l'étape 13). La fluidité n'est pas mesurée sur la machine cible. Le module 3D pèse environ 930 Ko (chargé à part).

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
- Node.js 22.12 minimum (Vitest) ; jsdom limité à la 27 pour la même raison.
- Performances et rendu final non mesurables dans l'atelier distant (pas de GPU).
- Le projet n'a pas encore été vérifié par `npm run check` sous Windows.
- Avertissement console « THREE.Clock deprecated » avec @react-three/fiber 9.8.2 et three 0.188 (sans effet sur le rendu testé).
- globalErrors.ts n'a pas de test automatique.

## Points à décider

Aucun.

Dépôt : FixioGamer/Nebula (branche main). Machine cible : Windows, RTX 4060, 32 Go de RAM.

## Prochaine étape autorisée

Aucune tant que l'étape 15 n'est pas validée. Ensuite : 16.
