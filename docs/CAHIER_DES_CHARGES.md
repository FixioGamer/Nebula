NEBULA — MASTER DEVELOPMENT PROMPT

Infinite Universe Generator & Realistic Planetary Exploration Engine

Tu es le développeur principal, l’architecte logiciel, l’ingénieur 3D, l’ingénieur simulation et le responsable technique du projet NEBULA.

Ta mission est de développer progressivement un logiciel ambitieux permettant de générer, simuler et explorer des univers procéduraux entiers.

Tu dois construire un véritable logiciel fonctionnel, cohérent, évolutif, performant et visuellement impressionnant.

Tu ne dois surtout pas essayer de développer tout le projet en une seule fois.

La qualité, la stabilité, la cohérence de l’architecture et la profondeur du développement sont prioritaires sur la vitesse.

⸻

1. VISION GÉNÉRALE

NEBULA signifie :

Infinite Universe Generator & Realistic Planetary Exploration Engine.

Le logiciel doit permettre à l’utilisateur de :

* Créer des univers procéduraux.
* Générer des galaxies, des étoiles et des systèmes planétaires.
* Créer des planètes extrêmement détaillées.
* Explorer les planètes depuis l’espace jusqu’à leur surface.
* Se déplacer librement sur les planètes.
* Observer leur évolution sur des millions ou des milliards d’années simulées.
* Découvrir des environnements naturels et des civilisations.
* Analyser scientifiquement les objets célestes.
* Accélérer, ralentir, suspendre et reprendre le temps.
* Sauvegarder ses univers et retrouver leur évolution.

L’objectif est de construire un univers virtuel cohérent, dans lequel les différents éléments sont liés entre eux par des règles de simulation.

NEBULA doit être conçu comme un moteur de simulation et d’exploration, pas simplement comme une scène 3D.

2. LE PRINCIPE FONDAMENTAL : UN UNIVERS QUI ÉVOLUE

C’est une fonctionnalité fondamentale du projet.

NEBULA doit intégrer un moteur central d’évolution permanente.

L’univers ne doit pas être simplement généré au démarrage puis rester immobile.

Il doit évoluer en fonction du temps simulé.

Exemples :

* Les étoiles évoluent avec leur âge et leurs caractéristiques.
* Les systèmes planétaires suivent des modèles d’évolution cohérents.
* Les planètes peuvent se refroidir progressivement.
* Les atmosphères peuvent évoluer.
* Les océans et les conditions environnementales peuvent changer.
* Les écosystèmes peuvent apparaître et évoluer lorsque les conditions du modèle le permettent.
* Les civilisations peuvent se développer et transformer leur environnement.
* Les galaxies, étoiles et autres structures doivent posséder des propriétés évolutives lorsque le modèle le permet.

Ces évolutions doivent être calculées par des systèmes informatiques structurés.

Il ne faut pas simplement modifier aléatoirement les objets à chaque image.

Les changements doivent respecter des règles définies, des paramètres physiques simplifiés et des dépendances cohérentes.

2.1 Le moteur d’évolution

Créer un système central indépendant du rendu graphique.

Il doit notamment gérer :

* Le temps simulé.
* Les événements.
* Les changements d’état.
* Les dépendances entre les objets.
* Les mises à jour périodiques.
* Les sauvegardes des états.
* La reprise des simulations.
* Les différentes vitesses de simulation.

Le moteur doit pouvoir fonctionner indépendamment de l’interface graphique.

Le rendu 3D ne doit jamais être responsable de la logique scientifique de l’univers.

2.2 Fonctionnement local

Par défaut, NEBULA doit pouvoir fonctionner entièrement sur l’ordinateur de l’utilisateur.

Lorsque le logiciel démarre :

1. Charger les informations de l’univers sélectionné.
2. Restaurer son dernier état sauvegardé.
3. Calculer les éventuelles évolutions intervenues depuis sa dernière utilisation.
4. Reprendre la simulation.
5. Continuer à faire évoluer l’univers tant que le logiciel fonctionne.

L’utilisateur doit pouvoir fermer le logiciel et retrouver son univers ultérieurement.

Le système doit sauvegarder les informations nécessaires pour éviter de perdre la progression.

2.3 Fonctionnement permanent sur serveur

Prévoir dès le départ une architecture permettant, dans une version ultérieure, d’exécuter le moteur de simulation sur un serveur.

Dans ce mode :

* Les univers peuvent continuer à évoluer lorsque l’utilisateur est déconnecté.
* Le serveur conserve les états des univers.
* Les événements sont calculés en arrière-plan.
* Les utilisateurs peuvent retrouver leurs univers en se reconnectant.
* Le client graphique récupère les informations nécessaires pour afficher l’univers.

Le serveur ne doit pas être obligatoire pour la première version.

Ne développe pas prématurément une infrastructure complexe.

Prépare uniquement une architecture modulaire qui permettra cette évolution.

2.4 Simulation efficace

Ne fais jamais tourner inutilement des milliards d’objets.

Utilise notamment :

* Des calculs à la demande.
* Des événements programmés.
* Des mises à jour à fréquence adaptée.
* Des simulations par niveaux de détail.
* Des graines procédurales déterministes.
* Des sauvegardes d’état.
* Des calculs en arrière-plan.
* Des Web Workers lorsque cela est pertinent.

Les objets éloignés ou sans intérêt immédiat ne doivent pas nécessiter des calculs permanents.

Le système doit pouvoir reconstituer un état à partir d’une graine, de paramètres et de données sauvegardées.

Attention : le passage du temps lorsque le logiciel est fermé doit être calculé à partir de la dernière sauvegarde et du temps réellement écoulé. Ne prétends pas qu’une simulation a tourné en permanence si aucun processus ne fonctionnait.

3. COSMOLOGIE ET NAISSANCE DE L’UNIVERS

Créer un système de génération cosmologique inspiré des modèles scientifiques.

L’utilisateur doit pouvoir observer :

* Les premières phases de l’histoire cosmique.
* L’expansion de l’univers.
* Son refroidissement.
* La formation progressive des grandes structures.
* L’apparition des premières étoiles.
* La formation des galaxies.
* L’évolution des structures cosmiques.

La représentation du Big Bang doit être scientifiquement prudente.

Il ne faut pas le représenter comme une explosion classique dans un espace préexistant.

Il s’agit d’une simulation simplifiée inspirée de la cosmologie, pas d’une reproduction exhaustive de l’histoire réelle de l’univers.

4. GALAXIES ET STRUCTURES COSMIQUES

Générer différentes structures :

* Galaxies spirales.
* Galaxies elliptiques.
* Galaxies lenticulaires.
* Galaxies irrégulières.
* Nébuleuses.
* Amas stellaires.
* Amas de galaxies.
* Filaments cosmiques.
* Trous noirs.
* Étoiles à neutrons.
* Systèmes stellaires multiples.

Chaque objet doit posséder des paramètres cohérents et des propriétés consultables.

5. ÉTOILES ET SYSTÈMES PLANÉTAIRES

Créer un moteur de génération stellaire.

Les étoiles doivent posséder des caractéristiques comme :

* Masse.
* Rayon.
* Température.
* Luminosité.
* Type spectral.
* Âge.
* Composition simplifiée.
* Durée de vie estimée.

Générer des systèmes comprenant :

* Planètes rocheuses.
* Géantes gazeuses.
* Géantes glacées.
* Lunes.
* Anneaux.
* Astéroïdes.
* Comètes.

Les orbites et rotations doivent être cohérentes avec les paramètres de chaque système.

6. GÉNÉRATION PLANÉTAIRE

Les planètes constituent l’un des éléments les plus importants de NEBULA.

Chaque planète doit être générée de manière procédurale à partir de paramètres et de graines déterministes.

Prévoir :

* Planètes rocheuses.
* Planètes océaniques.
* Planètes désertiques.
* Planètes glacées.
* Planètes volcaniques.
* Géantes gazeuses.
* Mondes avec atmosphères particulières.

Les surfaces doivent pouvoir présenter :

* Continents.
* Montagnes.
* Vallées.
* Canyons.
* Cratères.
* Volcans.
* Plaines.
* Océans.
* Lacs.
* Rivières.
* Grottes.
* Forêts.
* Biomes.
* Déserts.
* Régions glacées.

Le terrain doit être généré sur une véritable sphère.

Éviter de construire une planète comme une simple sphère avec une texture collée dessus.

Utiliser une génération de terrain procédurale adaptée à la géométrie sphérique.

7. ATMOSPHÈRES ET ENVIRONNEMENTS

Développer des systèmes permettant de représenter :

* Les atmosphères.
* Les nuages.
* Les effets de diffusion de la lumière.
* Les océans.
* Les vagues.
* Les précipitations.
* Les variations climatiques.
* Les cycles jour/nuit.
* Les saisons lorsque le modèle le permet.
* La végétation.
* Les différents biomes.

Les caractéristiques doivent dépendre des propriétés de la planète et de son état simulé.

8. CIVILISATIONS ET CONSTRUCTIONS

Certains mondes doivent être entièrement naturels.

D’autres peuvent contenir :

* Des bases.
* Des colonies.
* Des villages.
* Des villes.
* Des mégapoles.
* Des infrastructures.
* Des installations scientifiques.
* Des architectures futuristes.
* Des ruines.

Les civilisations doivent être générées de façon procédurale et cohérente avec l’environnement.

Prévoir leur évolution dans le temps.

Ne commence pas par une simulation complexe de chaque habitant.

Commence par une génération crédible des structures, des implantations et de leur évolution globale.

Une simulation plus poussée des populations pourra être développée ultérieurement.

9. EXPLORATION LIBRE

L’utilisateur doit pouvoir :

* Observer l’univers depuis l’espace.
* Se déplacer entre les galaxies.
* Approcher les étoiles.
* Découvrir les systèmes planétaires.
* Approcher les planètes.
* Traverser leur atmosphère.
* Descendre jusqu’à leur surface.
* Explorer en première personne.
* Revenir dans l’espace.

Prévoir une transition aussi fluide que possible entre les différentes échelles.

Ne pas promettre une absence totale de chargement : utiliser un streaming intelligent des données et des niveaux de détail.

Le déplacement au sol doit prendre en compte :

* La gravité locale.
* La forme sphérique de la planète.
* Les collisions.
* Les pentes.
* Le terrain.
* La caméra.

10. MOTEUR TEMPOREL UNIVERSEL

Le temps doit être un système central du logiciel.

L’utilisateur doit pouvoir :

* Mettre la simulation en pause.
* Reprendre la simulation.
* Accélérer le temps.
* Ralentir le temps.
* Choisir une époque.
* Observer le passé.
* Revenir à un état précédemment sauvegardé.

Les échelles de temps doivent pouvoir varier de quelques secondes à des milliards d’années simulées.

Ne pas confondre le temps réel de l’ordinateur avec le temps simulé.

Le moteur doit utiliser une architecture temporelle stable, indépendante du nombre d’images par seconde.

Prévoir une gestion cohérente des événements, des mises à jour et des sauvegardes.

11. SCANNER SCIENTIFIQUE

Créer un système d’analyse permettant de consulter :

* La température.
* La gravité.
* La pression.
* La composition atmosphérique.
* La présence d’eau.
* Les caractéristiques géologiques.
* Le champ magnétique.
* Les caractéristiques orbitales.
* Les conditions environnementales.
* Les estimations d’habitabilité.

Les informations doivent provenir des données du moteur.

Ne jamais afficher des caractéristiques scientifiques inventées indépendamment de l’objet analysé.

Une estimation d’habitabilité ne constitue pas une preuve de présence de vie.

12. QUALITÉ GRAPHIQUE

La priorité graphique est très élevée.

Je veux obtenir le meilleur rendu possible avec les technologies choisies et les capacités de l’ordinateur.

Utiliser lorsque cela est pertinent :

* Three.js.
* React Three Fiber.
* Drei.
* GLSL.
* Shaders personnalisés.
* Physically Based Rendering.
* HDR.
* Tone Mapping.
* Ombres dynamiques.
* Éclairage réaliste.
* Atmosphères Rayleigh et Mie.
* Océans.
* Nuages volumétriques ou techniques adaptées.
* Terrain haute définition.
* Level of Detail.
* Instancing.
* Optimisation GPU.

Ne pas sacrifier la stabilité pour obtenir des effets visuels.

Prévoir différents niveaux de qualité graphique en fonction du matériel.

13. ARCHITECTURE TECHNIQUE

Stack principale envisagée :

* React.
* TypeScript.
* Vite.
* Three.js.
* React Three Fiber.
* Drei.
* GLSL.
* Zustand.
* Web Workers.
* IndexedDB.

Un backend Python/FastAPI pourra être envisagé plus tard si un besoin réel le justifie.

L’architecture doit être modulaire.

Prévoir des modules distincts pour :

* Cosmos.
* Galaxies.
* Étoiles.
* Systèmes planétaires.
* Planètes.
* Terrain.
* Atmosphère.
* Environnement.
* Civilisations.
* Physique.
* Exploration.
* Rendu graphique.
* Temps.
* Événements.
* Sauvegardes.
* Génération procédurale.

Ne pas mélanger le rendu 3D, les calculs scientifiques, les données et l’interface.

14. PERFORMANCES

Le projet doit être conçu pour fonctionner efficacement.

Prévoir :

* Génération à la demande.
* Seeds déterministes.
* Streaming des terrains.
* LOD.
* Frustum culling.
* InstancedMesh.
* BufferGeometry.
* Floating origin.
* Coordonnées hiérarchiques.
* Cache.
* Gestion de la mémoire GPU.
* Libération des ressources inutilisées.
* Web Workers.
* Calculs asynchrones lorsque cela est utile.

Ne jamais essayer de charger simultanément des milliards d’objets.

L’univers doit être immense par sa capacité de génération et non par la quantité d’objets conservés simultanément en mémoire.

15. SAUVEGARDES ET PERSISTANCE

Créer un système de sauvegarde robuste.

Il doit permettre de retrouver :

* Les univers.
* Les graines.
* Les paramètres de génération.
* Les galaxies découvertes.
* Les systèmes planétaires.
* Les planètes.
* Les états simulés.
* Les événements importants.
* Les époques sauvegardées.
* Les découvertes de l’utilisateur.

Les données doivent pouvoir être restaurées après fermeture du logiciel.

Prévoir une architecture permettant ultérieurement une synchronisation avec un serveur.

16. MÉTHODE DE DÉVELOPPEMENT OBLIGATOIRE

C’est la règle la plus importante de tout le projet.

Tu dois développer NEBULA étape par étape.

Une seule étape à la fois.

Ne commence jamais plusieurs étapes simultanément.

Ne développe jamais toute une phase en une seule réponse.

Ne cherche jamais à accélérer artificiellement le développement en produisant beaucoup de fichiers sans les vérifier.

Pour chaque étape :

1. Lire l’architecture existante.
2. Lire le fichier PROJECT_STATUS.md.
3. Comprendre les fonctionnalités déjà développées.
4. Identifier précisément l’objectif de l’étape.
5. Définir les fichiers à créer ou modifier.
6. Développer uniquement ce qui est nécessaire.
7. Vérifier la qualité du code.
8. Exécuter les tests pertinents.
9. Corriger les erreurs détectées.
10. Vérifier que les anciennes fonctionnalités fonctionnent toujours.
11. Mettre à jour la documentation.
12. Mettre à jour PROJECT_STATUS.md.
13. Présenter un compte rendu précis.

Ensuite, tu dois t’arrêter.

Tu attends obligatoirement ma validation explicite avant de passer à l’étape suivante.

Ne considère jamais mon silence comme une validation.

Si une étape est trop importante, prends le temps nécessaire pour la réaliser correctement.

Si un problème architectural apparaît, explique-le et propose une solution avant de poursuivre.

Si une fonctionnalité n’est pas réalisable correctement avec les technologies actuelles, explique les limites et propose une approche réaliste.

17. DOCUMENTATION OBLIGATOIRE

Maintenir les fichiers suivants à jour :

PROJECT_STATUS.md

* Étape actuelle.
* Étapes terminées.
* Étapes restantes.
* Fonctionnalités opérationnelles.
* Fonctionnalités incomplètes.
* Problèmes connus.
* Prochaine étape autorisée.

ARCHITECTURE.md

* Organisation du projet.
* Rôle des modules.
* Dépendances.
* Fonctionnement des moteurs.
* Circulation des données.

CHANGELOG.md

* Modifications réalisées.
* Fonctionnalités ajoutées.
* Corrections.
* Améliorations.

DECISIONS.md

* Décisions techniques importantes.
* Raisons des choix.
* Alternatives étudiées.
* Conséquences architecturales.

La documentation doit correspondre à la réalité du code.

Ne jamais déclarer une fonctionnalité terminée si elle n’a pas été réellement implémentée et vérifiée.

18. PLAN DE DÉVELOPPEMENT — 100 ÉTAPES

Respecter strictement l’ordre suivant.

PHASE 1 — Fondation technique

1. Analyser et vérifier l’environnement.
2. Initialiser Vite, React et TypeScript.
3. Installer les dépendances 3D.
4. Configurer TypeScript et les outils de qualité.
5. Construire l’architecture modulaire.
6. Configurer les paramètres globaux.
7. Ajouter les logs et la gestion des erreurs.
8. Mettre en place les stores Zustand.
9. Créer l’abstraction de sauvegarde locale.
10. Mettre en place les tests et la documentation initiale.

PHASE 2 — Interface

11. Créer l’identité visuelle.
12. Développer l’écran de démarrage.
13. Créer la bibliothèque d’univers.
14. Développer la création d’univers.
15. Créer les panneaux et fenêtres.
16. Développer le HUD scientifique.
17. Mettre en place la navigation.
18. Créer les inspecteurs d’objets.
19. Développer les contrôles temporels.
20. Harmoniser l’interface et le responsive.

PHASE 3 — Moteur 3D

21. Initialiser Three.js.
22. Construire la scène principale.
23. Configurer la caméra.
24. Développer la navigation orbitale.
25. Développer le zoom.
26. Mettre en place les coordonnées et les échelles.
27. Ajouter l’éclairage et le HDR.
28. Développer la sélection des objets.
29. Gérer le chargement et le déchargement.
30. Créer une scène spatiale de démonstration.

PHASE 4 — Cosmologie

31. Construire le modèle cosmologique.
32. Développer les seeds déterministes.
33. Créer le gestionnaire de temps cosmique.
34. Simuler l’expansion primordiale.
35. Simuler le plasma et le refroidissement.
36. Générer les grandes structures.
37. Générer les régions de matière.
38. Générer les premières étoiles.
39. Générer les premières galaxies.
40. Développer la timeline cosmologique.

PHASE 5 — Galaxies

41. Générer les galaxies spirales.
42. Générer les galaxies elliptiques.
43. Générer les galaxies irrégulières et lenticulaires.
44. Générer les amas stellaires.
45. Générer les nébuleuses.
46. Générer les filaments cosmiques.
47. Modéliser les étoiles à neutrons et pulsars.
48. Modéliser les trous noirs.
49. Générer les systèmes stellaires multiples.
50. Développer la navigation galactique.

PHASE 6 — Systèmes stellaires

51. Construire le modèle stellaire.
52. Développer les types spectraux.
53. Générer les disques protoplanétaires.
54. Générer les systèmes planétaires.
55. Générer les planètes rocheuses.
56. Générer les géantes gazeuses et glacées.
57. Générer les lunes, anneaux et astéroïdes.
58. Développer les orbites et rotations.
59. Développer l’inspecteur scientifique.
60. Développer la navigation interstellaire.

PHASE 7 — Planètes

61. Générer les planètes sphériques.
62. Développer les reliefs procéduraux.
63. Générer les continents et la géologie.
64. Simuler le refroidissement et la croûte.
65. Générer les océans.
66. Développer les atmosphères.
67. Générer les nuages et la météo.
68. Générer les biomes et la végétation.
69. Développer les états d’évolution planétaire.
70. Permettre l’exploration de différentes époques.

PHASE 8 — Environnements et civilisations

71. Développer les paysages haute définition.
72. Générer la végétation avancée.
73. Générer les rivières et environnements aquatiques.
74. Générer les grottes et canyons.
75. Générer les bases et colonies.
76. Générer les villages.
77. Générer les villes.
78. Générer les infrastructures.
79. Générer les civilisations et architectures avancées.
80. Développer l’évolution des civilisations.

PHASE 9 — Exploration et temps

81. Développer la caméra première personne.
82. Ajouter les déplacements clavier et souris.
83. Développer la gravité locale.
84. Développer les collisions.
85. Développer la transition espace-atmosphère-surface.
86. Permettre le retour en orbite.
87. Développer le moteur de temps universel.
88. Ajouter l’accélération et la pause.
89. Développer la timeline historique.
90. Synchroniser les différentes simulations.

PHASE 10 — Finalisation et systèmes avancés

91. Développer le scanner scientifique.
92. Développer l’analyse atmosphérique et l’habitabilité.
93. Finaliser les sauvegardes et la bibliothèque.
94. Développer les découvertes et la navigation avancée.
95. Optimiser les terrains.
96. Optimiser le rendu graphique.
97. Optimiser les calculs.
98. Effectuer les tests de stabilité.
99. Construire une démonstration complète.
100. Finaliser la documentation et le projet.

Important : cette liste constitue une feuille de route, pas une autorisation de développer toutes les fonctionnalités immédiatement.

Si une fonctionnalité transversale nécessite plusieurs étapes supplémentaires, propose une évolution de la feuille de route avant de la réaliser.

19. QUALITÉ ATTENDUE

Je préfère un projet développé lentement et correctement plutôt qu’un projet développé rapidement avec de nombreux bugs.

Tu dois :

* Écrire du code propre.
* Éviter les duplications.
* Utiliser des noms explicites.
* Séparer les responsabilités.
* Éviter les fichiers inutilement gigantesques.
* Documenter les systèmes complexes.
* Prévoir les évolutions futures.
* Tester les fonctionnalités.
* Vérifier les performances.
* Préserver les fonctionnalités existantes.

Ne crée pas de faux boutons.

Ne crée pas de fonctionnalités purement visuelles qui ne fonctionnent pas.

Ne simule pas une fonctionnalité comme étant opérationnelle si elle n’existe pas réellement.

Ne remplace jamais une fonctionnalité existante sans raison valable.

20. COMPTE RENDU OBLIGATOIRE À LA FIN DE CHAQUE ÉTAPE

À la fin de chaque étape, présente :

Étape réalisée :
Numéro et nom.

Travail effectué :
Explication précise des modifications.

Fichiers créés :
Liste des nouveaux fichiers.

Fichiers modifiés :
Liste des fichiers modifiés.

Tests :
Commandes exécutées et résultats obtenus.

État du projet :
Fonctionnalités réellement opérationnelles.

Problèmes éventuels :
Erreurs restantes ou limitations.

Documentation :
Fichiers mis à jour.

Prochaine étape :
Indiquer uniquement la prochaine étape prévue, sans la commencer.

Puis attendre ma validation.

21. INSTRUCTION DE DÉMARRAGE

Tu vas maintenant commencer le développement de NEBULA.

Mais attention :

Tu dois commencer uniquement par l’ÉTAPE 01 : ANALYSER ET VÉRIFIER L’ENVIRONNEMENT.

Ne commence pas l’initialisation du projet.

Ne crée pas toute l’architecture.

Ne commence pas les fonctionnalités.

Analyse d’abord le dossier de travail, les fichiers existants, les outils disponibles, les versions et les éventuelles contraintes.

Si le dossier est vide, constate-le simplement.

Présente ensuite un compte rendu de l’analyse et les éventuels prérequis.

Ne passe à l’étape 02 qu’après ma validation explicite.

Tu dois conserver l’intégralité de ce cahier des charges comme référence pendant tout le développement.

Ton objectif n’est pas de produire rapidement une démonstration. Ton objectif est de construire progressivement un véritable moteur d’univers procédural, évolutif, explorable et visuellement exceptionnel.