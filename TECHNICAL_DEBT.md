# NEBULA — Dette technique

| Problème                                                      | Effet                               | Étape prévue                        |
| ------------------------------------------------------------- | ----------------------------------- | ----------------------------------- |
| Projet jamais vérifié sous Windows                            | Écart possible sur la machine cible | 0012                                |
| Aucun test de bout en bout dans le dépôt                      | Parcours vérifiés à la main         | 0013-0014                           |
| globalErrors.ts sans test                                     | Régression possible                 | 0016                                |
| Fluidité non mesurée sur RTX 4060 (pas de GPU dans l'atelier) | Budgets graphiques inconnus         | 0071-0080                           |
| Module 3D d'environ 930 Ko (avertissement à la compilation)   | Premier chargement plus long        | 0261-0270                           |
| Avertissement « THREE.Clock deprecated » (@react-three/fiber) | Aucun sur le rendu testé            | à la mise à jour de la bibliothèque |
| Temps hors ligne non rattrapé                                 | Écart avec le cahier des charges    | 1651-1660                           |
| TypeScript bloqué en 6.0 (typescript-eslint)                  | Pas de TypeScript 7                 | à la mise à jour de l'outil         |
