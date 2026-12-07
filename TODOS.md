# TODOS

## Resumo

### Fatura do cartão na previsão e em "Vence a seguir"

**What:** Incluir a fatura em aberto na lista de vencimentos e no saldo previsto.

**Why:** Sem ela a previsão do mês fica mais otimista que a realidade.

**Context:** `src/features/transactions/utils/summary.ts` exclui contas-cartão das pendências; a fatura só conta quando lançada como transferência. Cuidado para não contar em dobro. Começar por `utils/invoice.ts`.

**Effort:** M
**Priority:** P2
**Depends on:** redesign visual (`docs/plans/redesign-visual.md`)

### Guardar a data do pagamento

**What:** Registrar quando um lançamento foi marcado como pago ou recebido e usar essa data na linha do mês.

**Why:** Hoje uma conta que venceu dia 1 e foi paga dia 7 aparece saindo do saldo no dia 1, então os dias passados podem não bater com o extrato.

**Context:** `Transaction` só tem `date` e `paid`. `src/features/transactions/utils/daily-balance.ts` reconstrói o passado por `date`. Preencher o novo campo ao marcar como pago e no formulário, limpar ao desmarcar, usar `date` nos lançamentos antigos e conferir sincronização e CSV.

**Effort:** M
**Priority:** P2
**Depends on:** nada
