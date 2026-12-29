# Journal des modifications

## 2026-12-29 — Coordonnées hiérarchiques (étape 052)

- Positions des galaxies, systèmes et planètes tirées de la graine, chacune dans le repère de son parent. La fenêtre Mondes affiche la distance vers chaque destination.

## 2026-12-29 — Du sable aux crêtes

- Sur Aster, double-clic pour examiner le sable à un endroit précis, avec sillons et creux. Retour au cadrage précédent et export PNG 8K dans la loupe et sur le Mont-Blanc.
- Aster propose une loupe sur un échantillon de grains en 3D avec échelle et ombres. Le Mont-Blanc gagne une vue au téléobjectif et des strates simulées. [Parcours et limites](docs/VOYAGE_TEMPS.md).

## 2026-12-27 — Massif du Mont-Blanc

- [Trois vues alpines](docs/VOYAGE_TEMPS.md) avec données de terrain, texture de roche et réglage de 0 à 10. Sur Aster, réduction de la brume et ajout de la texture aux parois.

## 2026-12-27 — Aster, seconde passe

- Relief plus dense, pierres intermédiaires de quatre formes, fissures et grains de sable en Ultra. Diagnostic de démarrage, aperçu fixe et reprise sans anticrénelage.

## 2026-12-27 — Aster

- [Essai au sol](docs/VOYAGE_TEMPS.md) avec deux hauteurs de caméra et trois niveaux de détail sur un même site rocheux fictif.

## 2026-12-27 — Voyage dans le temps

- Frise narrative à vingt chapitres, lecture réversible et comparaison graphique à exposition fixe. [Plan détaillé](docs/VOYAGE_TEMPS.md).

## 2026-12-27 — Notre Univers

- Atlas des huit planètes, calcul orbital approché du JPL, zoom et lecture dans les deux sens de l’an 1 à 2999. Voir [les limites et la suite](docs/NOTRE_UNIVERS.md).

## 0.0.0 — 2026-12-23

- Étape 01 : analyse de l'environnement.
- Étape 02 : initialisation Vite, React et TypeScript (mode strict).
- Étape 03 : installation de three, @react-three/fiber, @react-three/drei et @types/three.
- Étape 04 : options TypeScript renforcées, ESLint avec règles typées, Prettier, script `npm run check`.
- Étape 05 : architecture modulaire, écran provisoire déplacé dans src/app, règles de dépendances.
- Étape 06 : paramètres globaux (nom, version, niveaux de qualité graphique).
- Étape 07 : journal avec niveaux et historique, écran d'erreur, capture des erreurs globales.
- Étape 08 : store Zustand des réglages.
- Étape 09 : sauvegarde locale versionnée (IndexedDB et mémoire).
- Étape 10 : Vitest et 17 tests, documentation initiale. Fin de la phase 1.
- Étape 11 : identité visuelle (couleurs, polices, logo, icône), test de contraste.
- Étape 12 : écran de démarrage avec galaxie 3D animée.
- Étape 12 (retours) : rotation plus visible, approche et oscillation de la caméra, barre de chargement réelle.
- Étape 13 : bibliothèque d'univers (liste et suppression des sauvegardes).
- Étape 14 : création d'univers (nom et graine), enregistrée dans le navigateur.
- Étape 15 : fenêtre et panneaux réutilisables, réglage de la qualité graphique enregistré.
- Étape 16 : ouverture d'un univers et HUD avec mesure de la fluidité.
- Étape 17 : navigation par adresses, titres d'onglet et focus par écran.
- Étape 18 : inspecteur d'objets et fiche de l'univers.
- Étape 19 : horloge simulée avec pause, vitesses et sauvegarde.
- Étape 0001 : nouveau cahier des charges, MASTER_ROADMAP.md (20 phases, 2 000 étapes par blocs de 10), TECHNICAL_DEBT.md. Aucun code modifié.
- Étape 0011 : GitHub vérifie types, style, tests et compilation à chaque envoi.
- Étape 0012 : la vérification GitHub tourne aussi sous Windows, sans écart constaté.
- Étape 0013 : tests de bout en bout avec Playwright (`npm run test:e2e`), création, réouverture et suppression d'un univers.
- Étape 0014 : GitHub lance les tests de bout en bout sous Linux et Windows, traces conservées en cas d'échec.
- Étape 0201 : scène 3D principale à l'ouverture d'un univers (src/rendering/scene).
- Exigences visuelles photoréalistes ajoutées (documents seulement).
- Reprise V3 : diagnostic et feuille de route à 400 étapes. Aucun code modifié.
- Étape 032 : banc d'essai graphique (planète éclairée, atmosphère, deux moteurs).
- Étape 062 : générateur déterministe commun (bornes, entiers, loi normale, choix pondérés) ; données générées inchangées.
- Étape 063 : adresses cosmiques et graines hiérarchiques.
- Étape 032 terminée : moteur récent (WebGPU) retenu après mesures sur la machine cible.
- Feuille de route complétée : 440 étapes (phases 41 à 44).
- Étape 033 : chaîne de rendu HDR commune, choix de la courbe de couleurs, scène d'univers passée au moteur récent.
- Étape 034 : exposition automatique du banc d'essai, avec correction manuelle.
- Étape 035 : matières de la planète d'essai (réflectance, rugosité, micro-relief).
- Étape 036 : shaders regroupés dans src/rendering/shaders, règle ESLint, test des erreurs de compilation.
- Étape 037 : ombres des nuages et du relief sur la planète d'essai, avec interrupteur.
- Étape 038 : Soleil visible, éclat lumineux sur les valeurs HDR, mesure du temps de la carte graphique.
- Étape 039 : reprise après perte de la carte graphique, libération de la mémoire vérifiée.
- Étape 040 : la qualité choisie règle le banc, résolution adaptée à la charge de la carte graphique.
- Étape 041 : caméra orbitale dans la scène d'univers, clavier et recentrage.
- Étape 042 : zoom continu (molette, pincement, clavier) dans la scène d'univers et le banc.
- Étape 043 : vol libre dans la scène d'univers et le banc ; commandes de caméra réunies.
- Étape 044 : voyage automatique vers l'objet ou le point double-cliqué.
- Étape 045 : inertie en orbite et en vol, sensibilité de la souris réglable et enregistrée.
- Étape 046 : champ de vision réglable (28 à 70°, 40° par défaut), élargi sur les fenêtres en hauteur, enregistré.
- Étape 047 : sélection d'objets au clic ou au clavier, cercle de repérage et fiche.
- Étape 006 : contrat commun des moteurs de génération (déterminisme, dépendances déclarées, versions).
- Étape 007 : unités SI, valeurs de référence, lois partagées et affichage ; valeurs réelles dans la fiche du Soleil.
- Étape 008 : système commun de calculs en Web Worker (avancement, erreurs, annulation), utilisé pour les textures de la planète d'essai.
- Étape 009 : réglages déclarés en un seul endroit, préréglages complets, détail de chaque qualité et retour aux réglages d'origine.
- Étape 010 : ordre des dépendances entre domaines de la simulation, vérifié ; documentation d'architecture réécrite.
- Étape 018 : recherche (nom ou graine), vignettes tirées de la graine et renommage dans la bibliothèque.
- Étape 019 : fenêtre des commandes, sélection annoncée, vue 3D déclarée comme zone de la page, contrôle automatique d'accessibilité.
- Étape 020 : présentation d'accueil à la première visite, à fermer et à revoir.
- Étape 023 : références visuelles, droits des sources et critères de comparaison ; liste des essais sur la machine cible.
- Étape 024 : charte de lumière ; valeurs réunies dans config/light.ts ; lumière blanche et nuit sombre dans la scène d'univers.
- Étape 025 : sources de textures CC0, bibliothèque déclarée et contrôlée par un test ; aucune texture encore ajoutée.
- Étape 026 : dans un univers, l’interface s’estompe au repos (réglable) ; boutons plus discrets, aide d’orbite renvoyée à la fenêtre « Commandes ».
- Étape 027 : dans le banc, « Comparer » : cinq vues fixes, capture PNG, photo de référence affichée à côté.
- Étape 028 : budget de performance par niveau, verdict dans le banc, résolution automatique réglée sur ce budget (docs/BUDGETS.md).

- Étape 029 : mode photo du banc (pause de la rotation et des nuages, panneaux et marqueur masqués, pleine résolution du préréglage, capture PNG, retour au cadrage et aux réglages précédents). Reprise du projet sur la base de `main` et état des 440 étapes documenté.
- Étape 030 — [Revue artistique en cinq vues](docs/revue-030/README.md). Tourbillons nuageux propres à chaque graine, transition des rivages, atténuation des reflets nocturnes et nouveaux cadrages du bord et des côtes.
- Étape 031 — [Aperçu orbital](docs/orbite/README.md) déterministe dans chaque univers. Les textures sont calculées hors du fil principal et le compteur suit la boucle de rendu.
- Étape 047 — Fiches de la planète et de son étoile. Les statistiques de surface tiennent compte de la latitude. Les géantes montrent une enveloppe atmosphérique sans terrain.
- Étape 025, partielle — Sept matériaux procéduraux alimentent les cartes de couleur, de normales et de rugosité. Le banc conserve son profil fixe.

## 2026-12-27

- [Étape 048, première partie](docs/orbite/048.md) — Voyage vers le crépuscule et passage en vol libre. Orientation du ciel, diamètre apparent et flux de référence. Carte Ultra progressive dans l’univers, résolution active dans le HUD et éclat lumineux pour les préréglages concernés.
- [Étape 048.4](docs/orbite/048.md#survol-rapproché) — Approches successives, rotation de présentation ralentie en survol et détails locaux progressifs des matières et des nuages. Comparaison avant et après sur un désert.
- [Étape 048.5](docs/orbite/048.md#observer-une-lune) — Première lune fictive liée à la date de l’univers. Orbite circulaire à deux corps, parallaxe en vol libre, phases et commande « Voir la lune ». La fiche indique la période et les dimensions.
- [Étape 048.6a](docs/orbite/048.md#survol-à-altitude-constante) — Survol avec transport du repère tangent, altimètre et limites de descente par famille. Grain des surfaces, nuages visibles depuis le dessous et filaments des géantes.
- Étapes 049 à 052 — Manette standard, distances à la lune, conversions astronomiques et [navigation par adresse](docs/orbite/README.md). La hiérarchie spatiale de la 052 reste partielle.
- Étape 052 — Repères locaux reliés par translations en mètres. La fiche lunaire indique le diamètre apparent, la hauteur et le masquage par la planète.
