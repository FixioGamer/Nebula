# Charte de lumière, couleur et exposition

Valeurs : `src/config/light.ts`. Tout nouveau rendu s'en sert.

## Lumière

- Une source de lumière a une raison physique : une étoile, ou un reflet calculé. Pas de lampe ajoutée pour « faire joli ».
- Le Soleil est blanc vu de l'espace. La couleur chaude d'un coucher vient de l'atmosphère, pas de la source.
- La face à la nuit reste presque noire.

## Calcul et couleur

- La lumière se calcule en valeurs linéaires HDR ; une seule courbe la ramène à l'écran, à la fin.
- Les textures de couleur sont en sRGB ; les données (relief, rugosité) sont linéaires.
- Courbe par défaut : ACES. AgX et « neutre » restent au choix dans le banc pour comparer.

## Exposition

- On vise un gris à 18 % pour la moyenne des zones éclairées, sans brûler les zones claires.
- L'œil s'habitue plus vite à la lumière qu'à l'obscurité.
- L'exposition reste bornée : la nuit reste la nuit.

## Éclat

- Seul ce qui dépasse le seuil déborde : le Soleil, plus tard la lave et les éclairs.

## Écarts connus

- La scène d'univers n'a ni exposition automatique ni éclat.
- Le Soleil ne rougit pas encore au coucher.
- L'atmosphère du banc est exagérée environ trois fois pour rester visible.
