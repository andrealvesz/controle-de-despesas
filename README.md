# Controle de Despesas

App Expo (React Native + TypeScript) para controle de despesas pessoais, com dados locais no aparelho.

## Telas

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/resumo.png" alt="Tela Resumo" width="200"><br>Resumo</td>
    <td align="center"><img src="docs/screenshots/lancamentos.png" alt="Tela Lançamentos" width="200"><br>Lançamentos</td>
    <td align="center"><img src="docs/screenshots/contas.png" alt="Tela Contas" width="200"><br>Contas</td>
    <td align="center"><img src="docs/screenshots/fatura.png" alt="Tela Fatura do cartão" width="200"><br>Fatura do cartão</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/orcamentos.png" alt="Tela Orçamentos" width="200"><br>Orçamentos</td>
    <td align="center"><img src="docs/screenshots/relatorios.png" alt="Tela Relatórios" width="200"><br>Relatórios</td>
    <td align="center"><img src="docs/screenshots/novo.png" alt="Tela Novo lançamento" width="200"><br>Novo lançamento</td>
    <td align="center"><img src="docs/screenshots/entrada.png" alt="Tela Entrada" width="200"><br>Entrada</td>
  </tr>
</table>

Os valores e nomes são fictícios.

## Funcionalidades

- Lançamentos de despesa, receita e transferência, com categorias, tags e busca
- Lançamento rápido por texto livre (ex.: "almoço 35,90 ontem")
- Parcelamento e contas fixas mensais; marcar como pago/recebido; aviso de atrasos
- Contas, carteira, vale-refeição e cartões de crédito (fatura, vencimento, limite disponível)
- Resumo do mês: saldo atual, previsão para o fim do mês, saldo dia a dia, o que vence e saúde financeira
- A previsão desconta, no vencimento, o que ainda falta pagar das faturas de cartão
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

## Login e sincronização

Ao abrir, quem não tem um login ativo vê a tela de entrada: entrar, criar conta ou **usar sem conta** (os dados ficam só no aparelho, e dá para entrar depois, na aba Contas). A sessão dura 30 dias.

**Sair da conta apaga os dados do aparelho.** Antes o app envia o que falta; se não conseguir, só apaga com uma segunda confirmação.

A API fica no repositório `controle-de-despesas-api` (Postgres, publicada no Vercel). Copie `.env.example` para `.env` e ajuste `EXPO_PUBLIC_API_URL`. Depois de editar o `.env`, reinicie com `npx expo start -c`.

A splash só aparece na versão instalada; no Expo Go ela não é usada.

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

- **Cor:** o vermelho é para atraso, estouro, erro e exclusão. Nas listas, despesa comum é neutra; nos gráficos dos Relatórios, despesa é vermelha e receita é verde.
- **Fonte:** Archivo. Use os tokens de `typography` ou `fonts`, nunca `fontWeight`.
- **Telas:** cada uma abre com `ScreenHeader` (abas e fatura) ou `FormTop` (formulários e login).
- **Componentes base:** `Button`, `Chip`, `Field`, `Card`, `ProgressBar`, `TabBar`, `Skeleton`, `ReadError`, `EmptyState`.
- **Dinheiro:** mostre com `MoneyText` (respeita o modo privado) e filtre a digitação com `sanitizeMoney`.
- **Acessibilidade:** toque mínimo de 44 pontos (`touchTarget`); campos de texto sem `lineHeight` (`inputText`).

Somente tema claro por enquanto. As decisões do redesign estão em `docs/plans/redesign-visual.md`.
