# NEBULA — Du Big Bang aux civilisations futures

Ces 180 sous-étapes précisent l’ordre de réalisation de la vision temporelle et visuelle. Elles complètent les 440 étapes techniques. Une case signale une fonctionnalité livrée dans ce parcours. Les systèmes existants serviront de base aux autres étapes.

## Observer le Mont-Blanc

Depuis **Explorer le sol → Mont Blanc** ou `#/mont-blanc`, choisir Face nord, Vue est, Panorama ou Téléobjectif. Le téléobjectif cadre le sommet avec un champ vertical de 7° qui descend à 2,5° à la molette. Les strates fines sont synthétiques. Glisser pour regarder, zoomer à la molette, puis cliquer de nouveau sur le point de vue pour rétablir son cadrage. Échap réaffiche les commandes.

Le curseur de 0 à 10 ajuste la résolution interne et le relief apparent de la matière. À 10 sur une fenêtre de 1 920 × 1 080, le moteur demande une image de 3 840 × 2 160 avant réduction. Le suréchantillonnage est plafonné à environ 8,3 millions de pixels. La résolution du modèle de terrain reste constante.

![Trois captures du moteur](orbite/mont-blanc.jpg)

La grille de 768 × 768 points couvre environ 20,4 km de côté. La géométrie part des altitudes Mapzen, avec des irrégularités procédurales sur les versants raides. L’ensoleillement est fixe, la neige dépend de la pente et de l’altitude. La matière Rock Face 03 de Poly Haven est projetée selon trois axes. Ces [sources et transformations](../public/terrain/sources.txt) sont disponibles localement. Les points de vue sont aériens et les bords de la zone s’estompent dans le ciel. Cette étude ne représente ni les conditions du jour ni une piste de ski praticable.

![Vue au téléobjectif](orbite/teleobjectif.jpg)

## Observer le sable

Sur Aster, double-cliquer sur le terrain pour choisir un point ou ouvrir **Macro sable** pour regarder sous ses pieds. La loupe indique les coordonnées X et Z en millimètres. Glisser ou utiliser les flèches pour explorer la parcelle, puis tourner la molette pour grossir. La barre représente environ 1 mm ou 0,25 mm au centre du plan de référence. **Retour au point de vue** conserve la position et le cadrage de la promenade.

![Même point à deux grossissements](orbite/sable.jpg)

La loupe reconstruit 46 × 38 mm autour du point choisi. Chaque cellule de 1 mm propose des grains en fonction de ses coordonnées. Les cellules voisines déterminent quels grains restent visibles. Les sillons et les dépressions suivent un champ de hauteur continu. Les diamètres nominaux vont de 0,124 à 1,56 mm. Les contacts peuvent se chevaucher et aucune physique granulaire n’est calculée.

Cette vue séparée simule du sable, même si le rayon passe à travers un rocher avant de toucher le terrain. Le passage entre la marche et la loupe reste discontinu.

### Photographie 8K

**PNG 8K** dans la loupe ou sur le Mont-Blanc calcule quatre vues de 3 840 × 2 160 pixels et les assemble sans interface. Si le téléchargement est bloqué, choisir **Ouvrir le PNG** pour enregistrer la photo depuis un nouvel onglet. La photo conserve le champ vertical et adopte un cadre 16:9. Prévoir plusieurs centaines de Mo disponibles. La résolution du fichier ne change ni la précision des données sources ni la résolution de la promenade.

[Deux extraits des photos 8K](orbite/extraits-8k.jpg) · 960 × 540 pixels au centre de chaque cliché, enregistrés en JPEG sans redimensionnement.

## Comparer les détails au sol

Depuis l’accueil, **Explorer le sol** ouvre Aster, un site rocheux fictif généré à partir d’une graine fixe. Choisir **Debout** (1,62 m) ou **Au ras du sol** (22 cm). Chaque bouton replace la caméra au point de départ. Le changement de qualité conserve le cadrage et la lumière.

| Réglage  | Géométrie et matière                                       | Résolution par rapport aux pixels CSS |
| -------- | ---------------------------------------------------------- | ------------------------------------- |
| Standard | Relief, sable et 520 blocs                                 | 75 % par axe                          |
| Élevé    | 1 700 pierres supplémentaires et perturbation des normales | 100 %                                 |
| Ultra    | 17 000 graviers supplémentaires et grain fin               | 100 à 200 % selon l’écran             |

En Ultra, la texture procédurale répartit 32 000 inclusions sur une tuile répétée du sol. Leurs pentes sont filtrées avant affichage. Ces grains modifient la lumière sans ajouter de géométrie. Le suréchantillonnage vise au moins 150 % par axe dans la limite de 8,3 millions de pixels, sans réduire la résolution sous celle de la fenêtre.

En cas d’échec, lire le diagnostic au-dessus de la capture fixe. **Réessayer en mode léger** recrée le canevas sans anticrénelage matériel et démarre en Standard. WebGL 2 reste nécessaire pour marcher.

Marcher avec les flèches ou ZQSD sur clavier français, glisser pour regarder et utiliser la molette pour zoomer. Masquer les commandes puis appuyer sur Échap pour les retrouver.

![Aster en vue debout et au ras du sol](orbite/aster.jpg)

Cette scène locale WebGL 2 sert à juger les matières. Le déplacement horizontal est limité à 12 mètres du point de départ. La caméra suit le maillage du terrain et peut traverser les pierres. Le ciel et la brume sont artistiques. Le site reste indépendant de l’atlas, du temps et des planètes enregistrées.

## Essayer la version actuelle

Dans **Notre Univers → Voyage dans le temps**, choisir un chapitre ou saisir un nombre entier d’années par rapport à 2026. Essayer `-70000000`, `-776` puis `250`. Le repère du chapitre reste affiché pour distinguer sa date de la position de lecture. Les 20 textes sont écrits à l’avance et identiques à chaque visite. L’atlas orbital garde sa propre horloge.

Dans **Banc d’essai graphique → Comparer**, choisir une vue et alterner A, B et C. Ces boutons désactivent la résolution et l’exposition automatiques et ramènent la correction à zéro. Refermer Comparer pour voir plus de la planète. Une capture PNG permet de juger les détails sans panneaux. Revenir à l’accueil puis rouvrir le banc pour rétablir les réglages de départ.

![Trois captures du moteur sur la planète procédurale du banc, en plein jour](orbite/abc.jpg)

Indiquer la vue, la lettre préférée ou « aucune », la note sur dix et le premier défaut visible. Ces trois courbes de couleur ne changent ni la géométrie ni les textures. Les vignettes sont recadrées et compressées.

## Règles de réalisation

Préparer les événements et les états de référence une fois, puis calculer à la demande les détails locaux reproductibles. Ne jamais présenter un récit inventé comme une prédiction. Si une planète n’existe pas à la date demandée, proposer son lieu de formation ou ses vestiges. La borne de +12 milliards d’années pourra être dépassée lorsque des modèles adaptés seront disponibles.

Repères scientifiques utilisés pour les ordres de grandeur du récit, [histoire cosmique de la NASA](https://science.nasa.gov/universe/overview/) et [évolution du Soleil](https://science.nasa.gov/sun/facts/). Les années des transitions sont des repères éditoriaux arrondis. Aucun calcul orbital du JPL n’est prolongé hors de son domaine.

## 01 — Le temps et le regard

- [x] T001 · Fixer le présent du récit à 2026 pour conserver les mêmes dates d’une session à l’autre.
- [x] T002 · Ouvrir une frise du Big Bang à douze milliards d’années dans le futur.
- [x] T003 · Saisir une année relative et sauter directement au chapitre correspondant.
- [x] T004 · Faire défiler les années dans les deux sens avec six vitesses et une pause.
- [x] T005 · Identifier séparément les repères historiques, reconstitutions, projections et fictions.
- [x] T006 · Écrire une première histoire future commune, des sondes aux archives stellaires.
- [x] T007 · Comparer trois courbes de couleur sur une planète fixe à exposition identique.
- [ ] T008 · Enregistrer le choix du joueur par vue, avec la possibilité de répondre « aucune ».
- [ ] T009 · Mémoriser l’instant et le lieu dans un lien partageable et dans les favoris.
- [ ] T010 · Relier la frise à la date de l’atlas pour les années civiles prises en charge.

## 02 — Une histoire reproductible

- [ ] T011 · Attribuer à chaque astre, région et population une identité stable.
- [ ] T012 · Définir un instant précis en jours entiers et fractions de jour, indépendant des images par seconde.
- [ ] T013 · Associer chaque événement à une date, une durée et des participants identifiés.
- [ ] T014 · Relier les événements à leurs causes pour interdire les conséquences prématurées.
- [ ] T015 · Versionner le récit et conserver les anciens catalogues pour les sauvegardes.
- [ ] T016 · Indexer les événements par région et intervalle de temps.
- [ ] T017 · Préparer hors ligne des états de référence au début de chaque grande époque.
- [ ] T018 · Rejouer les changements locaux depuis le dernier état disponible.
- [ ] T019 · Revenir à une date antérieure en rechargeant son état de référence.
- [ ] T020 · Ouvrir une branche de laboratoire qui laisse intact le récit d’origine.

## 03 — Première Terre en orbite

- [ ] T021 · Importer des cartes terrestres datées avec attribution et droits de redistribution.
- [ ] T022 · Séparer réflectance du sol, nuages, relief et lumières urbaines.
- [ ] T023 · Construire une pyramide de tuiles terrestres sur les six faces d’un cube.
- [ ] T024 · Aligner méridien, axe de rotation et coordonnées géographiques.
- [ ] T025 · Calculer la position du Soleil pour l’instant choisi.
- [ ] T026 · Appliquer inclinaison, saison et rotation à la première scène terrestre.
- [ ] T027 · Orienter les reflets océaniques selon le Soleil et l’observateur.
- [ ] T028 · Projeter les ombres des nuages sur le relief et l’océan.
- [ ] T029 · Transférer la caméra de l’atlas à l’orbite en conservant la date.
- [ ] T030 · Permettre un tour de Terre continu avec arrêt au terminateur.

## 04 — De l’orbite à une côte témoin

- [ ] T031 · Choisir un littoral documenté avec imagerie et modèle d’altitude compatibles.
- [ ] T032 · Construire une géométrie à partir des altitudes et des profondeurs disponibles.
- [ ] T033 · Découper le terrain selon l’erreur visible en pixels.
- [ ] T034 · Précharger les tuiles dans la direction du vol.
- [ ] T035 · Conserver le terrain parent jusqu’à la disponibilité des détails.
- [ ] T036 · Raccorder les frontières de résolution différente sans fissure.
- [ ] T037 · Déplacer l’origine des calculs près de la caméra durant la descente.
- [ ] T038 · Passer de la diffusion atmosphérique orbitale à celle du ciel local.
- [ ] T039 · Faire varier brume, contraste et visibilité avec l’altitude.
- [ ] T040 · Se poser à hauteur humaine sur la côte et repartir au même point orbital.

## 05 — Lumière et matières au sol

- [ ] T041 · Régler la réponse de la caméra à partir de luminances de référence.
- [ ] T042 · Modéliser l’adaptation entre plein soleil et ombre profonde.
- [ ] T043 · Éclairer les ombres par le ciel et les surfaces voisines.
- [ ] T044 · Calculer la pénombre selon la taille apparente du Soleil.
- [ ] T045 · Reproduire l’érosion d’une falaise en suivant ses couches géologiques.
- [ ] T046 · Mélanger sable, graviers et roche selon pente et exposition marine.
- [ ] T047 · Faire évoluer la rugosité du sable au passage de l’eau.
- [ ] T048 · Réfracter la lumière dans les faibles profondeurs.
- [ ] T049 · Animer les vagues selon le vent et la bathymétrie locale.
- [ ] T050 · Produire une même vue au lever du jour, à midi et au coucher du Soleil.

## 06 — Du mètre au millimètre

- [ ] T051 · Associer une graine persistante à chaque petite parcelle.
- [ ] T052 · Distribuer les pierres selon leur taille et le sens du ruissellement.
- [ ] T053 · Remplacer progressivement les normales de surface par du vrai relief.
- [ ] T054 · Faire apparaître les grains de sable visibles depuis la caméra. Loupe liée aux coordonnées du terrain. Reste à rendre la transition continue et à distinguer les matériaux.
- [ ] T055 · Générer des fissures qui suivent la structure de la roche.
- [ ] T056 · Distribuer les mousses selon l’humidité et l’ombre.
- [ ] T057 · Construire des brins d’herbe avec courbure et nervures.
- [ ] T058 · Faire traverser les feuilles fines par une partie de la lumière.
- [ ] T059 · Former des gouttes de rosée avec réfraction et tension de surface approchée.
- [ ] T060 · Retrouver le même caillou après un trajet aller-retour depuis l’espace.

## 07 — La première fourmi

- [ ] T061 · Choisir une espèce cohérente avec le site et la période.
- [ ] T062 · Construire tête, thorax, abdomen et six pattes articulées à l’échelle réelle.
- [ ] T063 · Décrire les reflets de la cuticule et les poils visibles en gros plan.
- [ ] T064 · Poser les pattes sur les grains de sable avec une cinématique inverse.
- [ ] T065 · Animer la marche et le franchissement d’une brindille.
- [ ] T066 · Orienter les antennes en fonction des obstacles.
- [ ] T067 · Déposer une piste chimique simplifiée et la laisser se dissiper.
- [ ] T068 · Relier la recherche de nourriture à l’état de la colonie.
- [ ] T069 · Rejouer une sortie de fourmilière depuis un état daté.
- [ ] T070 · Suivre le même individu en caméra macro et retrouver son trajet en rembobinant.

## 08 — Le ciel depuis le sol

- [ ] T071 · Distinguer le barycentre Terre–Lune des positions des deux corps.
- [ ] T072 · Caler la Lune sur des éphémérides de référence à période documentée.
- [ ] T073 · Transformer les directions célestes dans le repère local de l’observateur.
- [ ] T074 · Calculer le diamètre apparent des disques et les phases.
- [ ] T075 · Charger un catalogue stellaire avec mouvement propre et magnitude.
- [ ] T076 · Masquer les astres sous l’horizon ou derrière le relief.
- [ ] T077 · Atténuer les étoiles en plein jour et près des agglomérations.
- [ ] T078 · Combiner réfraction à l’horizon et extinction atmosphérique.
- [ ] T079 · Faire traverser la scène par une ombre d’éclipse calculée.
- [ ] T080 · Observer une éclipse documentée depuis deux lieux à la même seconde.

## 09 — Une Terre vivante

- [ ] T081 · Calculer un bilan énergétique par cellule climatique.
- [ ] T082 · Transporter l’humidité à grande échelle avec les vents dominants.
- [ ] T083 · Construire des bassins versants alimentés par les précipitations.
- [ ] T084 · Modéliser le stockage saisonnier de la neige et la fonte.
- [ ] T085 · Délimiter les biomes selon climat, sol et altitude.
- [ ] T086 · Simuler la croissance et la mort des arbres en groupes.
- [ ] T087 · Répartir les animaux selon l’eau disponible et les ressources.
- [ ] T088 · Donner aux troupeaux des routes saisonnières persistantes.
- [ ] T089 · Reconstituer la succession végétale après un incendie.
- [ ] T090 · Passer des populations statistiques aux individus proches sans doubler les effectifs.

## 10 — Le passé profond

- [ ] T091 · Importer des reconstructions tectoniques avec leurs limites temporelles.
- [ ] T092 · Suivre un point de croûte lors de la dérive des continents.
- [ ] T093 · Reconstruire les côtes anciennes selon le niveau marin de l’époque.
- [ ] T094 · Faire naître les chaînes montagneuses et atténuer leur relief par érosion.
- [ ] T095 · Représenter la Terre primitive et la formation des premiers océans.
- [ ] T096 · Introduire les écosystèmes microbiens dans les zones compatibles.
- [ ] T097 · Faire évoluer la teneur en oxygène par grandes périodes documentées.
- [ ] T098 · Déplacer les calottes glaciaires selon les reconstructions climatiques.
- [ ] T099 · Choisir les espèces fossiles par formation géologique et fourchette de dates.
- [ ] T100 · Afficher les incertitudes géographiques lors d’un saut de plusieurs millions d’années.

## 11 — Un site du Crétacé

- [ ] T101 · Délimiter une plaine alluviale à partir d’une formation fossilifère publiée.
- [ ] T102 · Restituer rivières, bancs de sable et sols à partir des dépôts.
- [ ] T103 · Peupler la végétation avec les groupes identifiés par les pollens.
- [ ] T104 · Reconstruire un squelette de dinosaure avec proportions documentées.
- [ ] T105 · Estimer musculature, masse et centre de gravité de l’animal.
- [ ] T106 · Animer la marche avec transfert du poids et déformation du sol.
- [ ] T107 · Distinguer les tissus attestés des couleurs hypothétiques.
- [ ] T108 · Faire interagir un herbivore avec les plantes et les points d’eau.
- [ ] T109 · Montrer une scène de groupe plausible sans mélanger les âges géologiques.
- [ ] T110 · Faire évoluer la région avant et après la crise de fin du Crétacé.

## 12 — Des sociétés humaines au Moyen Âge

- [ ] T111 · Choisir une ville et une année où plans, vestiges et textes se recoupent.
- [ ] T112 · Reconstituer la topographie antérieure aux grands travaux modernes.
- [ ] T113 · Restituer rues, parcelles et fortifications connues.
- [ ] T114 · Construire les maisons à partir des techniques locales attestées.
- [ ] T115 · Montrer les chantiers dont la construction s’étend sur plusieurs décennies.
- [ ] T116 · Éclairer les intérieurs par les ouvertures et les foyers.
- [ ] T117 · Animer vêtements et gestes des artisans avec des outils de l’époque.
- [ ] T118 · Donner aux habitants fictifs un foyer, des activités et des trajets cohérents.
- [ ] T119 · Faire varier les marchés selon récoltes, échanges et saisons.
- [ ] T120 · Comparer au même endroit l’an 1250 et la ville actuelle.

## 13 — Civilisations fictives persistantes

- [ ] T121 · Construire une population initiale avec stocks de nourriture, eau et énergie.
- [ ] T122 · Répartir naissances, décès et migrations par cohortes.
- [ ] T123 · Faire naître les villages aux endroits accessibles et habitables.
- [ ] T124 · Relier production, transport et consommation par des flux limités.
- [ ] T125 · Faire évoluer les techniques selon connaissances et ressources disponibles.
- [ ] T126 · Conserver les traces des périodes de crise dans le bâti.
- [ ] T127 · Transmettre des archives entre générations avec pertes possibles.
- [ ] T128 · Déployer les ports lunaires du récit si les conditions matérielles le permettent.
- [ ] T129 · Simuler les délais de communication et les départs interstellaires.
- [ ] T130 · Retrouver les mêmes ruines et les mêmes descendants après un saut temporel.

## 14 — Le Système solaire dans la durée

- [ ] T131 · Calculer la période de validité de chaque source orbitale.
- [ ] T132 · Relier les données connues aux trajectoires approximatives sans saut visible.
- [ ] T133 · Reconstruire l’accrétion des planétésimaux dans un disque protoplanétaire.
- [ ] T134 · Traiter les collisions avec bilan de masse et de quantité de mouvement.
- [ ] T135 · Calculer l’évolution du flux solaire reçu par chaque planète.
- [ ] T136 · Représenter la perte atmosphérique et le refroidissement des mondes rocheux.
- [ ] T137 · Faire varier les bandes et tempêtes des géantes gazeuses selon leur dynamique.
- [ ] T138 · Distinguer croûte solide, océan, plafond nuageux et profondeur inaccessible.
- [ ] T139 · Évoluer vers la géante rouge puis la naine blanche avec des durées modélisées.
- [ ] T140 · Permettre de suivre les matériaux d’une planète disparue dans ses vestiges.

## 15 — Autres systèmes planétaires

- [ ] T141 · Importer des étoiles répertoriées avec position, distance et incertitude.
- [ ] T142 · Associer les exoplanètes mesurées à leur étoile hôte.
- [ ] T143 · Compléter les caractéristiques manquantes sous hypothèses identifiées.
- [ ] T144 · Distribuer les masses et les orbites des systèmes fictifs de manière plausible.
- [ ] T145 · Écarter les configurations manifestement instables ou simuler leur évolution.
- [ ] T146 · Modéliser les effets du verrouillage gravitationnel sur le climat.
- [ ] T147 · Former les lunes et anneaux à partir des propriétés du système.
- [ ] T148 · Accorder les spectres atmosphériques à la composition et à l’étoile locale.
- [ ] T149 · Construire le ciel des doubles étoiles avec des ombres distinctes.
- [ ] T150 · N’autoriser la vie fictive qu’avec un scénario explicite et des ressources plausibles.

## 16 — Grandes échelles et Big Bang

- [ ] T151 · Définir les paramètres cosmologiques et leurs sources.
- [ ] T152 · Intégrer les équations de Friedmann pour obtenir le facteur d’échelle.
- [ ] T153 · Séparer distances comobiles, distances physiques et dimensions des systèmes liés.
- [ ] T154 · Calculer le temps de trajet de la lumière et le décalage spectral.
- [ ] T155 · Proposer une vue à temps cosmique commun et une vue du ciel reçu.
- [ ] T156 · Représenter le plasma primordial sans placer une explosion au centre de l’espace.
- [ ] T157 · Faire apparaître la dernière diffusion et le fond cosmologique.
- [ ] T158 · Reconstruire les premières structures à partir d’un champ de densité reproductible.
- [ ] T159 · Former des étoiles et suivre l’enrichissement chimique des galaxies.
- [ ] T160 · Raccorder le catalogue observé aux régions fictives avec une carte de provenance.

## 17 — Phénomènes extrêmes et futurs lointains

- [ ] T161 · Reproduire la granulation, les taches et les éruptions des étoiles actives.
- [ ] T162 · Déclencher les supernovas selon l’évolution stellaire et la binarité.
- [ ] T163 · Faire voyager la lumière et la matière éjectée à leurs vitesses respectives.
- [ ] T164 · Orienter les faisceaux des pulsars selon la rotation et l’observateur.
- [ ] T165 · Calculer la déviation des rayons autour d’un trou noir isolé.
- [ ] T166 · Afficher l’accrétion seulement si de la matière alimente le disque.
- [ ] T167 · Relier la visibilité depuis le sol à l’angle apparent et à la luminosité.
- [ ] T168 · Faire évoluer les populations stellaires jusqu’à douze milliards d’années dans le futur.
- [ ] T169 · Étendre la frise par ordres de grandeur au-delà du premier horizon.
- [ ] T170 · Comparer plusieurs destins cosmologiques hypothétiques avec paramètres déclarés.

## 18 — Distribution et exploration libre

- [ ] T171 · Générer avant livraison les grands événements et les états de référence partagés.
- [ ] T172 · Regrouper les ressources par région, époque et niveau de détail.
- [ ] T173 · Télécharger en priorité ce qui se trouve devant la caméra.
- [ ] T174 · Permettre de préparer un itinéraire complet pour le mode hors connexion.
- [ ] T175 · Fixer un budget de cache et conserver séparément les découvertes du joueur.
- [ ] T176 · Reprendre le téléchargement d’une région après interruption.
- [ ] T177 · Répartir la synthèse locale entre processeur, travailleurs et carte graphique.
- [ ] T178 · Préserver les détails en mouvement avec une reconstruction temporelle stable.
- [ ] T179 · Proposer une sortie 4K native lorsque le matériel le permet et indiquer la résolution effective.
- [ ] T180 · Livrer un voyage continu du ciel primordial à une fourmi, puis à une civilisation future, avec retour au même lieu.
