export type AccountType =
  | 'checking'
  | 'savings'
  | 'wallet'
  | 'meal_voucher'
  | 'investment'
  | 'credit_card';

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  checking: 'Conta corrente',
  savings: 'Poupança',
  wallet: 'Carteira',
  meal_voucher: 'Vale-refeição',
  investment: 'Investimento',
  credit_card: 'Cartão de crédito',
};

export type Account = {
  id: string;
  name: string;
  type: AccountType;
  /** Saldo inicial em centavos (ignorado na prática para cartões, que começam em zero). */
  initialBalanceCents: number;
  color: string;
  /** Apenas cartões: dia de fechamento da fatura (1–28). */
  closingDay?: number;
  /** Apenas cartões: dia de vencimento (1–28). */
  dueDay?: number;
  /** Apenas cartões: limite em centavos. */
  limitCents?: number;
};

export type NewAccountInput = Omit<Account, 'id'>;
