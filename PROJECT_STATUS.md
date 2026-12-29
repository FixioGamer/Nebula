# NEBULA — État du projet

[Voyage dans le temps et réalisme](docs/VOYAGE_TEMPS.md) — 180 sous-étapes complémentaires. Frise narrative et comparaison A/B/C disponibles.

Référence : docs/CAHIER_DES_CHARGES_V3.md, docs/EXIGENCES_VISUELLES.md, MASTER_ROADMAP.md, TECHNICAL_DEBT.md.
L'ancien cahier (100 étapes) reste dans docs/CAHIER_DES_CHARGES.md.

[Notre Univers](docs/NOTRE_UNIVERS.md) ouvre un atlas du Système solaire avec lecture temporelle réversible. Les étapes 160, 161, 162 et 170 sont amorcées dans cet atlas. Leur intégration à la scène 3D reste à faire.

## Étape actuelle

052 — Coordonnées hiérarchiques, à valider. Chaque galaxie, système et planète a une position dans le repère de son parent, tirée de la graine. La fenêtre Mondes affiche la distance entre la planète visitée et chaque destination. Ces positions sont fixes et fictives.

## Avancement

50 étapes terminées, 12 partielles (dont 025), 378 à faire, sur 440 (détail dans MASTER_ROADMAP.md).

## Fonctionnalités opérationnelles

Projet qui démarre et se compile. Banc d’essai graphique (#/banc) : planète d’essai générée par graine (textures calculées en Web Worker), atmosphère Rayleigh et Mie, matières distinctes (eau, herbe, forêt, sable, roche, neige), ombres des nuages et du relief (désactivables), Soleil visible, éclat lumineux (désactivable) et temps de la carte graphique affiché, relance après réinitialisation de la carte graphique (banc et scène d'univers), résolution automatique dans le banc, choix de la courbe de couleurs, exposition automatique mesurée sur la scène avec correction manuelle. Mode photo du banc : rotation et nuages figés, panneaux et cercle de sélection masqués, cadrage libre, résolution du préréglage sans réduction adaptative, export PNG et restauration des réglages en quittant. Scène d’univers et banc passent par une même chaîne HDR (WebGPU, repli WebGL 2). `npm run check` (types, lint, format, 193 tests), relancé avec la compilation par GitHub à chaque envoi, sous Linux et Windows. `npm run test:e2e` rejoue dans Chrome la création, la réouverture et la suppression d’un univers ; GitHub le lance aussi et garde les traces sept jours en cas d’échec. Journal, écran d'erreur avec rechargement, capture des erreurs globales. Sauvegarde locale des univers et des réglages. Navigation par adresses (Précédent et rechargement conservés). Horloge simulée par univers (pause, dix vitesses de 0,1 seconde à un milliard d'années par seconde, enregistrée). Fiche d'inspection de l'univers. Ouverture d'un univers avec un HUD (nom, graine, date, images par seconde mesurées). Fenêtre des paramètres : qualité graphique enregistrée (décor, scène d'univers, réglages de départ du banc). Création d'un univers (nom, graine) avec contrôle des champs. Bibliothèque d'univers : liste les sauvegardes, cherche par nom ou graine, montre une vignette tirée de la graine, renomme, supprime après confirmation. Barre de chargement basée sur le travail réel (polices, moteur 3D, étoiles, première image). Présentation à la première visite (à revoir sur demande). Écran de démarrage avec galaxie spirale barrée animée (décor 3D, immobile si le système demande moins d'animations, masqué sans WebGL). La qualité choisie s’applique à ce décor. À l'ouverture d'un univers : scène 3D principale (fond étoilé et planète issus de la graine, étoile de référence), caméra orbitale (souris, tactile, clavier, recentrage) à zoom continu, vol libre au clavier, voyage automatique (bouton ou double-clic), inertie, sensibilité et champ de vision réglables. Fenêtre « Commandes » (bouton, ou « ? ») ; sélection annoncée aux lecteurs d’écran ; contrôle automatique d’accessibilité sur les écrans principaux. Sélection d’un objet (clic, ou Entrée et Échap) : cercle et fiche (planète et Soleil dans le banc, planète et étoile dans l’univers).

## Fonctionnalités incomplètes

L’horloge commune pilote les orbites lunaires. Les mondes sont accessibles par adresse, avec une seule scène locale active. La formation cosmologique reste à faire. Le temps n'avance que lorsque l'univers est ouvert ; le rattrapage du temps écoulé logiciel fermé (cahier des charges, 2.2) n'est pas fait, à décider avant la phase 38. L'exposition automatique n'existe que dans le banc : la scène d'univers garde une exposition fixe. Le micro-relief se voit peu depuis l'orbite ; les côtes sont en escalier de près (résolution des textures). La fluidité n'est pas mesurée sur la machine cible. Le module 3D pèse environ 930 Ko (chargé à part).

## Contraintes et problèmes connus

- typescript-eslint exige TypeScript < 6.1 : utiliser TypeScript 6.0.x.
- @react-three/fiber exige React >= 19 < 19.4 : garder React en ~19.3.
- Node.js 22.12 minimum (Vitest) ; jsdom limité à la 27 pour la même raison.
- Performances et rendu final non mesurables dans l'atelier distant (pas de GPU).
- Avertissement console « THREE.Clock deprecated » avec @react-three/fiber 9.8.2 et three 0.188 (sans effet sur le rendu testé).
- globalErrors.ts n'a pas de test automatique.

## Points à décider

Aucun.

## Prochaine étape autorisée

Après validation de 052 : 053 — Origine flottante. Voir docs/A_VERIFIER.md, docs/VISION.md et docs/REPRISE_2026-12-26.md. Ordre des numéros.
