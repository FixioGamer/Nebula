# Diagnostic au 2026-12-24 (reprise selon le cahier des charges V3)

Base mesurée : environ 2 600 lignes hors tests.

## Solide, à conserver

React, TypeScript strict, séparation en couches, vérification GitHub (Linux, Windows), sauvegarde locale versionnée, navigation, écrans de création et de bibliothèque, horloge simulée.

## Partiel

- Scène 3D : boucle de rendu et fond étoilé, objet témoin, aucune caméra pilotable.
- Galaxie : décor en points de l'écran de démarrage, sans lien avec l'univers.
- Graine : enregistrée, ne génère encore rien.
- HUD, inspecteur, adaptation mobile (panneau qui couvre la scène).

## Absent

Génération procédurale, cosmologie, étoiles, planètes, terrains, atmosphères, océans, végétation, exploration, physique. 13 des 15 domaines de src/simulation sont vides.

## Problèmes d'architecture à traiter

1. Aucun pipeline de rendu physique (HDR maîtrisé, exposition, matériaux, textures, post-traitement).
2. WebGL2 ou WebGPU non tranché : les shaders GLSL actuels ne passent pas tels quels au moteur WebGPU de three.js. À décider avant d'en écrire beaucoup.
3. Ni coordonnées hiérarchiques ni origine flottante : indispensables aux grandes distances.
4. Aucun calcul en Web Worker.
5. Deux rendus 3D séparés (accueil et univers) sans base commune.

## Prochaine étape proposée

032 — Choix du moteur de rendu, avec un banc d'essai visible : une planète éclairée, en WebGL2 et en WebGPU, mesurée sur la machine cible.
