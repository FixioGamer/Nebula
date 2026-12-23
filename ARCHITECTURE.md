# Architecture

## Organisation actuelle (étape 02)

- index.html : page hôte
- src/main.tsx : point d'entrée React
- src/App.tsx : écran provisoire
- src/index.css : style minimal
- vite.config.ts, tsconfig*.json : construction et typage
- docs/ : cahier des charges

## Qualité

- eslint.config.js : règles (avec typage)
- .prettierrc.json : format
- `npm run check` : types, lint, format

## Dépendances

React 19.3 et React DOM. three 0.188, @react-three/fiber 9, @react-three/drei 10 (installés, utilisés à partir de l'étape 21). Vite 8, TypeScript 6.0 (développement).

## Moteurs et circulation des données

Aucun pour le moment. Les modules seront définis à l'étape 05.
