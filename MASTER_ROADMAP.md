# NEBULA — Feuille de route : 440 étapes, 44 phases

[Voyage dans le temps et réalisme](docs/VOYAGE_TEMPS.md) — 180 sous-étapes complémentaires. Frise narrative et comparaison A/B/C disponibles.

Références : docs/CAHIER_DES_CHARGES_V3.md et docs/EXIGENCES_VISUELLES.md. Remplace le plan à 2 000 étapes (docs/archives). Phases 41 à 44 ajoutées pour couvrir la vision du porteur du projet. Les étapes sont suivies dans l'ordre des numéros ; les partielles des phases 01 à 03 sont complétées quand elles deviennent nécessaires.

État mesuré sur le code : 49 terminées, 13 partielles, 378 à faire. Les étapes sont suivies dans l'ordre des numéros ; depuis le 26 décembre 2026, on reprend d'abord celles laissées de côté (006 à 030).

[Notre Univers](docs/NOTRE_UNIVERS.md) ouvre un atlas du Système solaire avec lecture temporelle réversible. Les étapes 160, 161, 162 et 170 sont amorcées dans cet atlas. Leur intégration à la scène 3D reste à faire.

## Phase 01 — Architecture et consolidation

| Étape | Titre                                    | État      |
| ----- | ---------------------------------------- | --------- |
| 001   | Socle React, TypeScript et Vite          | terminée  |
| 002   | Couches et règles de dépendances         | terminée  |
| 003   | Outils de qualité et vérification GitHub | terminée  |
| 004   | Tests unitaires et navigateur            | partielle |
| 005   | Journal et gestion des erreurs           | partielle |
| 006   | Contrats entre moteurs                   | terminée  |
| 007   | Unités et grandeurs physiques            | terminée  |
| 008   | Calculs en Web Workers                   | terminée  |
| 009   | Configuration et préréglages             | terminée  |
| 010   | Architecture consolidée pour les moteurs | terminée  |

## Phase 02 — Application et expérience utilisateur

| Étape | Titre                                 | État      |
| ----- | ------------------------------------- | --------- |
| 011   | Écran de démarrage et chargement réel | terminée  |
| 012   | Navigation par adresses               | terminée  |
| 013   | Création d'univers                    | terminée  |
| 014   | Bibliothèque d'univers                | terminée  |
| 015   | Fenêtre des paramètres                | terminée  |
| 016   | HUD et inspecteur                     | partielle |
| 017   | Adaptation aux écrans                 | partielle |
| 018   | Recherche, vignettes et renommage     | terminée  |
| 019   | Accessibilité et commandes            | terminée  |
| 020   | Expérience de première visite         | terminée  |

## Phase 03 — Direction artistique photoréaliste

| Étape | Titre                                       | État      |
| ----- | ------------------------------------------- | --------- |
| 021   | Identité de l'interface                     | terminée  |
| 022   | Exigences visuelles écrites                 | partielle |
| 023   | Références astronomiques et photographiques | terminée  |
| 024   | Charte de lumière, couleur et exposition    | terminée  |
| 025   | Bibliothèque de textures libres et sources  | partielle |
| 026   | Interface discrète devant l'image           | terminée  |
| 027   | Bancs de comparaison visuelle               | terminée  |
| 028   | Budgets de qualité par préréglage           | terminée  |
| 029   | Mode photo                                  | terminée  |
| 030   | Revue artistique                            | terminée  |

## Phase 04 — Moteur graphique 3D

| Étape | Titre                                 | État     |
| ----- | ------------------------------------- | -------- |
| 031   | Scène principale et boucle de rendu   | terminée |
| 032   | Choix WebGL2 ou WebGPU                | terminée |
| 033   | Pipeline HDR linéaire et tone mapping | terminée |
| 034   | Exposition physique                   | terminée |
| 035   | Matériaux PBR                         | terminée |
| 036   | Organisation des shaders              | terminée |
| 037   | Ombres                                | terminée |
| 038   | Post-traitement mesuré                | terminée |
| 039   | Ressources GPU et cycle de vie        | terminée |
| 040   | Qualité adaptée au matériel           | terminée |

## Phase 05 — Caméras, échelles et navigation

La 048 couvre le changement d’échelle de l’aperçu orbital au survol. Le relief appartient aux étapes 191 à 200, l’atterrissage à la 315, la marche à la 322 et les collisions au sol à la 333. Voir [le périmètre et les limites](docs/orbite/048.md).

| Étape | Titre                      | État     |
| ----- | -------------------------- | -------- |
| 041   | Caméra orbitale            | terminée |
| 042   | Zoom continu               | terminée |
| 043   | Vol libre                  | terminée |
| 044   | Approche d'une cible       | terminée |
| 045   | Inertie et confort         | terminée |
| 046   | Champ de vision naturel    | terminée |
| 047   | Sélection d'objets         | terminée |
| 048   | Changement d'échelle       | terminée |
| 049   | Clavier, souris et manette | terminée |
| 050   | Repères de distance        | terminée |

## Phase 06 — Coordonnées et distances extrêmes

La 052 distingue [les adresses des mondes](docs/orbite/README.md) et leurs coordonnées physiques. Les adresses et les positions relatives dans le repère de la planète fonctionnent. Les positions communes à toutes les échelles restent à construire.

| Étape | Titre                      | État      |
| ----- | -------------------------- | --------- |
| 051   | Unités astronomiques       | terminée  |
| 052   | Coordonnées hiérarchiques  | partielle |
| 053   | Origine flottante          | à faire   |
| 054   | Profondeur logarithmique   | à faire   |
| 055   | Repères locaux             | à faire   |
| 056   | Précision dans les shaders | à faire   |
| 057   | Secteurs de l'espace       | à faire   |
| 058   | Transitions de repère      | à faire   |
| 059   | Orientation des corps      | à faire   |
| 060   | Validation de la précision | à faire   |

## Phase 07 — Génération procédurale et seeds

| Étape | Titre                          | État      |
| ----- | ------------------------------ | --------- |
| 061   | Graine enregistrée par univers | partielle |
| 062   | Générateur déterministe commun | terminée  |
| 063   | Seeds hiérarchiques            | terminée  |
| 064   | Distributions physiques        | à faire   |
| 065   | Bruits CPU et GPU              | à faire   |
| 066   | Génération à la demande        | à faire   |
| 067   | Cache                          | à faire   |
| 068   | Versions des algorithmes       | à faire   |
| 069   | Noms procéduraux               | à faire   |
| 070   | Reproductibilité prouvée       | à faire   |

## Phase 08 — Naissance de l'univers

| Étape | Titre                         | État    |
| ----- | ----------------------------- | ------- |
| 071   | Modèle cosmologique simplifié | à faire |
| 072   | Paramètres initiaux           | à faire |
| 073   | Plasma primordial             | à faire |
| 074   | Nucléosynthèse                | à faire |
| 075   | Recombinaison et fond diffus  | à faire |
| 076   | Âges sombres                  | à faire |
| 077   | Fluctuations de matière       | à faire |
| 078   | Statut scientifique affiché   | à faire |
| 079   | Visualisation des époques     | à faire |
| 080   | Récit interactif              | à faire |

## Phase 09 — Expansion et grandes structures

| Étape | Titre                       | État    |
| ----- | --------------------------- | ------- |
| 081   | Facteur d'échelle           | à faire |
| 082   | Refroidissement             | à faire |
| 083   | Matière noire               | à faire |
| 084   | Effondrement gravitationnel | à faire |
| 085   | Halos                       | à faire |
| 086   | Croissance des structures   | à faire |
| 087   | Premières étoiles           | à faire |
| 088   | Premières galaxies          | à faire |
| 089   | Accélération cosmique       | à faire |
| 090   | Cohérence des époques       | à faire |

## Phase 10 — Réseau cosmique

| Étape | Titre                       | État    |
| ----- | --------------------------- | ------- |
| 091   | Filaments                   | à faire |
| 092   | Vides                       | à faire |
| 093   | Nœuds et amas               | à faire |
| 094   | Groupes de galaxies         | à faire |
| 095   | Milieu intergalactique      | à faire |
| 096   | Distribution 3D             | à faire |
| 097   | Rendu à grande échelle      | à faire |
| 098   | Niveaux de détail cosmiques | à faire |
| 099   | Navigation dans le réseau   | à faire |
| 100   | Cohérence statistique       | à faire |

## Phase 11 — Galaxies

| Étape | Titre                              | État      |
| ----- | ---------------------------------- | --------- |
| 101   | Modèle de galaxie                  | à faire   |
| 102   | Spirales et barrées                | à faire   |
| 103   | Elliptiques                        | à faire   |
| 104   | Lenticulaires                      | à faire   |
| 105   | Irrégulières                       | à faire   |
| 106   | Rendu d'une galaxie (décor actuel) | partielle |
| 107   | Poussières et absorption           | à faire   |
| 108   | Populations stellaires             | à faire   |
| 109   | Collisions                         | à faire   |
| 110   | Transition galaxie vers étoiles    | à faire   |

## Phase 12 — Nébuleuses et milieu interstellaire

| Étape | Titre                      | État    |
| ----- | -------------------------- | ------- |
| 111   | Nuages moléculaires        | à faire |
| 112   | Nébuleuses en émission     | à faire |
| 113   | Nébuleuses par réflexion   | à faire |
| 114   | Nébuleuses obscures        | à faire |
| 115   | Rendu volumétrique         | à faire |
| 116   | Régions de formation       | à faire |
| 117   | Restes de supernova        | à faire |
| 118   | Nébuleuses planétaires     | à faire |
| 119   | Extinction de la lumière   | à faire |
| 120   | Performances volumétriques | à faire |

## Phase 13 — Étoiles et rendu stellaire

| Étape | Titre                                     | État    |
| ----- | ----------------------------------------- | ------- |
| 121   | Masse, rayon, luminosité                  | à faire |
| 122   | Température et couleur du corps noir      | à faire |
| 123   | Types spectraux                           | à faire |
| 124   | Surface et granulation                    | à faire |
| 125   | Assombrissement au bord                   | à faire |
| 126   | Taches                                    | à faire |
| 127   | Couronne et protubérances                 | à faire |
| 128   | Éclat à grande distance                   | à faire |
| 129   | Ciel étoilé fondé sur le catalogue généré | à faire |
| 130   | Fiche stellaire                           | à faire |

## Phase 14 — Vie et mort des étoiles

| Étape | Titre                    | État    |
| ----- | ------------------------ | ------- |
| 131   | Protoétoiles             | à faire |
| 132   | Séquence principale      | à faire |
| 133   | Géantes                  | à faire |
| 134   | Supergéantes             | à faire |
| 135   | Naines blanches          | à faire |
| 136   | Supernovas               | à faire |
| 137   | Nébuleuses résiduelles   | à faire |
| 138   | Évolution selon la masse | à faire |
| 139   | Diagramme HR             | à faire |
| 140   | Événements datés         | à faire |

## Phase 15 — Objets compacts

| Étape | Titre                     | État    |
| ----- | ------------------------- | ------- |
| 141   | Étoiles à neutrons        | à faire |
| 142   | Pulsars                   | à faire |
| 143   | Trous noirs stellaires    | à faire |
| 144   | Trous noirs supermassifs  | à faire |
| 145   | Lentille gravitationnelle | à faire |
| 146   | Disques d'accrétion       | à faire |
| 147   | Jets                      | à faire |
| 148   | Binaires compactes        | à faire |
| 149   | Échelles et dangers       | à faire |
| 150   | Statut scientifique       | à faire |

## Phase 16 — Systèmes stellaires

| Étape | Titre                     | État      |
| ----- | ------------------------- | --------- |
| 151   | Étoile et cortège         | à faire   |
| 152   | Binaires                  | à faire   |
| 153   | Systèmes multiples        | à faire   |
| 154   | Architecture des planètes | à faire   |
| 155   | Zone habitable            | à faire   |
| 156   | Lunes                     | à faire   |
| 157   | Anneaux                   | à faire   |
| 158   | Astéroïdes                | à faire   |
| 159   | Comètes                   | à faire   |
| 160   | Vue du système            | partielle |

## Phase 17 — Mécanique orbitale

| Étape | Titre                       | État      |
| ----- | --------------------------- | --------- |
| 161   | Orbites de Kepler           | partielle |
| 162   | Excentricité et inclinaison | partielle |
| 163   | Périodes                    | à faire   |
| 164   | Rotation                    | à faire   |
| 165   | Jours et saisons            | à faire   |
| 166   | Éclipses                    | à faire   |
| 167   | Marées                      | à faire   |
| 168   | Résonances                  | à faire   |
| 169   | Stabilité                   | à faire   |
| 170   | Trajectoires affichées      | partielle |

## Phase 18 — Formation des planètes

| Étape | Titre                  | État    |
| ----- | ---------------------- | ------- |
| 171   | Disque protoplanétaire | à faire |
| 172   | Accrétion              | à faire |
| 173   | Migration              | à faire |
| 174   | Différenciation        | à faire |
| 175   | Refroidissement        | à faire |
| 176   | Impacts géants         | à faire |
| 177   | Perte d'atmosphère     | à faire |
| 178   | Formation des lunes    | à faire |
| 179   | Âge des surfaces       | à faire |
| 180   | Histoire planétaire    | à faire |

## Phase 19 — Caractéristiques planétaires

| Étape | Titre                     | État    |
| ----- | ------------------------- | ------- |
| 181   | Masse et rayon            | à faire |
| 182   | Densité et gravité        | à faire |
| 183   | Composition               | à faire |
| 184   | Structure interne         | à faire |
| 185   | Température d'équilibre   | à faire |
| 186   | Champ magnétique          | à faire |
| 187   | Albédo                    | à faire |
| 188   | Classes de mondes         | à faire |
| 189   | Cohérence entre grandeurs | à faire |
| 190   | Fiche planétaire          | à faire |

## Phase 20 — Terrains sphériques

| Étape | Titre                       | État    |
| ----- | --------------------------- | ------- |
| 191   | Sphère en tuiles            | à faire |
| 192   | Arbre quaternaire           | à faire |
| 193   | Relief à plusieurs échelles | à faire |
| 194   | Génération en Workers       | à faire |
| 195   | Raccords sans fissures      | à faire |
| 196   | Normales                    | à faire |
| 197   | Altitude et bassins         | à faire |
| 198   | Matières selon le terrain   | à faire |
| 199   | Cache de tuiles             | à faire |
| 200   | Planète vue d'orbite        | à faire |

## Phase 21 — Géologie et érosion

| Étape | Titre               | État    |
| ----- | ------------------- | ------- |
| 201   | Montagnes           | à faire |
| 202   | Vallées             | à faire |
| 203   | Canyons             | à faire |
| 204   | Plaines             | à faire |
| 205   | Falaises            | à faire |
| 206   | Cratères            | à faire |
| 207   | Érosion par l'eau   | à faire |
| 208   | Érosion par le vent | à faire |
| 209   | Glaciers            | à faire |
| 210   | Strates visibles    | à faire |

## Phase 22 — Tectonique et volcans

| Étape | Titre                | État    |
| ----- | -------------------- | ------- |
| 211   | Plaques              | à faire |
| 212   | Frontières           | à faire |
| 213   | Dorsales et fosses   | à faire |
| 214   | Chaînes de collision | à faire |
| 215   | Volcans              | à faire |
| 216   | Coulées de lave      | à faire |
| 217   | Failles              | à faire |
| 218   | Points chauds        | à faire |
| 219   | Cryovolcanisme       | à faire |
| 220   | Évolution géologique | à faire |

## Phase 23 — Hydrologie

| Étape | Titre                   | État    |
| ----- | ----------------------- | ------- |
| 221   | Niveau des mers         | à faire |
| 222   | Océans et profondeur    | à faire |
| 223   | Vagues                  | à faire |
| 224   | Réflexion et réfraction | à faire |
| 225   | Côtes                   | à faire |
| 226   | Écume                   | à faire |
| 227   | Rivières                | à faire |
| 228   | Lacs                    | à faire |
| 229   | Glaces                  | à faire |
| 230   | Cycle de l'eau          | à faire |

## Phase 24 — Atmosphères

| Étape | Titre                     | État    |
| ----- | ------------------------- | ------- |
| 231   | Composition               | à faire |
| 232   | Pression                  | à faire |
| 233   | Profil de température     | à faire |
| 234   | Densité selon l'altitude  | à faire |
| 235   | Échappement               | à faire |
| 236   | Effet de serre            | à faire |
| 237   | Aérosols                  | à faire |
| 238   | Atmosphères exotiques     | à faire |
| 239   | Cohérence avec la planète | à faire |
| 240   | Fiche atmosphérique       | à faire |

## Phase 25 — Météorologie

| Étape | Titre                    | État    |
| ----- | ------------------------ | ------- |
| 241   | Circulation              | à faire |
| 242   | Vents                    | à faire |
| 243   | Humidité                 | à faire |
| 244   | Précipitations           | à faire |
| 245   | Tempêtes                 | à faire |
| 246   | Orages                   | à faire |
| 247   | Neige                    | à faire |
| 248   | Saisons                  | à faire |
| 249   | Climats régionaux        | à faire |
| 250   | Évolution du temps local | à faire |

## Phase 26 — Ciels et nuages

| Étape | Titre                     | État    |
| ----- | ------------------------- | ------- |
| 251   | Diffusion Rayleigh        | à faire |
| 252   | Diffusion Mie             | à faire |
| 253   | Perspective atmosphérique | à faire |
| 254   | Couchers de soleil        | à faire |
| 255   | Nuages en couches         | à faire |
| 256   | Nuages volumétriques      | à faire |
| 257   | Ombres des nuages         | à faire |
| 258   | Nuit et étoiles           | à faire |
| 259   | Aurores                   | à faire |
| 260   | Halos et arcs             | à faire |

## Phase 27 — Matériaux PBR des surfaces

| Étape | Titre               | État    |
| ----- | ------------------- | ------- |
| 261   | Roches              | à faire |
| 262   | Sable               | à faire |
| 263   | Sols                | à faire |
| 264   | Glace               | à faire |
| 265   | Neige               | à faire |
| 266   | Métaux              | à faire |
| 267   | Eau                 | à faire |
| 268   | Mélange de matières | à faire |
| 269   | Micro-reliefs       | à faire |
| 270   | Anti-répétition     | à faire |

## Phase 28 — Végétation

| Étape | Titre                | État    |
| ----- | -------------------- | ------- |
| 271   | Arbres               | à faire |
| 272   | Feuillages           | à faire |
| 273   | Herbes               | à faire |
| 274   | Plantes basses       | à faire |
| 275   | Placement écologique | à faire |
| 276   | Instancing           | à faire |
| 277   | Niveaux de détail    | à faire |
| 278   | Vent                 | à faire |
| 279   | Ombres végétales     | à faire |
| 280   | Forêts crédibles     | à faire |

## Phase 29 — Biomes et écosystèmes

| Étape | Titre                     | État    |
| ----- | ------------------------- | ------- |
| 281   | Classification climatique | à faire |
| 282   | Déserts                   | à faire |
| 283   | Forêts tempérées          | à faire |
| 284   | Jungles                   | à faire |
| 285   | Toundras                  | à faire |
| 286   | Zones humides             | à faire |
| 287   | Milieux marins            | à faire |
| 288   | Transitions               | à faire |
| 289   | Interactions              | à faire |
| 290   | Biodiversité              | à faire |

## Phase 30 — Faune

| Étape | Titre                | État    |
| ----- | -------------------- | ------- |
| 291   | Plans corporels      | à faire |
| 292   | Adaptation au milieu | à faire |
| 293   | Apparence            | à faire |
| 294   | Locomotion           | à faire |
| 295   | Comportements        | à faire |
| 296   | Groupes              | à faire |
| 297   | Cycle jour et nuit   | à faire |
| 298   | Faune aquatique      | à faire |
| 299   | Faune volante        | à faire |
| 300   | Cohérence écologique | à faire |

## Phase 31 — Détails et LOD

| Étape | Titre                  | État    |
| ----- | ---------------------- | ------- |
| 301   | Priorité par distance  | à faire |
| 302   | Streaming              | à faire |
| 303   | Transitions invisibles | à faire |
| 304   | Détails au sol         | à faire |
| 305   | Rochers et débris      | à faire |
| 306   | Impostors              | à faire |
| 307   | Budgets mémoire        | à faire |
| 308   | Préchargement          | à faire |
| 309   | Profilage GPU          | à faire |
| 310   | Fluidité sur la cible  | à faire |

## Phase 32 — Espace, atmosphère, surface

| Étape | Titre                    | État    |
| ----- | ------------------------ | ------- |
| 311   | Approche orbitale        | à faire |
| 312   | Entrée atmosphérique     | à faire |
| 313   | Effets de rentrée        | à faire |
| 314   | Descente                 | à faire |
| 315   | Atterrissage             | à faire |
| 316   | Décollage                | à faire |
| 317   | Continuité des échelles  | à faire |
| 318   | Continuité de la lumière | à faire |
| 319   | Sans écran de chargement | à faire |
| 320   | Parcours complet         | à faire |

## Phase 33 — Exploration à la première personne

| Étape | Titre                    | État    |
| ----- | ------------------------ | ------- |
| 321   | Caméra à hauteur d'homme | à faire |
| 322   | Marche                   | à faire |
| 323   | Course et saut           | à faire |
| 324   | Nage                     | à faire |
| 325   | Véhicule                 | à faire |
| 326   | Survol                   | à faire |
| 327   | Interaction              | à faire |
| 328   | Sons de déplacement      | à faire |
| 329   | Confort                  | à faire |
| 330   | Commandes configurables  | à faire |

## Phase 34 — Gravité et physique locale

| Étape | Titre                      | État    |
| ----- | -------------------------- | ------- |
| 331   | Gravité vers le centre     | à faire |
| 332   | Orientation sur la sphère  | à faire |
| 333   | Collisions avec le terrain | à faire |
| 334   | Collisions avec les objets | à faire |
| 335   | Frottement et pente        | à faire |
| 336   | Gravité variable           | à faire |
| 337   | Flottabilité               | à faire |
| 338   | Particules                 | à faire |
| 339   | Vent ressenti              | à faire |
| 340   | Stabilité physique         | à faire |

## Phase 35 — Scanner scientifique

| Étape | Titre                                                                   | État    |
| ----- | ----------------------------------------------------------------------- | ------- |
| 341   | Cible et portée                                                         | à faire |
| 342   | Atmosphère                                                              | à faire |
| 343   | Gravité                                                                 | à faire |
| 344   | Eau                                                                     | à faire |
| 345   | Température                                                             | à faire |
| 346   | Géologie et ressources                                                  | à faire |
| 347   | Habitabilité estimée et trajet vers la planète habitable la plus proche | à faire |
| 348   | Incertitude affichée                                                    | à faire |
| 349   | Comparaison                                                             | à faire |
| 350   | Carnet de découvertes                                                   | à faire |

## Phase 36 — Colonies et infrastructures

| Étape | Titre                | État    |
| ----- | -------------------- | ------- |
| 351   | Choix des sites      | à faire |
| 352   | Bases                | à faire |
| 353   | Modules              | à faire |
| 354   | Énergie              | à faire |
| 355   | Routes               | à faire |
| 356   | Ports spatiaux       | à faire |
| 357   | Intérieurs           | à faire |
| 358   | Matériaux construits | à faire |
| 359   | Éclairage nocturne   | à faire |
| 360   | Ruines               | à faire |

## Phase 37 — Villes et civilisations

| Étape | Titre                  | État    |
| ----- | ---------------------- | ------- |
| 361   | Villages               | à faire |
| 362   | Villes                 | à faire |
| 363   | Mégapoles              | à faire |
| 364   | Urbanisme              | à faire |
| 365   | Styles d'architecture  | à faire |
| 366   | Adaptation au climat   | à faire |
| 367   | Populations            | à faire |
| 368   | Histoire               | à faire |
| 369   | Évolution              | à faire |
| 370   | Lumières vues d'orbite | à faire |

## Phase 38 — Temps et événements

| Étape | Titre                                  | État     |
| ----- | -------------------------------------- | -------- |
| 371   | Horloge par univers, pause et vitesses | terminée |
| 372   | Temps indépendant des écrans           | à faire  |
| 373   | Événements planifiés                   | à faire  |
| 374   | Effets sur les objets                  | à faire  |
| 375   | Évolution adaptative                   | à faire  |
| 376   | Rattrapage du temps hors ligne         | à faire  |
| 377   | Historique                             | à faire  |
| 378   | États enregistrés                      | à faire  |
| 379   | Retour en arrière                      | à faire  |
| 380   | Frise chronologique                    | à faire  |

## Phase 39 — Sauvegarde, performances, serveur

| Étape | Titre                            | État     |
| ----- | -------------------------------- | -------- |
| 381   | Sauvegarde locale versionnée     | terminée |
| 382   | Migrations                       | à faire  |
| 383   | Sauvegarde des changements seuls | à faire  |
| 384   | Export et import                 | à faire  |
| 385   | Web Workers                      | à faire  |
| 386   | Gestion mémoire                  | à faire  |
| 387   | Tests de longue durée            | à faire  |
| 388   | Version Windows installable      | à faire  |
| 389   | Interfaces pour un serveur       | à faire  |
| 390   | Simulation serveur éventuelle    | à faire  |

## Phase 40 — Intégration, immersion, finition

| Étape | Titre                     | État    |
| ----- | ------------------------- | ------- |
| 391   | Cohérence d'ensemble      | à faire |
| 392   | Ambiance sonore           | à faire |
| 393   | Musique                   | à faire |
| 394   | Interactions              | à faire |
| 395   | Visite cinématique        | à faire |
| 396   | Optimisation finale       | à faire |
| 397   | Compatibilité             | à faire |
| 398   | Documentation utilisateur | à faire |
| 399   | Recette complète          | à faire |
| 400   | Version 1.0               | à faire |

## Phase 41 — Rendu cinéma

| Étape | Titre                                      | État    |
| ----- | ------------------------------------------ | ------- |
| 401   | Lumière indirecte                          | à faire |
| 402   | Ombres douces et de contact                | à faire |
| 403   | Ombres du relief à grande distance         | à faire |
| 404   | Anticrénelage temporel et mise à l'échelle | à faire |
| 405   | Lumière volumétrique                       | à faire |
| 406   | Adaptation de l'œil à la lumière           | à faire |
| 407   | Calculs sur la carte graphique             | à faire |
| 408   | Comparaison avec des photographies réelles | à faire |
| 409   | Passe de qualité sur chaque milieu         | à faire |
| 410   | Validation sur la machine cible            | à faire |

## Phase 42 — Monde sous-marin

| Étape | Titre                            | État    |
| ----- | -------------------------------- | ------- |
| 411   | Entrée et sortie de l'eau        | à faire |
| 412   | Lumière et couleur en profondeur | à faire |
| 413   | Caustiques                       | à faire |
| 414   | Fonds marins                     | à faire |
| 415   | Flore marine                     | à faire |
| 416   | Faune des profondeurs            | à faire |
| 417   | Courants et particules           | à faire |
| 418   | Sources hydrothermales           | à faire |
| 419   | Déplacement sous l'eau           | à faire |
| 420   | Sons sous-marins                 | à faire |

## Phase 43 — Matières et modèles visuels

| Étape | Titre                        | État    |
| ----- | ---------------------------- | ------- |
| 421   | Sources libres et licences   | à faire |
| 422   | Textures issues de la nature | à faire |
| 423   | Roches en 3D                 | à faire |
| 424   | Éléments végétaux            | à faire |
| 425   | Squelettes des créatures     | à faire |
| 426   | Animation des créatures      | à faire |
| 427   | Éléments d'architecture      | à faire |
| 428   | Variations sans répétition   | à faire |
| 429   | Compression et chargement    | à faire |
| 430   | Contrôle de la qualité       | à faire |

## Phase 44 — Grands parcours

| Étape | Titre                                           | État    |
| ----- | ----------------------------------------------- | ------- |
| 431   | Animation de la naissance de l'univers          | à faire |
| 432   | Accélération de l'expansion                     | à faire |
| 433   | Voir une planète refroidir et se transformer    | à faire |
| 434   | Apparition de la vie                            | à faire |
| 435   | Suivre une civilisation dans le temps           | à faire |
| 436   | Cliquer sur un lieu et atterrir                 | à faire |
| 437   | Trajet vers la planète habitable la plus proche | à faire |
| 438   | Trajet vers un trou noir                        | à faire |
| 439   | Visite guidée d'un univers aléatoire            | à faire |
| 440   | Parcours complet de bout en bout                | à faire |
