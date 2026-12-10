# Controle de Despesas

App Expo (React Native + TypeScript) para controle de despesas pessoais, com dados locais no aparelho.

## Funcionalidades

- Lançamentos de despesa, receita e transferência, com categorias, tags e busca
- Lançamento rápido por texto livre (ex.: "almoço 35,90 ontem")
- Parcelamento e contas fixas mensais; marcar como pago/recebido; aviso de atrasos
- Contas, carteira, vale-refeição e cartões de crédito (fatura, vencimento, limite disponível)
- Resumo do mês: saldo atual, previsão para o fim do mês, saúde financeira
- Orçamentos por categoria ("quanto ainda posso gastar")
- Relatórios por categoria e evolução dos últimos 6 meses
- Modo privado (ocultar valores), bloqueio por biometria, exportação CSV

## Login e sincronização (opcional)

O app funciona offline. Para usar em mais de um aparelho, suba a API (`controle-de-despesas-api`, SQLite),
copie `.env.example` para `.env` e ajuste `EXPO_PUBLIC_API_URL` (no celular físico use o IP da sua máquina, não `localhost`).
Depois, na aba Contas: "Entrar ou criar conta".

## Como rodar

```bash
npm install
npx expo install --fix   # alinha as versões das libs ao Expo SDK instalado
npx expo start
```

Outros scripts: `npm test`, `npm run lint`, `npm run typecheck`.

## Estrutura

Veja `docs/adr/` (decisões) e `src/features/*` (uma pasta por funcionalidade: `components`, `hooks`, `services`, `store`, `types`). As regras de camada são checadas pelo ESLint.

## Design system

Os tokens (cores, tipografia, espaçamento, raios, sombra) vivem em `src/shared/theme/index.ts` e espelham o design system "Controle de Despesas". Altere nos dois lugares juntos. Componentes base: `Button`, `Chip`, `Field`, `Card`, `Banner`, `ProgressBar`. Valores monetários usam `MoneyText` (algarismos tabulares). A fonte é Archivo: use os tokens de `typography` ou `fonts`, nunca `fontWeight`. Somente tema claro por enquanto.
