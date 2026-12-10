# Controle de Despesas

App Expo (React Native + TypeScript) para controle de despesas pessoais, com dados locais no aparelho.

## Funcionalidades

- Lançamentos de despesa, receita e transferência, com categorias, tags e busca
- Lançamento rápido por texto livre (ex.: "almoço 35,90 ontem")
- Parcelamento e contas fixas mensais; marcar como pago/recebido; aviso de atrasos
- Contas, carteira, vale-refeição e cartões de crédito (fatura, vencimento, limite disponível)
- Resumo do mês: saldo atual, previsão para o fim do mês, saldo dia a dia, o que vence e saúde financeira
- Orçamentos por categoria ("quanto ainda posso gastar")
- Relatórios por categoria e evolução dos últimos 6 meses
- Modo privado (ocultar valores), bloqueio por biometria, exportação CSV
- Importação de contas e lançamentos de um arquivo JSON

## Importar dados

Na aba Contas, "Importar dados de um arquivo". A importação só acrescenta o que ainda não existe (pelo `id`) e valida o arquivo inteiro antes de gravar. Formato:

```json
{
  "version": 1,
  "accounts": [
    { "id": "a1", "name": "Banco", "type": "checking", "color": "#0F766E", "initialBalanceCents": 0 }
  ],
  "transactions": [
    {
      "id": "t1",
      "description": "Internet",
      "amountCents": 9990,
      "type": "expense",
      "date": "2026-12-15",
      "accountId": "a1",
      "tags": [],
      "paid": false
    }
  ]
}
```

## Login e sincronização (opcional)

O app funciona offline. Para usar em mais de um aparelho, suba a API (`controle-de-despesas-api`, SQLite),
copie `.env.example` para `.env` e ajuste `EXPO_PUBLIC_API_URL` (no celular físico use o IP da sua máquina, não `localhost`; ele pode mudar quando a rede muda). Depois de editar o `.env`, reinicie com `npx expo start -c`.
Depois, na aba Contas: "Entrar ou criar conta".

## Como rodar

Precisa do Node 22.

```bash
npm install
npx expo install --fix   # alinha as versões das libs ao Expo SDK instalado
npx expo start
```

Outros scripts: `npm test`, `npm run lint`, `npm run typecheck`.

## Estrutura

Veja `docs/adr/` (decisões) e `src/features/*` (uma pasta por funcionalidade: `components`, `hooks`, `services`, `store`, `types`). As regras de camada são checadas pelo ESLint.

## Design system

Tema "Azul-noite". Os tokens vivem em `src/shared/theme/index.ts` e espelham o design system "Controle de Despesas": altere os dois juntos.

- **Cor:** o vermelho é só para atraso, estouro, erro e exclusão; despesa comum é neutra.
- **Fonte:** Archivo. Use os tokens de `typography` ou `fonts`, nunca `fontWeight`.
- **Telas:** cada uma abre com `ScreenHeader` (abas e fatura) ou `FormTop` (formulários e login).
- **Componentes base:** `Button`, `Chip`, `Field`, `Card`, `ProgressBar`, `TabBar`, `Skeleton`, `ReadError`, `EmptyState`.
- **Dinheiro:** mostre com `MoneyText` (respeita o modo privado) e filtre a digitação com `sanitizeMoney`.
- **Acessibilidade:** toque mínimo de 44 pontos (`touchTarget`); campos de texto sem `lineHeight` (`inputText`).

Somente tema claro por enquanto. As decisões do redesign estão em `docs/plans/redesign-visual.md`.
