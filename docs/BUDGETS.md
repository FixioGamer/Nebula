# Budgets de performance (étape 028)

Définis dans `src/config/graphics.ts`, avec les réglages de chaque niveau.

| Niveau  | Images par seconde | Carte graphique par image |
| ------- | ------------------ | ------------------------- |
| Faible  | 60                 | 14 ms                     |
| Moyenne | 60                 | 14 ms                     |
| Élevée  | 60                 | 14 ms                     |
| Ultra   | 30                 | 28 ms                     |

Le banc affiche « tenu » ou « dépassé » (8 % de tolérance sur la cadence), et la résolution automatique vise ce budget. La scène d'univers n'a pas encore de résolution automatique ni de verdict.

Ces valeurs sont des objectifs : elles ne sont pas encore mesurées sur la machine cible.
