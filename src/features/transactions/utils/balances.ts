import type { Account } from '@/features/accounts';
import type { Transaction } from '../types';

/**
 * Saldo da conta considerando apenas lançamentos pagos.
 * Para cartões o resultado é negativo (valor em aberto): compras no cartão são despesas
 * da conta-cartão e o pagamento da fatura é uma transferência para ela.
 */
export function accountBalanceCents(account: Account, transactions: Transaction[]): number {
  let balance = account.initialBalanceCents;
  for (const t of transactions) {
    if (!t.paid) continue;
    if (t.type === 'income' && t.accountId === account.id) balance += t.amountCents;
    if (t.type === 'expense' && t.accountId === account.id) balance -= t.amountCents;
    if (t.type === 'transfer') {
      if (t.accountId === account.id) balance -= t.amountCents;
      if (t.toAccountId === account.id) balance += t.amountCents;
    }
  }
  return balance;
}

/** Limite disponível do cartão: limite menos o valor em aberto. */
export function availableLimitCents(card: Account, transactions: Transaction[]): number {
  return (card.limitCents ?? 0) + accountBalanceCents(card, transactions);
}
