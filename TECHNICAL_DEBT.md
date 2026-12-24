# NEBULA — Dette technique

| Problème                                                                                     | Effet                              | Étape prévue                        |
| -------------------------------------------------------------------------------------------- | ---------------------------------- | ----------------------------------- |
| globalErrors.ts sans test                                                                    | Régression possible                | 005                                 |
| Fluidité non mesurée sur RTX 4060 (pas de GPU dans l'atelier)                                | Budgets graphiques inconnus        | 032                                 |
| Module 3D d'environ 930 Ko (avertissement à la compilation)                                  | Premier chargement plus long       | 032                                 |
| Avertissement « THREE.Clock deprecated » (@react-three/fiber)                                | Aucun sur le rendu testé           | à la mise à jour de la bibliothèque |
| Temps hors ligne non rattrapé                                                                | Écart avec le cahier des charges   | 376                                 |
| TypeScript bloqué en 6.0 (typescript-eslint)                                                 | Pas de TypeScript 7                | à la mise à jour de l'outil         |
| Objet témoin à facettes et galaxie en points, loin du photoréalisme demandé                  | Rendu provisoire                   | phases 11 et 20                     |
| Banc d'essai : atmosphère écrite en double (GLSL et TSL), rendu séparé de la scène d'univers | À retirer après le choix du moteur | 033                                 |
| Banc d'essai : texture 2048 x 1024, floue de près                                            | Détail insuffisant en approche     | phase 20                            |
