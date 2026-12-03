export type Budget = {
  id: string;
  categoryId: string;
  /** Limite mensal em centavos. */
  limitCents: number;
};

export type BudgetProgress = {
  budget: Budget;
  spentCents: number;
  /** Pode ficar negativo quando o limite é estourado. */
  remainingCents: number;
  /** spent / limit (pode passar de 1). */
  ratio: number;
};
