const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

// Regras de camada (ver docs/adr/0002-arquitetura-em-camadas.md).
// Em flat config, a última regra `no-restricted-imports` que casa com o arquivo
// substitui as anteriores; por isso a regra de "API pública da feature" é
// repetida em cada bloco.
const featurePublicApi = {
  group: ['@/features/*/*'],
  message:
    'Importe outra feature só pelo index.ts dela (use caminho relativo dentro da própria feature).',
};

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  { ignores: ['dist/*', '.expo/*', 'node_modules/*'] },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [featurePublicApi] }],
    },
  },
  {
    files: ['src/features/*/services/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react-native', '**/hooks/**', '**/components/**', '**/store/**'],
              message: 'services não dependem de UI, hooks ou store.',
            },
            featurePublicApi,
          ],
        },
      ],
    },
  },
  {
    files: ['src/features/*/components/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['**/services/**', 'axios'], message: 'components usam hooks, não services.' },
            featurePublicApi,
          ],
        },
      ],
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['@/features/*'], message: 'shared não depende de features.' }] },
      ],
    },
  },
  {
    files: ['app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/services/**', 'axios'],
              message: 'telas usam hooks de features, não services.',
            },
            featurePublicApi,
          ],
        },
      ],
    },
  },
  {
    // O layout raiz monta o QueryClientProvider, então importa o client direto.
    files: ['app/_layout.tsx'],
    rules: { 'no-restricted-imports': ['error', { patterns: [featurePublicApi] }] },
  },
]);
