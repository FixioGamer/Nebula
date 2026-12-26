# Textures libres et sources (étape 025)

## État réel

Sept matériaux procéduraux de surface sont calculés dans `src/rendering/textures/procedural.ts`. Un échantillon de roche, sable, sol, glace, neige, lave refroidie ou herbe fournit une couleur, une hauteur relative et une rugosité selon la graine et les coordonnées sur la sphère. Les cartes orbitales combinent ces échantillons avec le relief et le climat visuel. Les géantes utilisent leurs propres bandes et tourbillons. Voir les [six vues orbitales](orbite/README.md). Aucun fichier photographique externe ajouté.

## Sources retenues

Droits lus le 2026-12-26.

| Source                               | Licence | Conditions                                                                     |
| ------------------------------------ | ------- | ------------------------------------------------------------------------------ |
| [ambientCG](https://ambientcg.com/)  | CC0 1.0 | [Page de licence](https://docs.ambientcg.com/license). Crédit non obligatoire. |
| [Poly Haven](https://polyhaven.com/) | CC0     | [Page de licence](https://polyhaven.com/license). Ne pas s'en dire l'auteur.   |

Les photographies astronomiques et leurs droits sont dans [REFERENCES_VISUELLES.md](REFERENCES_VISUELLES.md).

## Matières nécessaires

Roche, sable, sol, glace, neige, lave refroidie, herbe. Un seul ensemble bien choisi par matière pour commencer.

## Ajouter un ensemble

1. Sur le site, prendre la version **2K** en JPG (couleur, relief « normal » OpenGL, rugosité).
2. La ranger dans `public/textures/<nom>/`.
3. La déclarer dans `src/rendering/textures/library.ts` (source, adresse de la page, fichiers).

`npm run check` échoue si un fichier de `public/textures` n'est pas déclaré, ou si un fichier déclaré manque. Ce contrôle ne vérifie pas la licence sur le site : elle se lit à l'ajout.

## Ce qui reste

Choisir et ajouter les ensembles, puis les afficher sur les surfaces (phase 27, étapes 261 et suivantes). D'ici là, l'étape reste **partielle**.
