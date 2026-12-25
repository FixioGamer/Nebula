# Journal des modifications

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
