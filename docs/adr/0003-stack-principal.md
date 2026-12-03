# 0003. Stack principal

- Status: aceita
- Data: 2026-12-02

## Contexto

Precisamos de um app mobile multiplataforma com boa produtividade e ecossistema maduro.

## Decisão

Expo (managed) + React Native + TypeScript estrito; navegação com Expo Router; estado de UI/sessão com Zustand; dados e cache com TanStack React Query; HTTP com Axios (instância única em `src/services/api.ts`); ESLint + Prettier; testes com Jest (`jest-expo`) e Testing Library.

## Alternativas consideradas

- Redux Toolkit: mais cerimônia para o estado de UI que temos.
- React Navigation direto: Expo Router já cobre com rotas por arquivo.

## Consequências

Stack padronizada e fácil de manter; dependência do ciclo de versões do Expo SDK (usar `npx expo install --fix` para alinhar versões).
