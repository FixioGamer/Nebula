# Décisions techniques

## TypeScript 6.0 au lieu de 7.1

Raison : typescript-eslint exige TypeScript < 6.1.
Alternative : TypeScript 7.1 avec oxlint (fourni par le modèle Vite).
Conséquence : à réévaluer quand l'outillage prendra en charge la 7.x.

## React limité à ~19.3

Raison : @react-three/fiber exige React < 19.4.

## Modèle Vite allégé

Images de démonstration retirées. Le linter est retiré jusqu'à l'étape 04 (outils de qualité).

## npm

Raison : livré avec Node.js, rien de plus à installer sous Windows.

## three limité à ~0.188

Raison : version testée ; three peut casser des interfaces d'une version mineure à l'autre.

## ESLint et Prettier

Raison : ESLint avec typescript-eslint détecte les erreurs liées aux types et aux hooks React ; Prettier gère le format.
Alternative : oxlint (modèle Vite), plus rapide.
Conséquence : TypeScript reste en 6.0.

## Moteur de simulation isolé

Raison : le faire tourner plus tard dans un Web Worker ou sur un serveur, et le tester sans affichage.
Alternative : des paquets séparés (monorepo), jugés trop lourds pour le moment.
Conséquence : Math.random et Date.now y sont interdits.

## IndexedDB sans bibliothèque

Raison : besoin limité à quatre opérations.
Alternative : idb.
Conséquence : une version de sauvegarde inconnue est refusée ; les migrations seront écrites à la version 2.

## Galaxie d'introduction anticipée

Raison : demande pour l'écran de démarrage, avant l'initialisation de la scène 3D (étape 21).
Alternative : une photo ; aucune photo de la Voie lactée vue de l'extérieur n'existe.
Conséquence : décor autonome dans src/rendering/intro, avec son propre tirage à graine. La scène principale reste à construire aux étapes 21 et suivantes.

## Navigation par le « # » de l'adresse

Raison : quatre écrans, aucun serveur ; Précédent et rechargement fonctionnent.
Alternative : React Router, inutile à cette taille.
Conséquence : à réévaluer si les écrans deviennent imbriqués.

## Horloge anticipée à l'étape 19

Raison : des contrôles temporels sans horloge auraient été factices ; validé par le porteur du projet.
Conséquence : l'étape 33 ajoutera les événements sur cette base.

## Pas de rattrapage du temps hors ligne pour l'instant

Raison : à un milliard d'années par seconde, une nuit fermée fausserait tout univers ; la règle reste à choisir.
Alternative : rattraper à une vitesse fixe et bornée (cahier des charges, 2.2).

## Passage à 20 phases et 2 000 étapes

Raison : demande du porteur du projet (cahier des charges V2).
Conséquence : le code existant est conservé et renuméroté (0001-0010, 0101-0109). Les fiches sont détaillées bloc par bloc.

## Moteur 3D commencé avant la fin des fondations

Raison : demande du porteur du projet ; les vérifications en place suffisent. 0015 à 0020 et 0110 sont reportées.

## Deux scènes séparées

Le décor d'introduction n'est pas monté dans un univers : un seul contexte WebGL à la fois.

## Direction artistique photoréaliste

Raison : demande du porteur du projet (docs/EXIGENCES_VISUELLES.md).
Conséquence : rendu physique, couleurs mesurées, pas d'effets ajoutés pour le spectacle. Les objets témoins et la galaxie en points sont provisoires. Le rendu final se juge sur la machine cible.

## Feuille de route à 400 étapes majeures

Raison : cahier des charges V3. Conséquence : le code est conservé ; l'état de chaque étape est évalué sur le code ; l'ancien plan est archivé.

## Banc d'essai avant le choix du moteur (étape 032)

Comparés : WebGLRenderer avec shaders GLSL, et WebGPURenderer avec TSL (WebGPU, repli WebGL 2). Même scène, mêmes textures ; seul le shader d'atmosphère est écrit deux fois.
Constat en atelier : images identiques en WebGL 2 ; WebGPU démarre sans erreur de shader, image non vérifiable sans carte graphique.
Le moteur récent exige un fond de scène opaque pour afficher le halo.
Décision : en attente des mesures sur la RTX 4060.

## Un seul générateur de hasard (étape 062)

Mulberry32 avec graine texte réduite par FNV-1a, dans src/simulation/procedural. Toute modification de la suite produite change les mondes existants : RANDOM_VERSION doit alors augmenter. 062 avancée avant la fin de 032 car indépendante du moteur de rendu.

## Graines hiérarchiques à 128 bits (étape 063)

Les objets de l'univers tirent leur hasard de (graine, adresse, aspect) par cyrb128 puis SFC32. Raison : avec 32 bits, des mondes identiques apparaîtraient parmi quelques dizaines de milliers d'objets. Mulberry32 reste pour les textures et décors existants. Le format d'adresse fait partie de la graine : le modifier change les mondes (RANDOM_VERSION).

## Moteur de rendu : WebGPURenderer et TSL (fin de l'étape 032)

Mesures sur la machine cible (RTX 4060, 1260 x 770, atmosphère très fine) : 180 images par seconde avec les deux moteurs, images équivalentes ; la limite semble être celle de l'écran, les vitesses ne sont donc pas départagées.
Choix : moteur récent. Raison : WebGPU ouvre les calculs sur la carte graphique (terrain, océan), avec repli WebGL 2.
Conséquence : nouveaux shaders en TSL ; scènes GLSL existantes à migrer.
Retour du porteur du projet : réalisme très insuffisant ; il veut atterrir et explorer.

## Plan à 440 étapes, suivi dans l'ordre

Demande du porteur du projet : suivre l'ordre des étapes et compléter les manques. Ajouts : rendu cinéma, monde sous-marin, matières et modèles, grands parcours. La priorité à l'atterrissage proposée auparavant est abandonnée.

## Chaîne HDR et courbe de couleurs (étape 033)

src/rendering/pipeline : moteur WebGPU, tampons 16 bits flottants, une seule courbe en sortie. ACES par défaut après comparaison des captures (AgX paraît voilé, le neutre plus sombre). La version GLSL du banc est retirée.

## Exposition automatique (étape 034)

La lumière est mesurée cinq fois par seconde sur une image HDR de 64 x 36 pixels : moyenne géométrique des zones éclairées (le vide noir est ignoré), plafonnée pour ne pas brûler les zones claires, puis adaptation progressive, plus rapide vers la lumière que vers l'obscurité. Bornes : de -2 à +2,5 crans. Ce n'est pas un modèle de l'œil, seulement une approximation de son adaptation. La validation de 033 est le « Continue » du porteur du projet, sans capture depuis sa machine.

## Matières de la surface (étape 035)

src/rendering/bench/planetMaterials.ts : la réflectance de face vient de l'indice de réfraction (eau 1,333, soit 2 % ; roche 1,5, soit 4 %), portée par une texture de couleur spéculaire sur un matériau physique. La rugosité et le micro-relief sont des réglages à l'œil, pas des mesures. La rugosité de l'eau varie avec un bruit qui imite le vent.

## Organisation des shaders (étape 036)

Tout nouveau shader est en TSL, dans src/rendering/shaders (imposé par ESLint). Le test de bout en bout du banc échoue sur toute erreur de la console : vérifié avec un shader volontairement cassé, en WebGL 2 seulement (l'atelier et GitHub n'ont pas WebGPU). La validation de 035 est le « Continue » du porteur du projet, sans capture depuis sa machine.

## Ombres de la planète (étape 037)

Pas de carte d'ombres : depuis chaque point, le shader avance vers le soleil dans une carte du relief (24 pas) et lit la couverture nuageuse traversée. Hauteurs très exagérées (relief jusqu'à 0,016 rayon, nuages à 0,006) pour être visibles de l'orbite. Ne vaut que pour une planète éclairée par un seul soleil ; les objets proches du sol auront besoin de cartes d'ombres.

## Post-traitement (étape 038)

Un seul effet : l'éclat (BloomNode de three.js), appliqué aux valeurs HDR avant exposition et courbe de couleurs, seuil 1,3 pour que seuls le Soleil et les points très vifs débordent. Le coût se lit avec GPUTimer ; les images par seconde sont plafonnées par l'écran. Le disque du Soleil a sa taille apparente vue de la Terre (rayon 0,0047 rad) mais sa luminance (60) est très inférieure à la réalité, et l'atmosphère ne le rougit pas (transmission en niveaux de gris).

## Cycle de vie des ressources graphiques (étape 039)

Quitter le banc libère tout : la mémoire graphique comptée par le moteur passe de 70 Mo à 1 Ko (objets internes), mesuré en WebGL 2 avant destruction du moteur. Après une perte de la carte, le banc propose un bouton de relance ; la scène d'univers repart seule, trois fois au plus. Les pertes n'ont été provoquées qu'en WebGL 2. La validation de 038 est le « Continue » du porteur du projet, sans capture depuis sa machine.

## Qualité adaptée au matériel (étape 040)

La qualité choisie fixe les réglages de départ (textures, atmosphère, ombres, éclat). En plus, la résolution s'ajuste une fois par seconde entre 50 et 100 % : d'après le temps de la carte graphique (visé 12 ms), sinon d'après les images par seconde. Pas de détection automatique du modèle de carte : la mesure est plus fiable qu'une liste de noms. La scène d'univers ne s'adapte pas encore.

## Caméra orbitale (étape 041)

OrbitControls de three.js pour la souris et le tactile ; clavier écrit à part (flèches, + et −), actif seulement quand aucun contrôle n'a le focus. Distance limitée de 2,5 à 40, pas de déplacement latéral. Zoom continu, vol libre et approche d'une cible relèvent des étapes 042 à 044. La validation de 040 est le « Continue » du porteur du projet, sans capture depuis sa machine.

## Zoom continu (étape 042)

Le zoom agit sur l'altitude, en proportion, avec un glissement ; la vitesse de rotation à la souris et le plan proche suivent l'altitude. Il remplace le zoom d'OrbitControls (molette, pincement réécrit, non essayé sur écran tactile). Approche limitée à 0,15 rayon au-dessus de la planète d'essai : plus près, les textures de 2048 points sont floues. Recul limité pour rester à l'intérieur de la sphère d'étoiles.

Capture du porteur du projet le 2026-12-25 (RTX 4060, WebGPU) : 178 images par seconde, 2,48 ms par image, ombres et éclat actifs. Elle confirme l'exécution WebGPU ; l'aspect de chaque effet séparément n'a pas été comparé.

## Vol libre (étape 043)

Orbite et vol libre sont réunis dans src/rendering/camera/rig.ts, partagé par la scène d'univers et le banc. Touches lues par position (ZQSD sur clavier français), vitesse proportionnelle à l'altitude, pas de traversée de l'objet à l'origine, limite d'éloignement identique au zoom. Pas de roulis ni de collision avec d'autres objets. Au tactile, on peut regarder mais pas avancer. La validation de 042 est le « Continue » du porteur du projet.

## Approche d'une cible (étape 044)

Trajet en angles autour de l'objet (jamais à travers), hauteur interpolée en proportion, 1 à 4 secondes, arrivée immédiate si le système demande moins d'animations. Tout geste l'interrompt. La visée est calculée sur une sphère, sans tenir compte du relief. La planète d'essai continue de tourner pendant et après le trajet. La validation de 043 est le « Continue » du porteur du projet.

## Inertie et confort (étape 045)

L'élan de l'orbite dépend désormais du temps et non du nombre d'images : à 180 images par seconde il s'arrêtait trois fois plus vite qu'à 60. Le vol accélère et freine progressivement. Aucune inertie si le système demande moins d'animations. La sensibilité (40 à 200 %) s'applique à la souris, pas au clavier. Le ressenti n'a pas pu être jugé dans l'atelier, sans carte graphique. La validation de 044 est le « Continue » du porteur du projet.

## Champ de vision naturel (étape 046)

40° d'angle vertical par défaut (la scène d'univers était à 45°, le banc à 35°), proche de la vision et sans bords déformés. Sur une fenêtre plus haute que large, l'angle s'ouvre pour voir aussi large que l'angle choisi, sans dépasser 80°. La validation de 045 est le « Continue » du porteur du projet.

## Sélection d'objets (étape 047)

Chaque scène déclare ses objets sélectionnables (nom, description, sphère englobante). Un clic est un appui sans glissement de plus de 5 points. Un petit objet visible accepte un clic à 14 points près. Entrée passe à l'objet suivant, Échap ou un clic dans le vide annule. La sélection ne déplace pas la caméra ; l'approche et l'orbite restent centrées sur la planète ou le témoin. Les étoiles et les cercles de repère ne sont pas sélectionnables : ce ne sont pas des objets. La validation de 046 est le « Continu » du porteur du projet.

## Contrats entre moteurs (étape 006)

Un moteur calcule une donnée simple à partir de la graine, d'une adresse et des moteurs qu'il déclare. Les dépendances sont des références directes : les types suivent et une boucle est impossible. Les résultats ne sont gardés que le temps d'une demande ; un cache durable attendra une mesure. La signature des versions n'est pas encore enregistrée avec les univers, faute de moteur réel.

## Unités et grandeurs physiques (étape 007)

La simulation compte en unités SI, sans types spéciaux par unité : les noms et les commentaires disent l'unité, et les fonctions refusent les valeurs impossibles. Conversions à l'affichage seulement. Constantes : CODATA 2018 et valeurs nominales de l'UAI. La validation de 006 est le « Continue » du porteur du projet. Limite : sous environ 750 points de haut, la fiche du Soleil fait défiler le banc (étape 017).

## Calculs en Web Workers (étape 008)

Un worker par calcul, arrêté à la fin ou à l'annulation (un calcul synchrone ne s'interrompt pas autrement). Pas de réserve de workers tant qu'un seul calcul long existe : elle viendra avec les terrains, après mesure. La couche src/jobs ne dépend de rien. La validation de 007 est le « Continue » du porteur du projet.

## Configuration et préréglages (étape 009)

config/settings.ts déclare chaque réglage avec sa valeur d'origine et son contrôle. Les nombres d'étoiles rejoignent les préréglages ; un test refuse qu'une qualité supérieure en retire. Les cases du banc d'essai restent temporaires : elles servent à comparer. La validation de 008 est le « Continue » du porteur du projet.

## Architecture des moteurs (étape 010)

Les domaines de la simulation forment une liste ordonnée (domains.json) : un domaine n'importe que ses prédécesseurs, ce qui interdit les boucles. Si une influence va dans l'autre sens (l'atmosphère érode le relief), elle passera par un moteur placé plus loin, pas par un import inverse. @react-three/drei reste installé sans être encore utilisé. La validation de 009 est le « Continue » du porteur du projet.

## Bibliothèque : recherche, vignettes, renommage (étape 018)

La vignette est un motif tiré de la graine, annoncé comme tel : les univers n'ont pas encore de contenu à photographier. Renommer ne change ni la graine ni l'identifiant. La validation de 010 est le « Continue » du porteur du projet.

## Accessibilité et commandes (étape 019)

La liste des commandes est écrite dans ui/CommandsWindow.tsx et doit suivre rendering/camera. Le contrôle automatique (axe) ne couvre qu'une partie des défauts : aucun essai avec un lecteur d'écran réel n'a été fait. La manette relève de l'étape 049. La validation de 018 est le « Continue » du porteur du projet.

## Première visite (étape 020)

Un encadré sur l'accueil plutôt qu'une fenêtre bloquante ou une visite guidée : il n'y a encore que trois choses à faire. Le choix de le fermer est gardé à part des réglages. La validation de 019 est le « Continue » du porteur du projet.

## Références visuelles (étape 023)

Des liens et des critères, aucune image copiée. La validation de 020 est le message du porteur du projet demandant de continuer.

## Charte de lumière (étape 024)

La scène d'univers avait une lumière chaude et un fort éclairage ambiant, sans raison physique : elle suit désormais la charte (Soleil blanc, même intensité que le banc, ambiance presque nulle). Le disque du Soleil du banc devient blanc. La validation de 023 est le « Continue » du porteur du projet.

## Textures (étape 025)

Seules les textures CC0 sont acceptées, pour pouvoir les publier avec le dépôt. Aucune n'est ajoutée : les sites sont injoignables depuis l'atelier et aucune surface ne sait encore les afficher. La validation de 024 est le « Continue » du porteur du projet.

## Interface discrète (étape 026)

L'interface s'efface après 4 secondes sans geste, sauf la fiche, la sélection et le parcours au clavier. Les touches de vol ne la réveillent pas. Une case des Paramètres désactive cet effet. Le banc d'essai garde ses panneaux, qui sont son objet. La validation de 025 est le « Continue » du porteur du projet.

## Comparaison visuelle (étape 027)

Vues fixes avec la planète arrêtée plutôt qu'une note automatique : le jugement reste à l'œil. La photo de référence vient de l'ordinateur et n'est ni envoyée ni copiée dans le dépôt. La validation de 026 est le « Continue » du porteur du projet.

## Budgets de qualité (étape 028)

Faible à Élevée visent 60 images par seconde ; Ultra accepte 30 pour garder plus de finesse. La validation de 027 est le « continue » du porteur du projet.
