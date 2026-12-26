# NEBULA — État du projet

Référence : docs/CAHIER_DES_CHARGES_V3.md, docs/EXIGENCES_VISUELLES.md, MASTER_ROADMAP.md, TECHNICAL_DEBT.md.
L'ancien cahier (100 étapes) reste dans docs/CAHIER_DES_CHARGES.md.

## Étape actuelle

030 — [Revue artistique du banc](docs/revue-030/README.md) du 2026-12-26. Cinq vues comparées en rendu logiciel. Nuages, rivages et éclairage côté nuit retravaillés. Qualité native et fluidité à vérifier sur la RTX 4060.

## Avancement

43 étapes terminées, 10 partielles (dont 025 et 047), 387 à faire, sur 440 (détail dans MASTER_ROADMAP.md).

## Fonctionnalités opérationnelles

Projet qui démarre et se compile. Banc d’essai graphique (#/banc) : planète d’essai générée par graine (textures calculées en Web Worker), atmosphère Rayleigh et Mie, matières distinctes (eau, herbe, forêt, sable, roche, neige), ombres des nuages et du relief (désactivables), Soleil visible, éclat lumineux (désactivable) et temps de la carte graphique affiché, relance après réinitialisation de la carte graphique (banc et scène d'univers), résolution automatique dans le banc, choix de la courbe de couleurs, exposition automatique mesurée sur la scène avec correction manuelle. Mode photo du banc : rotation et nuages figés, panneaux et cercle de sélection masqués, cadrage libre, résolution du préréglage sans réduction adaptative, export PNG et restauration des réglages en quittant. Scène d’univers et banc passent par une même chaîne HDR (WebGPU, repli WebGL 2). `npm run check` (types, lint, format, 140 tests), relancé avec la compilation par GitHub à chaque envoi, sous Linux et Windows. `npm run test:e2e` rejoue dans Chrome la création, la réouverture et la suppression d’un univers ; GitHub le lance aussi et garde les traces sept jours en cas d’échec. Journal, écran d'erreur avec rechargement, capture des erreurs globales. Sauvegarde locale des univers et des réglages. Navigation par adresses (Précédent et rechargement conservés). Horloge simulée par univers (pause, dix vitesses de 0,1 seconde à un milliard d'années par seconde, enregistrée). Fiche d'inspection de l'univers. Ouverture d'un univers avec un HUD (nom, graine, date, images par seconde mesurées). Fenêtre des paramètres : qualité graphique enregistrée (décor, scène d'univers, réglages de départ du banc). Création d'un univers (nom, graine) avec contrôle des champs. Bibliothèque d'univers : liste les sauvegardes, cherche par nom ou graine, montre une vignette tirée de la graine, renomme, supprime après confirmation. Barre de chargement basée sur le travail réel (polices, moteur 3D, étoiles, première image). Présentation à la première visite (à revoir sur demande). Écran de démarrage avec galaxie spirale barrée animée (décor 3D, immobile si le système demande moins d'animations, masqué sans WebGL). La qualité choisie s’applique à ce décor. À l'ouverture d'un univers : scène 3D principale (fond étoilé, cercles de repère, objet témoin en rotation), caméra orbitale (souris, tactile, clavier, recentrage) à zoom continu, vol libre au clavier, voyage automatique (bouton ou double-clic), inertie, sensibilité et champ de vision réglables. Fenêtre « Commandes » (bouton, ou « ? ») ; sélection annoncée aux lecteurs d’écran ; contrôle automatique d’accessibilité sur les écrans principaux. Sélection d’un objet (clic, ou Entrée et Échap) : cercle et fiche (planète et Soleil dans le banc, objet témoin dans l’univers).

## Fonctionnalités incomplètes

L'horloge simulée n'agit encore sur aucun objet : la graine ne génère rien pour le moment (phase 07). Le temps n'avance que lorsque l'univers est ouvert ; le rattrapage du temps écoulé logiciel fermé (cahier des charges, 2.2) n'est pas fait, à décider avant la phase 38. L'exposition automatique n'existe que dans le banc : la scène d'univers garde une exposition fixe. Le micro-relief se voit peu depuis l'orbite ; les côtes sont en escalier de près (résolution des textures). La fluidité n'est pas mesurée sur la machine cible. Le module 3D pèse environ 930 Ko (chargé à part).

## Environnement constaté (atelier distant)

- Au départ (étape 01) : dossier vide, pas de dépôt Git.
- Ubuntu 24.04, x86_64, 2 cœurs, 7,8 Go de RAM, 61 Go libres.
- Node 22.24.0, npm 10.9.9, pnpm 10.28.0, Git 2.43.0, Python 3.13.
- Registre npm accessible.
- Chrome 159 + Playwright : WebGL2 en rendu logiciel (llvmpipe), pas de GPU, pas de WebGPU.

## Versions npm relevées le 2026-12-23

vite 8.4.5, react 19.3.1, typescript 7.1.2 (6.0.3 retenue, voir ci-dessous),
three 0.188.0, @react-three/fiber 9.8.2, @react-three/drei 10.7.9,
zustand 5.1.1, vitest 5.1.2, eslint 10.17.0, prettier 3.10.3, idb 8.0.4.

## Contraintes et problèmes connus

- typescript-eslint exige TypeScript < 6.1 : utiliser TypeScript 6.0.x.
- @react-three/fiber exige React >= 19 < 19.4 : garder React en ~19.3.
- Node.js 22.12 minimum (Vitest) ; jsdom limité à la 27 pour la même raison.
- Performances et rendu final non mesurables dans l'atelier distant (pas de GPU).
- `check` et `build` réussissent sur la machine Windows de GitHub, sans écart constaté ; pas encore lancés sur le PC cible.
- Avertissement console « THREE.Clock deprecated » avec @react-three/fiber 9.8.2 et three 0.188 (sans effet sur le rendu testé).
- globalErrors.ts n'a pas de test automatique.

## Points à décider

Aucun.

Dépôt : FixioGamer/Nebula (branche main). Machine cible : Windows, RTX 4060, 32 Go de RAM.

## Prochaine étape autorisée

Après validation de 030 : reprendre 031 (scène principale et boucle de rendu), puis les autres étapes laissées de côté, avant 048. Voir docs/A_VERIFIER.md, docs/VISION.md et docs/REPRISE_2026-12-26.md. Ordre des numéros.
