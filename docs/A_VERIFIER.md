# À vérifier sur la machine cible

Liste remplie au fil du rattrapage (étapes 006 à 030), à donner en une fois à la fin. Noter pour chaque point : bien, ou ce qui gêne.

Avant : « Pull origin », `npm install`, `npm run dev`.

## Banc d'essai (`#/banc`), à noter avec une capture

- [ ] Technique affichée : WebGPU.
- [ ] Images par seconde et temps de la carte graphique, avec la finesse « Très fine », fenêtre en plein écran.
- [ ] Les mêmes, avec la qualité « Ultra » choisie dans les Paramètres.
- [ ] Images par seconde en s'approchant au plus près de la planète.
- [ ] Cases « Ombres » et « Éclat lumineux » : différence visible ?
- [ ] Clic sur la planète, puis deux fois Entrée pour la fiche du Soleil.

## Univers

- [ ] Images par seconde affichées en bas à gauche.
- [ ] Glisser, molette, double-clic : fluides ?
- [ ] Vol libre (Z Q S D, Espace, C, Maj) : agréable ou trop rapide ?
- [ ] Sensibilité et champ de vision dans Paramètres, Caméra.
- [ ] Bouton « Commandes » et touche `?`.

- [ ] Univers : comparer les graines aurore et poussière, sélectionner la planète et vérifier la fiche au retour.

## Étape 052 · Distances entre mondes

- [ ] Dans un univers, ouvrir « Mondes » : chaque planète affiche « à … au » ; « Ici » pour la planète visitée.
- [ ] Changer de système (distances en al), puis de galaxie (millions d'al) : lisible ?

## Menus

- [ ] Encadré « Bienvenue » et « Revoir la présentation ».
- [ ] Bibliothèque : recherche, vignettes, « Renommer ».
- [ ] Paramètres : « Revenir aux réglages d'origine ».

## Rendu, à comparer aux photos

- [ ] Les huit critères de [REFERENCES_VISUELLES.md](REFERENCES_VISUELLES.md) : lesquels sont les plus faux ?

## Textures (facultatif)

- [ ] Choisir un ensemble CC0 2K de roche sur ambientCG ou Poly Haven et le ranger selon [TEXTURES.md](TEXTURES.md).

## Interface

- [ ] Dans un univers, ne plus bouger 4 secondes : l’interface s’efface ; souris ou Tab : elle revient. Délai agréable ?

## Comparaison

- [ ] Banc, « Comparer » : passer les cinq vues à côté d’une photo de la Terre, noter les deux plus gros défauts.
- [ ] « Enregistrer une capture » : le fichier PNG s’ouvre-t-il et montre-t-il la planète (en WebGPU) ?

## Budgets

- [ ] Banc, en « Élevée » puis en « Ultra » : la ligne « Budget » dit-elle « tenu » ?

## Mode photo

- [ ] Banc : ouvrir « Mode photo ». La planète et les nuages s’arrêtent, les panneaux et le cercle de sélection disparaissent ; l’orbite et le zoom restent utilisables.
- [ ] « Capturer en PNG » : l’image s’ouvre, est nette et ne contient aucun panneau. La qualité choisie dans les Paramètres reste la limite de résolution (pas de réduction adaptative).
- [ ] Quitter avec Échap ou le bouton : retrouver les mêmes réglages et la même vue ; si une vue fixe était choisie dans « Comparer », la planète reste arrêtée.
