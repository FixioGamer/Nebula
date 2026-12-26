# Ouvrir un monde dans NEBULA

Dans « Créer un univers », choisir un nom et saisir une graine. Ouvrir ensuite la sauvegarde dans la bibliothèque. Cliquer sur la planète pour afficher sa fiche. Entrée passe à l’objet suivant, Échap ferme la sélection. Le banc d’essai conserve sa référence fixe.

![Six captures en orbite](familles.jpg)

De gauche à droite, puis de haut en bas, les captures correspondent aux graines suivantes. Elles proviennent du jeu sous Chromium en rendu logiciel, à 800 × 500, avant la dernière passe sur le détail des matériaux solides.

| Graine      | Famille          | Détail à observer                |
| ----------- | ---------------- | -------------------------------- |
| `aurore`    | Planète rocheuse | Fronts nuageux et rivages        |
| `delta`     | Géante gazeuse   | Tempête ovale et bandes ocre     |
| `azur`      | Géante de glaces | Bandes bleues et nuages élevés   |
| `nebula`    | Monde désertique | Bassins secs et crêtes           |
| `poussière` | Monde gelé       | Glace bleue et plateaux enneigés |
| `lune`      | Monde océan      | Rares terres émergées            |

## Portée de cette version

Le tirage est uniforme entre les six familles pour faciliter l’exploration. Les proportions ne décrivent pas la fréquence de ces mondes dans la nature. Chaque univers montre pour le moment une planète de démonstration et une étoile de référence. Les dimensions et l’atmosphère restent communes. Les phases de formation des systèmes et de classification physique restent à développer.

Le calcul utilise des tirages séparés pour la famille, les vents, le relief et les matériaux. La graine détermine le monde, le préréglage graphique règle la précision. Les surfaces sont calculées dans un Web Worker. Sur les cartes solides, chaque rangée est pondérée par le cosinus de sa latitude. Le pourcentage de nuages denses couvre les points où le masque est au moins à moitié rempli. Il peut recouvrir l’océan ou la glace. Les géantes ont leur propre enveloppe nuageuse, sans terrain à explorer.

La rotation est une animation de présentation. L’horloge ne pilote pas encore l’évolution de la planète. Le zoom s’arrête en altitude. La prochaine étape 048 concerne la transition entre échelles, avant les tuiles de terrain et les déplacements au sol.
