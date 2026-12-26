# Architecture

## Couches

| Dossier         | Contenu                                    | Peut dépendre de                         |
| --------------- | ------------------------------------------ | ---------------------------------------- |
| src/app         | assemblage, écrans, sauvegarde des univers | toutes les couches                       |
| src/ui          | interface React                            | state, config, logging, simulation       |
| src/rendering   | rendu 3D                                   | state, config, logging, jobs, simulation |
| src/persistence | sauvegarde (IndexedDB ou mémoire)          | config, logging, jobs, simulation        |
| src/state       | stores Zustand                             | config, logging, jobs, simulation        |
| src/simulation  | moteurs en TypeScript pur                  | rien d’extérieur                         |
| src/config      | réglages et préréglages                    | aucune couche                            |
| src/logging     | journal                                    | aucune couche                            |
| src/jobs        | calculs en Web Worker                      | aucune couche                            |

ESLint vérifie ces règles. tsconfig.simulation.json compile les moteurs sans les API du navigateur.

## Moteurs de simulation

Ordre des domaines (src/simulation/domains.json) : procedural, physics, time, engine, universe, cosmos, galaxies, stars, planetary-systems, planets, terrain, atmosphere, environment, events, civilizations, exploration.

Un domaine ne dépend que de ceux qui le précèdent : ESLint le vérifie. Un test refuse un dossier absent de la liste.

- Contrat commun (engine/contract.ts) : `Engine`, `generate`, `generationSignature`. Tout moteur de génération passe par lui.
- Hasard : procedural/random.ts est la seule source (Math.random est refusé) ; `randomAt(graine, adresse, aspect)` donne le hasard d'un objet sans générer ses voisins.
- Physique : unités SI, constantes et lois dans physics/.
- Temps : time/clock.ts est pur ; app/useClock.ts le fait avancer et l'enregistre.

Aucun moteur de génération réel n'est encore branché sur le contrat.

## Données et calculs

- Réglages : déclarés dans config/settings.ts, gardés dans state, enregistrés par app sous la clé `settings`.
- Univers : clés `universe:` (app/universeRepository.ts) ; horloge sous `clock:<id>`.
- Calculs longs : `runJob` dans la page, `serveJob` dans le worker (src/jobs).
- Adresses d'écran : `#/creer`, `#/bibliotheque`, `#/univers/<id>`, `#/banc`.

## Rendu

- rendering/pipeline : moteur WebGPU avec repli WebGL 2, chaîne HDR, exposition, résolution adaptée.
- rendering/camera : orbite, zoom, vol, voyage et sélection, partagés par les scènes.
- rendering/scene : scène d'un univers (React Three Fiber), chargée à la demande.
- rendering/bench : banc d'essai et sa planète. Ce n'est pas le moteur planétaire.
- rendering/shaders : voir son README.md.
- rendering/intro : galaxie de l'accueil, sans lien avec la simulation.

## Qualité

- `npm run check` : types, lint, format, tests (placés à côté du code).
- `npm run test:e2e` : parcours dans Chrome.
- GitHub rejoue les deux à chaque envoi.
