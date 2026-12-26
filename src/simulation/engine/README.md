# Contrat des moteurs

Chaque moteur de génération déclare un nom, une version, les objets qu'il traite et les moteurs dont il a besoin, puis calcule une donnée simple.

- Même graine et même adresse : même résultat, quel que soit l'ordre des demandes.
- Un moteur ne lit que les moteurs qu'il a déclarés.
- Pas d'horloge, pas de navigateur, pas de dessin : le rendu lit les données.

Aucun moteur réel n'est encore branché.
