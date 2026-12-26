import domains from './src/simulation/domains.json' with { type: 'json' }
import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// Interdit à un module d'importer les couches indiquées.
const forbidLayers = (folder, layers) => ({
  files: [`src/${folder}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [{ regex: `(^|/)(${layers})(/|$)`, message: 'Couche interdite ici.' }],
      },
    ],
  },
})

const simulationPatterns = [
  { regex: '^[^.]', message: 'La simulation n’utilise aucune bibliothèque.' },
  {
    regex: '(^|/)(app|ui|rendering|persistence|state|jobs)(/|$)',
    message: 'La simulation ne dépend d’aucune autre couche.',
  },
]

// Un domaine ne dépend que de ceux qui le précèdent dans domains.json.
const domainRules = domains.map((domain, index) => ({
  files: [`src/simulation/${domain}/**/*.ts`],
  ignores: ['**/*.test.ts'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          ...simulationPatterns,
          {
            regex: `^(\\.\\./)+(${['index', ...domains.slice(index + 1)].join('|')})(\\.ts$|/|$)`,
            message: `« ${domain} » ne peut pas dépendre d’un domaine qui le suit.`,
          },
        ],
      },
    ],
  },
}))

export default defineConfig([
  globalIgnores(['dist', 'test-results', 'playwright-report']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      prettier,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  forbidLayers('ui', 'app|rendering|persistence'),
  forbidLayers('rendering', 'app|ui|persistence'),
  forbidLayers('persistence', 'app|ui|rendering|state'),
  forbidLayers('config', 'app|ui|rendering|persistence|simulation|state'),
  forbidLayers('logging', 'app|ui|rendering|persistence|simulation|state'),
  forbidLayers('jobs', 'app|ui|rendering|persistence|simulation|state'),
  forbidLayers('state', 'app|ui|rendering|persistence'),
  {
    // Les messages passent par le journal.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/app/logging.ts'],
    rules: { 'no-console': 'error' },
  },
  {
    // Le rendu tire son hasard d'une graine, comme la simulation.
    files: ['src/rendering/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Utiliser une graine.' },
      ],
    },
  },
  {
    // Les shaders TSL sont regroupés dans rendering/shaders.
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/rendering/shaders/**', 'src/simulation/**'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            { name: 'three/tsl', message: 'Écrire le shader dans rendering/shaders.' },
          ],
        },
      ],
    },
  },
  {
    // Le moteur reste autonome et déterministe.
    files: ['src/simulation/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: simulationPatterns }],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Utiliser une graine.' },
        { object: 'Date', property: 'now', message: 'Recevoir le temps en paramètre.' },
      ],
    },
  },
  ...domainRules,
])
