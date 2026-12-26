# Architecture

## Organisation actuelle (étape 19)

- src/config : paramètres globaux, utilisables par toutes les couches, sans dépendance
- src/logging : journal sans dépendance ; la sortie console est dans src/app/logging.ts
- src/state : stores Zustand (réglages), utilisés par ui, rendering et app
- src/app : assemblage et démarrage de l'application
- src/ui : interface React (Logo, thème dans ui/theme)
- src/rendering : rendu 3D (intro/ : galaxie de l'écran de démarrage, sans lien avec la simulation)
- src/persistence : sauvegardes (saveStorage sur un stockage IndexedDB ou mémoire, format versionné)
- src/simulation : moteur en TypeScript pur, un dossier par domaine (voir leurs README)
- src/simulation/universe : définition d'un univers
- src/app/universeRepository.ts : univers dans les sauvegardes (clés `universe:`), reliés à l'écran par l'application
- src/ui/Window.tsx et Panel.tsx : fenêtre modale et panneau repliable réutilisables
- src/app/storage.ts : sauvegarde unique, partagée par les univers et les réglages (clé `settings`)
- src/ui/Hud.tsx : informations par-dessus la vue ; la cadence est mesurée dans src/app/useFrameRate.ts
- src/app/route.ts et useRoute.ts : un écran par adresse (`#/creer`, `#/bibliotheque`, `#/univers/<id>`)
- src/ui/Inspector.tsx affiche une fiche (`Inspection`) ; chaque type d'objet la construit dans src/app/inspectors
- src/simulation/time/clock.ts : horloge pure ; src/app/useClock.ts la fait avancer et l'enregistre (clé `clock:<id>`)
- docs/ : cahier des charges

## Qualité

- eslint.config.js : règles (avec typage)
- .prettierrc.json : format
- vitest.config.ts : tests, placés à côté du code (`*.test.ts`)
- `npm run check` : types, lint, format, tests

## Dépendances

React 19.3, React DOM et Zustand 5. three 0.188, @react-three/fiber 9, @react-three/drei 10 (installés, utilisés à partir de l'étape 21).

Développement : Vite 8, TypeScript 6.0, ESLint, Prettier, Vitest, Testing Library, jsdom, fake-indexeddb.

## Moteurs et circulation des données

Dépendances autorisées :

- app → ui, rendering, persistence, simulation
- ui, rendering, persistence → simulation
- simulation → rien d'extérieur

Vérifié par ESLint. tsconfig.simulation.json compile le moteur sans les API du navigateur.
Les dépendances entre domaines de la simulation seront fixées avec leur code.
state dépend seulement de config ; simulation et persistence ne l'importent pas. Seule l'horloge est écrite.

## Scène principale (0201)

`src/rendering/scene/MainScene.tsx` est la scène d'un univers, chargée à la demande par `src/app/UniverseScene.tsx`, qui transmet la qualité graphique et signale l'état (préparation, prête, indisponible). La boucle de rendu est celle de React Three Fiber (`useFrame`), avec un pas de temps borné.

## Banc d'essai graphique (étape 032)

src/rendering/bench : textures (planetMaps, dans un Web Worker), scène commune, deux moteurs derrière la même interface (createBench). Le bruit déterministe vit dans src/simulation/procedural. Le banc sert à comparer les moteurs ; ce n'est pas le moteur planétaire.

## Hasard déterministe (étape 062)

src/simulation/procedural/random.ts est la seule source de hasard de la génération (createRandom). Math.random est refusé par ESLint dans simulation et rendering.

## Adresses cosmiques (étape 063)

src/simulation/procedural/address.ts : galaxie, système, étoile ou planète, lune. randomAt(graine, adresse, aspect) donne le hasard d'un objet, sans générer ses voisins.

## Chaîne de rendu (étape 033)

createRenderer et applyLook (src/rendering/pipeline) sont utilisés par la scène d'univers (via React Three Fiber) et par le banc.

## Exposition

`rendering/pipeline/exposure.ts` calcule l'exposition (fonctions pures, testées) ; `lightMeter.ts` relit une petite image HDR de la scène. Le rendu vers une cible ne reçoit ni courbe ni exposition : la mesure reste linéaire.

## Shaders

`rendering/shaders/` : voir son README.md.

## Contrat des moteurs (étape 006)

src/simulation/engine/contract.ts : `Engine`, `generate` et `generationSignature`. Tout nouveau moteur de génération passe par ce contrat (voir le README du dossier).

## Physique partagée (étape 007)

src/simulation/physics : units.ts (constantes), laws.ts (lois pour des sphères), format.ts (texte affiché). Les moteurs s'en servent au lieu de recopier des constantes.

## Calculs en arrière-plan (étape 008)

src/jobs : `serveJob` côté worker, `runJob` côté page. Sans dépendance, utilisable par rendering et app.

## Réglages (étape 009)

config/settings.ts (réglages de la personne) et config/graphics.ts (préréglages). Un nouveau réglage se déclare là ; store et sauvegarde suivent.
