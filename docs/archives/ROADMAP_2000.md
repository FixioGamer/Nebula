# NEBULA — Feuille de route maîtresse

Référence : docs/CAHIER_DES_CHARGES_V2.md. 20 phases, 100 étapes chacune, 2 000 au total.

Les étapes sont planifiées par blocs de 10. La fiche complète d'un bloc (les 10 champs de chaque étape) est rédigée juste avant de le commencer, d'après l'architecture réellement construite.

★ : idée ajoutée, absente du cahier des charges. Statuts : à faire, en cours, bloquée, terminée.

## Qualité visuelle (s'applique à toute étape graphique)

Référence : docs/EXIGENCES_VISUELLES.md (photoréalisme, aucun style cartoon). Une étape graphique n'est « terminée » qu'après examen du rendu dans l'application, correction des défauts de réalisme, et vérification sur la machine cible pour l'aspect et la fluidité.

## Correspondance avec l'ancienne feuille de route

Anciennes étapes 01 à 10 = 0001 à 0010. Anciennes 11 à 19 = 0101 à 0109. L'ancienne 20 (harmonisation et écrans) devient la 0110.

## Étapes déjà réalisées

| ID   | Titre                                    | Statut   |
| ---- | ---------------------------------------- | -------- |
| 0001 | Analyse de l'environnement et du dossier | terminée |
| 0002 | Initialisation Vite, React, TypeScript   | terminée |
| 0003 | Dépendances 3D                           | terminée |
| 0004 | TypeScript strict, ESLint, Prettier      | terminée |
| 0005 | Architecture modulaire                   | terminée |
| 0006 | Paramètres globaux                       | terminée |
| 0007 | Journaux et erreurs                      | terminée |
| 0008 | Stores Zustand                           | terminée |
| 0009 | Sauvegarde locale                        | terminée |
| 0010 | Tests et documentation initiale          | terminée |
| 0101 | Identité visuelle                        | terminée |
| 0102 | Écran de démarrage                       | terminée |
| 0103 | Bibliothèque d'univers                   | terminée |
| 0104 | Création d'univers                       | terminée |
| 0105 | Panneaux et fenêtres                     | terminée |
| 0106 | HUD scientifique                         | terminée |
| 0107 | Navigation                               | terminée |
| 0108 | Inspecteurs d'objets                     | terminée |
| 0109 | Contrôles temporels                      | terminée |

## Fiches du prochain bloc (0011 à 0020)

### 0011 — Intégration continue GitHub

- Objectif : Vérifier chaque envoi automatiquement
- Travail : Flux GitHub Actions : installation, check, build
- Dépendances : 0010
- Résultat attendu : Statut vert ou rouge sur chaque commit
- Validation : Un commit cassé apparaît en échec
- Tests : Exécution du flux
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : terminée

### 0012 — Vérification sous Windows

- Objectif : Confirmer que le projet fonctionne sur la machine cible
- Travail : Ajouter Windows au flux, documenter les écarts
- Dépendances : 0011
- Résultat attendu : check et build réussis sur Windows
- Validation : Flux Windows vert
- Tests : Flux Windows
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : terminée

### 0013 — Tests de bout en bout

- Objectif : Rejouer les parcours dans un vrai navigateur
- Travail : Intégrer Playwright au projet
- Dépendances : 0010
- Résultat attendu : Commande npm run test:e2e
- Validation : Création, réouverture et suppression passent
- Tests : Parcours E2E
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : terminée

### 0014 — E2E dans l'intégration continue

- Objectif : Empêcher les régressions d'interface
- Travail : Lancer les E2E dans le flux
- Dépendances : 0011, 0013
- Résultat attendu : Parcours vérifiés à chaque envoi
- Validation : Flux vert, traces gardées en cas d'échec
- Tests : Exécution du flux
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : terminée

### 0015 — Couverture des tests

- Objectif : Voir ce qui n'est pas testé
- Travail : Rapport de couverture et seuils pour simulation et persistance
- Dépendances : 0010
- Résultat attendu : Rapport lisible
- Validation : Seuils respectés
- Tests : Couverture
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

### 0016 — Tests des erreurs globales

- Objectif : Combler le manque connu sur globalErrors.ts
- Travail : Écrire les tests manquants
- Dépendances : 0010
- Résultat attendu : Module testé
- Validation : Erreurs et promesses rejetées couvertes
- Tests : Tests unitaires
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

### 0017 — Détection des cycles de dépendances

- Objectif : Garder les modules séparés
- Travail : Règle automatique dans check
- Dépendances : 0005
- Résultat attendu : Cycle refusé
- Validation : Un cycle d'essai fait échouer check
- Tests : Essai volontaire
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

### 0018 — Conventions et guide de contribution

- Objectif : Fixer nommage, structure et commits
- Travail : Rédiger CONTRIBUTING.md
- Dépendances : 0005
- Résultat attendu : Guide à jour
- Validation : Conventions conformes au code
- Tests : Relecture
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

### 0019 — Informations de version dans l'application

- Objectif : Savoir quelle version tourne
- Travail : Injecter version et commit, les afficher dans Paramètres
- Dépendances : 0006
- Résultat attendu : Version visible
- Validation : Correspond au commit construit
- Tests : Test unitaire et navigateur
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

### 0020 — Validation du bloc tests

- Objectif : Clore le bloc
- Travail : Clone neuf, suite complète, documents à jour
- Dépendances : 0011-0019
- Résultat attendu : Rapport de bloc
- Validation : Tout est vert depuis un clone neuf
- Tests : Suite complète
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

## Fiches du bloc 0201 à 0210

### 0201 — Scène principale et boucle de rendu

- Objectif : Poser le socle 3D d'un univers
- Travail : Canvas dédié, réglages de qualité, éclairage, fond étoilé, repères, objet témoin
- Dépendances : 0014
- Résultat attendu : Une scène animée à l'ouverture d'un univers
- Validation : Une image est dessinée, un seul canvas après des allers-retours
- Tests : Unitaire (repères), E2E, captures
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : en cours (livrée, à valider)

### 0202 — Cycle de vie du rendu

- Objectif : Résister aux interruptions
- Travail : Onglet caché, perte et retour du contexte WebGL
- Dépendances : 0201
- Résultat attendu : Le rendu reprend sans rechargement
- Validation : Perte de contexte provoquée puis rétablie
- Tests : E2E
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

### 0203 — Couches de la scène

- Objectif : Ordonner fond, objets et repères
- Travail : Groupes et ordre de rendu explicites, repères masquables
- Dépendances : 0201
- Résultat attendu : Structure claire pour les moteurs
- Validation : Masquer les repères ne change rien d'autre
- Tests : Unitaire, captures
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

### 0204 — Boucle de mise à jour

- Objectif : Ordonner les calculs par image
- Travail : Priorités et pas de temps borné
- Dépendances : 0201
- Résultat attendu : Un seul endroit règle les mises à jour
- Validation : Ordre vérifié
- Tests : Unitaire
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

### 0205 — Ressources GPU

- Objectif : Créer et libérer proprement
- Travail : Registre des géométries, matériaux et textures
- Dépendances : 0201
- Résultat attendu : Aucune fuite
- Validation : Compteurs stables après 20 allers-retours
- Tests : E2E
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

### 0206 — Redimensionnement et densité

- Objectif : Rester net sur tout écran
- Travail : Suivre la taille, la rotation et la densité de pixels
- Dépendances : 0201
- Résultat attendu : Image nette et bien cadrée
- Validation : Tailles bureau et mobile
- Tests : Captures
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

### 0207 — Statistiques de rendu

- Objectif : Mesurer avant d'optimiser
- Travail : Appels de dessin, triangles, temps par image
- Dépendances : 0204
- Résultat attendu : Panneau de mesures réelles
- Validation : Valeurs cohérentes avec la scène
- Tests : Unitaire, E2E
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

### 0208 — Horloge et scène

- Objectif : Faire suivre le temps simulé
- Travail : La scène lit l'horloge ; pause arrête le mouvement
- Dépendances : 0204
- Résultat attendu : Pause et vitesses visibles
- Validation : Rien ne bouge en pause
- Tests : E2E
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

### 0209 — Mode de débogage visuel

- Objectif : Voir axes et dimensions
- Travail : Axes, grille et limites activables
- Dépendances : 0203
- Résultat attendu : Aide au développement
- Validation : Désactivé par défaut
- Tests : E2E
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

### 0210 — Validation du bloc scène

- Objectif : Clore le bloc
- Travail : Suite complète, documents à jour
- Dépendances : 0201-0209
- Résultat attendu : Rapport de bloc
- Validation : Tout est vert
- Tests : Suite complète
- Documentation : CHANGELOG.md, PROJECT_STATUS.md
- Statut : à faire

## Ordre suivi

La numérotation reste fixe. Le porteur du projet a choisi de commencer le moteur 3D (0201) après la 0014. Les étapes 0015 à 0020 et 0110 restent à faire.

## Les 20 phases

## Phase 01 — Architecture et fondations (0001 à 0100)

| Étapes    | Bloc                                                    | Statut   |
| --------- | ------------------------------------------------------- | -------- |
| 0001-0010 | Socle du projet (réalisé)                               | terminée |
| 0011-0020 | Tests automatiques et intégration continue              | en cours |
| 0021-0030 | Contrats entre moteurs et bus d'événements              | à faire  |
| 0031-0040 | Unités, grandeurs physiques et précision numérique      | à faire  |
| 0041-0050 | Erreurs, journaux et diagnostic                         | à faire  |
| 0051-0060 | Sauvegardes : migrations et intégrité                   | à faire  |
| 0061-0070 | Web Workers : protocole et file de tâches               | à faire  |
| 0071-0080 | Mesure des performances et budgets                      | à faire  |
| 0081-0090 | ★ Langues (français, anglais) et accessibilité de base  | à faire  |
| 0091-0100 | ★ Version Windows installable et validation de la phase | à faire  |

## Phase 02 — Interface et expérience utilisateur (0101 à 0200)

| Étapes    | Bloc                                                                    | Statut   |
| --------- | ----------------------------------------------------------------------- | -------- |
| 0101-0110 | Identité, écrans, HUD et temps (0101-0109 réalisés, 0110 harmonisation) | en cours |
| 0111-0120 | Responsive avancé et thèmes                                             | à faire  |
| 0121-0130 | Composants d'interface réutilisables                                    | à faire  |
| 0131-0140 | Bibliothèque : recherche, tri, renommage, vignettes                     | à faire  |
| 0141-0150 | Création avancée : préréglages et paramètres                            | à faire  |
| 0151-0160 | Inspecteurs complets et comparaison                                     | à faire  |
| 0161-0170 | Commandes clavier, souris et ★ manette                                  | à faire  |
| 0171-0180 | Paramètres complets (graphismes, son, commandes)                        | à faire  |
| 0181-0190 | ★ Découverte guidée pour le premier lancement                           | à faire  |
| 0191-0200 | Ergonomie, accessibilité et validation                                  | à faire  |

## Phase 03 — Moteur graphique 3D (0201 à 0300)

| Étapes    | Bloc                                               | Statut   |
| --------- | -------------------------------------------------- | -------- |
| 0201-0210 | Scène principale et boucle de rendu                | en cours |
| 0211-0220 | Caméras et contrôles                               | à faire  |
| 0221-0230 | Coordonnées hiérarchiques et grandes distances     | à faire  |
| 0231-0240 | Éclairage, HDR et tone mapping                     | à faire  |
| 0241-0250 | Matériaux PBR et shaders                           | à faire  |
| 0251-0260 | Sélection et repères dans la scène                 | à faire  |
| 0261-0270 | Chargement, libération et mémoire GPU              | à faire  |
| 0271-0280 | Post-traitement (bloom, exposition, anticrénelage) | à faire  |
| 0281-0290 | Qualité automatique selon le matériel              | à faire  |
| 0291-0300 | Scène spatiale de démonstration et validation      | à faire  |

## Phase 04 — Génération procédurale (0301 à 0400)

| Étapes    | Bloc                                            | Statut  |
| --------- | ----------------------------------------------- | ------- |
| 0301-0310 | Seeds hiérarchiques                             | à faire |
| 0311-0320 | Générateurs déterministes et distributions      | à faire |
| 0321-0330 | Bruits (simplex, fractal, Worley) CPU et GPU    | à faire |
| 0331-0340 | Hiérarchie univers, galaxie, système, astre     | à faire |
| 0341-0350 | Paramètres et préréglages de génération         | à faire |
| 0351-0360 | Génération à la demande                         | à faire |
| 0361-0370 | Cache des données générées                      | à faire |
| 0371-0380 | Noms procéduraux                                | à faire |
| 0381-0390 | ★ Adresse cosmique : code pour partager un lieu | à faire |
| 0391-0400 | Tests de reproductibilité et validation         | à faire |

## Phase 05 — Cosmologie et naissance de l'univers (0401 à 0500)

| Étapes    | Bloc                                            | Statut  |
| --------- | ----------------------------------------------- | ------- |
| 0401-0410 | Modèle cosmologique simplifié                   | à faire |
| 0411-0420 | Temps cosmique et époques                       | à faire |
| 0421-0430 | Expansion                                       | à faire |
| 0431-0440 | Refroidissement et composition de la matière    | à faire |
| 0441-0450 | Matière noire et fluctuations initiales         | à faire |
| 0451-0460 | Formation des grandes structures                | à faire |
| 0461-0470 | Premières étoiles                               | à faire |
| 0471-0480 | Premières galaxies                              | à faire |
| 0481-0490 | ★ Film interactif de la naissance à aujourd'hui | à faire |
| 0491-0500 | Cohérence scientifique et validation            | à faire |

## Phase 06 — Galaxies et structures cosmiques (0501 à 0600)

| Étapes    | Bloc                                     | Statut  |
| --------- | ---------------------------------------- | ------- |
| 0501-0510 | Modèle de galaxie                        | à faire |
| 0511-0520 | Galaxies spirales et barrées             | à faire |
| 0521-0530 | Elliptiques et lenticulaires             | à faire |
| 0531-0540 | Irrégulières                             | à faire |
| 0541-0550 | Nébuleuses                               | à faire |
| 0551-0560 | Amas d'étoiles                           | à faire |
| 0561-0570 | Trous noirs et lentille gravitationnelle | à faire |
| 0571-0580 | Amas, filaments et vides                 | à faire |
| 0581-0590 | Collisions et évolution des galaxies     | à faire |
| 0591-0600 | Rendu galactique, LOD et validation      | à faire |

## Phase 07 — Étoiles et astrophysique (0601 à 0700)

| Étapes    | Bloc                                          | Statut  |
| --------- | --------------------------------------------- | ------- |
| 0601-0610 | Masse, rayon, luminosité, température         | à faire |
| 0611-0620 | Types spectraux et couleurs                   | à faire |
| 0621-0630 | Âge et évolution                              | à faire |
| 0631-0640 | Surfaces stellaires en shaders                | à faire |
| 0641-0650 | Couronnes, éruptions et taches                | à faire |
| 0651-0660 | Étoiles multiples                             | à faire |
| 0661-0670 | Naines blanches, étoiles à neutrons, pulsars  | à faire |
| 0671-0680 | Supernovas                                    | à faire |
| 0681-0690 | ★ Diagramme de Hertzsprung-Russell interactif | à faire |
| 0691-0700 | Validation astrophysique                      | à faire |

## Phase 08 — Systèmes stellaires (0701 à 0800)

| Étapes    | Bloc                                    | Statut  |
| --------- | --------------------------------------- | ------- |
| 0701-0710 | Disques protoplanétaires                | à faire |
| 0711-0720 | Formation planétaire                    | à faire |
| 0721-0730 | Orbites de Kepler                       | à faire |
| 0731-0740 | Rotations et inclinaisons               | à faire |
| 0741-0750 | Familles de planètes et zone habitable  | à faire |
| 0751-0760 | Lunes                                   | à faire |
| 0761-0770 | Anneaux                                 | à faire |
| 0771-0780 | Astéroïdes                              | à faire |
| 0781-0790 | Comètes                                 | à faire |
| 0791-0800 | Vue système, trajectoires et validation | à faire |

## Phase 09 — Planètes et géologie (0801 à 0900)

| Étapes    | Bloc                                     | Statut  |
| --------- | ---------------------------------------- | ------- |
| 0801-0810 | Sphère planétaire et découpage en tuiles | à faire |
| 0811-0820 | Relief fractal                           | à faire |
| 0821-0830 | Continents et plaques simplifiées        | à faire |
| 0831-0840 | Montagnes et vallées                     | à faire |
| 0841-0850 | Canyons et érosion                       | à faire |
| 0851-0860 | Cratères                                 | à faire |
| 0861-0870 | Volcans et lave                          | à faire |
| 0871-0880 | Composition et couches géologiques       | à faire |
| 0881-0890 | Évolution géologique                     | à faire |
| 0891-0900 | Calcul en Workers et validation          | à faire |

## Phase 10 — Océans, atmosphères et climats (0901 à 1000)

| Étapes    | Bloc                             | Statut  |
| --------- | -------------------------------- | ------- |
| 0901-0910 | Composition et pression          | à faire |
| 0911-0920 | Diffusion de Rayleigh et Mie     | à faire |
| 0921-0930 | Océans : surface et profondeur   | à faire |
| 0931-0940 | Lacs et rivières                 | à faire |
| 0941-0950 | Nuages                           | à faire |
| 0951-0960 | Vents et circulation             | à faire |
| 0961-0970 | Températures et saisons          | à faire |
| 0971-0980 | Précipitations et météo          | à faire |
| 0981-0990 | ★ Aurores, orages et éclairs     | à faire |
| 0991-1000 | Cycles climatiques et validation | à faire |

## Phase 11 — Biomes et écosystèmes (1001 à 1100)

| Étapes    | Bloc                                    | Statut  |
| --------- | --------------------------------------- | ------- |
| 1001-1010 | Classification des biomes               | à faire |
| 1011-1020 | Déserts                                 | à faire |
| 1021-1030 | Forêts et jungles                       | à faire |
| 1031-1040 | Toundras et régions glacées             | à faire |
| 1041-1050 | Végétation procédurale                  | à faire |
| 1051-1060 | Placement et instancing                 | à faire |
| 1061-1070 | Biodiversité procédurale                | à faire |
| 1071-1080 | ★ Faune simple et créatures             | à faire |
| 1081-1090 | Interactions écologiques                | à faire |
| 1091-1100 | Évolution des écosystèmes et validation | à faire |

## Phase 12 — Rendu planétaire haute fidélité (1101 à 1200)

| Étapes    | Bloc                                | Statut  |
| --------- | ----------------------------------- | ------- |
| 1101-1110 | Matériaux de terrain PBR            | à faire |
| 1111-1120 | Textures procédurales               | à faire |
| 1121-1130 | Détail proche du sol                | à faire |
| 1131-1140 | Rendu de la végétation              | à faire |
| 1141-1150 | Rendu de l'eau                      | à faire |
| 1151-1160 | Nuages volumétriques                | à faire |
| 1161-1170 | Ombres à grande échelle             | à faire |
| 1171-1180 | Ciel et perspective atmosphérique   | à faire |
| 1181-1190 | ★ Mode photo                        | à faire |
| 1191-1200 | Performances et validation visuelle | à faire |

## Phase 13 — Civilisations et constructions (1201 à 1300)

| Étapes    | Bloc                                      | Statut  |
| --------- | ----------------------------------------- | ------- |
| 1201-1210 | Conditions d'apparition                   | à faire |
| 1211-1220 | Niveaux technologiques et cultures        | à faire |
| 1221-1230 | Emplacements et implantations             | à faire |
| 1231-1240 | Bâtiments modulaires                      | à faire |
| 1241-1250 | Villages                                  | à faire |
| 1251-1260 | Villes et mégapoles                       | à faire |
| 1261-1270 | Routes et infrastructures                 | à faire |
| 1271-1280 | Bases et colonies spatiales               | à faire |
| 1281-1290 | Ruines et ★ récits archéologiques         | à faire |
| 1291-1300 | Lumières de nuit, évolution et validation | à faire |

## Phase 14 — Exploration spatiale (1301 à 1400)

| Étapes    | Bloc                                  | Statut  |
| --------- | ------------------------------------- | ------- |
| 1301-1310 | ★ Zoom continu du cosmos jusqu'au sol | à faire |
| 1311-1320 | Déplacement libre                     | à faire |
| 1321-1330 | Vol assisté vers une cible            | à faire |
| 1331-1340 | Sélection et ciblage                  | à faire |
| 1341-1350 | Carte galactique                      | à faire |
| 1351-1360 | Carte du système                      | à faire |
| 1361-1370 | Favoris et lieux nommés               | à faire |
| 1371-1380 | Recherche d'astres par critères       | à faire |
| 1381-1390 | ★ Visite automatique cinématique      | à faire |
| 1391-1400 | Transitions et validation             | à faire |

## Phase 15 — Exploration planétaire (1401 à 1500)

| Étapes    | Bloc                                          | Statut  |
| --------- | --------------------------------------------- | ------- |
| 1401-1410 | Approche et orbite                            | à faire |
| 1411-1420 | Entrée atmosphérique                          | à faire |
| 1421-1430 | Atterrissage                                  | à faire |
| 1431-1440 | Caméra première personne                      | à faire |
| 1441-1450 | Déplacement et saut                           | à faire |
| 1451-1460 | Gravité locale                                | à faire |
| 1461-1470 | Collisions avec le terrain sphérique          | à faire |
| 1471-1480 | ★ Véhicule de surface et vol à basse altitude | à faire |
| 1481-1490 | Intérieurs et objets à examiner               | à faire |
| 1491-1500 | Confort, commandes et validation              | à faire |

## Phase 16 — Physique et systèmes environnementaux (1501 à 1600)

| Étapes    | Bloc                               | Statut  |
| --------- | ---------------------------------- | ------- |
| 1501-1510 | Intégrateurs et pas de temps       | à faire |
| 1511-1520 | Gravité et mécanique orbitale      | à faire |
| 1521-1530 | Marées et résonances               | à faire |
| 1531-1540 | Collisions et impacts              | à faire |
| 1541-1550 | Effets des impacts sur le terrain  | à faire |
| 1551-1560 | Fluides simplifiés                 | à faire |
| 1561-1570 | Couplage climat, océans, biomes    | à faire |
| 1571-1580 | Particules (neige, sable, cendres) | à faire |
| 1581-1590 | Catastrophes naturelles            | à faire |
| 1591-1600 | Cohérence et validation            | à faire |

## Phase 17 — Temps et évolution universelle (1601 à 1700)

| Étapes    | Bloc                                         | Statut  |
| --------- | -------------------------------------------- | ------- |
| 1601-1610 | Moteur de temps universel                    | à faire |
| 1611-1620 | Événements planifiés                         | à faire |
| 1621-1630 | Évolution stellaire dans le temps            | à faire |
| 1631-1640 | Évolution planétaire et environnementale     | à faire |
| 1641-1650 | Évolution des civilisations                  | à faire |
| 1651-1660 | Rattrapage du temps hors ligne               | à faire |
| 1661-1670 | Historique et états enregistrés              | à faire |
| 1671-1680 | Retour à une époque précédente               | à faire |
| 1681-1690 | ★ Frise chronologique illustrée              | à faire |
| 1691-1700 | Stabilité aux grandes vitesses et validation | à faire |

## Phase 18 — Simulations et persistance (1701 à 1800)

| Étapes    | Bloc                                           | Statut  |
| --------- | ---------------------------------------------- | ------- |
| 1701-1710 | Moteur d'événements et dépendances             | à faire |
| 1711-1720 | Calculs adaptatifs                             | à faire |
| 1721-1730 | Sauvegarde des modifications seulement         | à faire |
| 1731-1740 | Sauvegarde automatique et restauration         | à faire |
| 1741-1750 | Export et import d'univers                     | à faire |
| 1751-1760 | Gestion des versions et réparation             | à faire |
| 1761-1770 | Journal d'histoire de l'univers                | à faire |
| 1771-1780 | ★ Alertes de découvertes et d'événements rares | à faire |
| 1781-1790 | Préparation d'un serveur (interfaces)          | à faire |
| 1791-1800 | Synchronisation optionnelle et validation      | à faire |

## Phase 19 — Optimisation et fiabilité (1801 à 1900)

| Étapes    | Bloc                               | Statut  |
| --------- | ---------------------------------- | ------- |
| 1801-1810 | Profilage CPU et GPU               | à faire |
| 1811-1820 | LOD généralisé                     | à faire |
| 1821-1830 | Streaming                          | à faire |
| 1831-1840 | Workers et parallélisme            | à faire |
| 1841-1850 | Budgets mémoire et cache           | à faire |
| 1851-1860 | Étude WebGPU                       | à faire |
| 1861-1870 | Compatibilité matérielle           | à faire |
| 1871-1880 | Tests de charge et de longue durée | à faire |
| 1881-1890 | Récupération après erreur          | à faire |
| 1891-1900 | Audit final des performances       | à faire |

## Phase 20 — Finalisation et fonctionnalités avancées (1901 à 2000)

| Étapes    | Bloc                                      | Statut  |
| --------- | ----------------------------------------- | ------- |
| 1901-1910 | Scanner scientifique                      | à faire |
| 1911-1920 | Analyse atmosphérique                     | à faire |
| 1921-1930 | Estimation de l'habitabilité              | à faire |
| 1931-1940 | ★ Carnet d'explorateur et encyclopédie    | à faire |
| 1941-1950 | ★ Ambiance sonore et musique procédurales | à faire |
| 1951-1960 | ★ Comparateur avec le système solaire     | à faire |
| 1961-1970 | Démonstration complète                    | à faire |
| 1971-1980 | Documentation utilisateur                 | à faire |
| 1981-1990 | Recette finale                            | à faire |
| 1991-2000 | Version 1.0                               | à faire |
