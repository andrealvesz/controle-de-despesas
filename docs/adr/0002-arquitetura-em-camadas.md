# 0002. Arquitetura feature-based em camadas

- Status: aceita
- Data: 2026-12-02

## Contexto

O app cresce por funcionalidades (contas, lançamentos, orçamentos...). Sem regras de dependência, UI passa a falar direto com armazenamento e as features se enredam.

## Decisão

Código em `src/features/<feature>/` com dependência em uma só direção:

```
components (UI)  →  hooks  →  services
                       ↘  store (Zustand)
```

- `components` usam `hooks`, `shared` e `types`; nunca `services`.
- `hooks` (React Query, lógica de tela) usam `services`, `store` e `types`.
- `services` só usam `src/services/*` e `types`; não conhecem React, hooks, store ou components.
- Uma feature só usa outra pelo `index.ts` dela (API pública).
- `shared` não importa de `features`.
- Telas em `app/` só compõem hooks e componentes de features.

As regras são verificadas por ESLint (`no-restricted-imports`, ver `eslint.config.js`). Dependências entre features: `transactions` → `accounts`, `categories`, `settings`; `budgets` → `transactions`, `categories`. Sem ciclos.

## Alternativas consideradas

- Pastas por tipo (`components/`, `hooks/` globais): mistura contextos e dificulta remover uma feature.

## Consequências

Fronteiras claras e checadas automaticamente; custo de um `index.ts` por feature e de nunca atalhar chamando service na UI.
