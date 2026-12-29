# Ouvrir un monde dans NEBULA

Dans « Créer un univers », choisir un nom et saisir une graine. Ouvrir ensuite la sauvegarde dans la bibliothèque. Cliquer sur la planète pour afficher sa fiche. Entrée passe à l’objet suivant, Échap ferme la sélection. Le banc d’essai conserve sa référence fixe.

## Explorer plusieurs mondes

Ouvrir **Mondes** dans un univers. Choisir une galaxie et un système avec les boutons + et −, puis une planète. Les trois numéros G, S et P de la destination commencent à 1 dans l’interface. Les indices internes commencent à 0. Le premier monde conserve la graine d’origine, y compris pour les anciennes sauvegardes. Pour revenir à un lieu, retrouver son adresse dans le même univers. À la réouverture, la vue repart du premier monde.

Dans un univers de graine `nebula`, choisir G1 et S1. P1 est désertique, P2 rocheuse, P3 océanique, P4 gelée, P7 une géante gazeuse et P8 une géante de glaces. Chaque adresse détermine les cartes et une lune de démonstration. La mise en pause et la vitesse restent communes pendant les changements.

Le catalogue de démonstration tire quatre à dix entrées par système pour faciliter les essais. Cette distribution n’est pas une estimation astronomique. Les pages sont produites à la demande. Seule la destination choisie entraîne le calcul des textures et le chargement de la scène. Changer d’adresse recharge le rendu. Le vol interplanétaire continu, les positions partagées et les populations stellaires restent à construire.

**Inspecter** distingue la distance entre les centres de la planète et de sa lune de celle entre la caméra et le centre de la lune. Cette dernière apparaît aussi en unités astronomiques. **Commandes** détaille les sticks, les gâchettes et la sélection pour une manette à disposition standard.

### Lire le ciel depuis la caméra

Dans **Inspecter**, la hauteur de la lune est un angle par rapport au plan horizontal local. Son diamètre apparent dépend de son rayon et de la distance à la caméra. Le moteur compare les deux bords du disque à l’horizon géométrique de la planète. Un observateur en altitude peut ainsi voir une lune légèrement sous son plan horizontal. Un disque dégagé peut rester sombre, hors champ ou caché par des nuages. Le calcul ignore la réfraction, le relief et l’opacité locale des nuages.

La planète, la caméra et la lune utilisent des positions relatives en mètres. Pour deux repères ayant la même origine lointaine, le calcul enlève les translations communes avant de soustraire les positions. Ce modèle suppose des axes parallèles. Dans **Mondes**, chaque destination affiche sa distance depuis la planète visitée. La galaxie 1 est à l’origine de l’univers, les autres à quelques millions d’années-lumière. Les systèmes occupent un disque de 50 000 années-lumière de rayon. Les rayons des planètes croissent avec leur numéro. Ces positions sont fixes, fictives et ne pilotent pas encore le rendu.

## Premiers mondes de référence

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

Le tirage est uniforme entre les six familles pour faciliter l’exploration. Les proportions ne décrivent pas la fréquence de ces mondes dans la nature. Chaque destination utilise une étoile de référence et une atmosphère simplifiée. Les dimensions de l’hôte suivent trois gabarits. Les phases de formation des systèmes et de classification physique restent à développer.

Le calcul utilise des tirages séparés pour la famille, les vents, le relief et les matériaux. La graine détermine le monde, le préréglage graphique règle la précision. Les surfaces sont calculées dans un Web Worker. Sur les cartes solides, chaque rangée est pondérée par le cosinus de sa latitude. Le pourcentage de nuages denses couvre les points où le masque est au moins à moitié rempli. Il peut recouvrir l’océan ou la glace. Les géantes ont leur propre enveloppe nuageuse, sans terrain à explorer.

La rotation est une animation de présentation. L’horloge ne pilote pas encore l’évolution de la planète. Le zoom s’arrête en altitude. Voir [le survol et les limites actuelles](048.md).
