import type { ISODate } from '@/shared/utils/date';

export type TransactionType = 'income' | 'expense' | 'transfer';

export type Recurrence = 'none' | 'installments' | 'monthly';

export type Transaction = {
  id: string;
  description: string;
  /** Sempre positivo, em centavos. O sinal vem do `type`. */
  amountCents: number;
  type: TransactionType;
  date: ISODate;
  /** Conta de origem (despesa/transferência) ou destino (receita). */
  accountId: string;
  /** Apenas transferências (inclui pagamento de fatura: destino = cartão). */
  toAccountId?: string;
  categoryId?: string;
  tags: string[];
  /** Pago/recebido. Lançamentos de cartão são sempre `true`. */
  paid: boolean;
  installment?: { groupId: string; number: number; total: number };
  /** Agrupa as ocorrências de uma conta fixa mensal. */
  recurrenceId?: string;
};

export type NewTransactionInput = {
  description: string;
  /** Valor total (em parcelado, é dividido entre as parcelas). */
  amountCents: number;
  type: TransactionType;
  date: ISODate;
  accountId: string;
  toAccountId?: string;
  categoryId?: string;
  tags: string[];
  paid: boolean;
  recurrence: Recurrence;
  installments?: number;
};

export type DeleteScope = 'one' | 'following';

export type MonthSummary = {
  incomeCents: number;
  expenseCents: number;
  paidIncomeCents: number;
  paidExpenseCents: number;
  /** Saldo atual somando as contas que não são cartão. */
  balanceCents: number;
  /** Saldo projetado para o fim do mês (inclui pendências e atrasos). */
  forecastCents: number;
  overdueCount: number;
  overdueExpenseCents: number;
  overdueIncomeCents: number;
  /** 0–100, ou null quando não há movimentação. */
  healthScore: number | null;
};

export type Invoice = {
  monthKey: string;
  start: ISODate;
  end: ISODate;
  dueDate: ISODate;
  totalCents: number;
  /** Quanto falta pagar para quitar esta fatura (inclui as anteriores em aberto). */
  outstandingCents: number;
  transactions: Transaction[];
};

/** O que falta pagar de uma fatura de cartão. */
export type OpenInvoice = {
  cardId: string;
  cardName: string;
  dueDate: ISODate;
  amountCents: number;
};

export type CategoryTotal = { categoryId: string | null; totalCents: number };
