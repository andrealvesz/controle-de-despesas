# TODOS

## Resumo

### Fatura do cartão na previsão e em "Vence a seguir"

**What:** Incluir a fatura em aberto na lista de vencimentos e no saldo previsto.

**Why:** Sem ela a previsão do mês fica mais otimista que a realidade.

**Context:** `src/features/transactions/utils/summary.ts` exclui contas-cartão das pendências; a fatura só conta quando lançada como transferência. Cuidado para não contar em dobro. Começar por `utils/invoice.ts`.

**Effort:** M
**Priority:** P2
**Depends on:** redesign visual (`docs/plans/redesign-visual.md`)
