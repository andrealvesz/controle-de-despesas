import { newId } from '@/services/local-db';
import { addMonthsToDate } from '@/shared/utils/date';
import type { NewTransactionInput, Transaction } from '../types';

const MONTHLY_OCCURRENCES = 12;

/**
 * Transforma o formulário em lançamentos:
 * - parcelado: divide o total (o resto dos centavos vai para a 1ª parcela);
 * - fixa mensal: gera 12 ocorrências com o mesmo valor;
 * - única: um lançamento.
 * Só a primeira ocorrência herda `paid`; as demais nascem pendentes.
 */
export function buildTransactions(
  input: NewTransactionInput,
  generateId: () => string = newId,
): Transaction[] {
  const base = {
    description: input.description,
    type: input.type,
    accountId: input.accountId,
    toAccountId: input.type === 'transfer' ? input.toAccountId : undefined,
    categoryId: input.type === 'transfer' ? undefined : input.categoryId,
    tags: input.tags,
  };

  if (input.recurrence === 'installments' && (input.installments ?? 0) >= 2) {
    const total = input.installments as number;
    const groupId = generateId();
    const each = Math.floor(input.amountCents / total);
    const remainder = input.amountCents - each * total;
    return Array.from({ length: total }, (_, index) => ({
      ...base,
      id: generateId(),
      amountCents: each + (index === 0 ? remainder : 0),
      date: addMonthsToDate(input.date, index),
      paid: index === 0 ? input.paid : false,
      installment: { groupId, number: index + 1, total },
    }));
  }

  if (input.recurrence === 'monthly') {
    const recurrenceId = generateId();
    return Array.from({ length: MONTHLY_OCCURRENCES }, (_, index) => ({
      ...base,
      id: generateId(),
      amountCents: input.amountCents,
      date: addMonthsToDate(input.date, index),
      paid: index === 0 ? input.paid : false,
      recurrenceId,
    }));
  }

  return [
    {
      ...base,
      id: generateId(),
      amountCents: input.amountCents,
      date: input.date,
      paid: input.paid,
    },
  ];
}
