# NEBULA

Générateur d'univers procéduraux et moteur d'exploration planétaire (en développement).

## Lancer le projet sous Windows

Prérequis : Node.js 22.12 ou plus récent (version LTS) depuis https://nodejs.org

Dans un terminal ouvert dans le dossier du projet :

    npm install
    npm run dev

Puis ouvrir l'adresse affichée (http://localhost:5173). Ctrl+C pour arrêter.

## Vérifier le projet

    npm run check

Vérifie les types, le code, le format et lance les tests.

## Récupérer les mises à jour (GitHub Desktop)

Cliquer sur « Fetch origin » puis « Pull origin », et relancer `npm install` avant `npm run dev`.

## Tests dans le navigateur

`npm run test:e2e` compile le projet puis rejoue les parcours dans Google Chrome, sans toucher à vos univers enregistrés.
Sans Chrome, sous PowerShell : `$env:E2E_BROWSER='msedge'; npm run test:e2e`.
Après une mise à jour, lancez d'abord `npm install`.
