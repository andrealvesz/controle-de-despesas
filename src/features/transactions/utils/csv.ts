import type { Account } from '@/features/accounts';
import type { Category } from '@/features/categories';
import { formatDateBR } from '@/shared/utils/date';
import type { Transaction } from '../types';

const TYPE_LABEL = { income: 'Receita', expense: 'Despesa', transfer: 'Transferência' } as const;

const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;

/** CSV (separador ";", valores com vírgula) pronto para abrir no Excel em pt-BR. */
export function buildCsv(
  transactions: Transaction[],
  accounts: Account[],
  categories: Category[],
): string {
  const accountName = (id?: string) => accounts.find((a) => a.id === id)?.name ?? '';
  const categoryName = (id?: string) => categories.find((c) => c.id === id)?.name ?? '';
  const header = [
    'Data',
    'Descrição',
    'Tipo',
    'Valor',
    'Conta',
    'Destino',
    'Categoria',
    'Tags',
    'Pago',
  ];
  const rows = [...transactions]
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((t) =>
      [
        formatDateBR(t.date),
        escape(t.description),
        TYPE_LABEL[t.type],
        (t.amountCents / 100).toFixed(2).replace('.', ','),
        escape(accountName(t.accountId)),
        escape(accountName(t.toAccountId)),
        escape(categoryName(t.categoryId)),
        escape(t.tags.join(', ')),
        t.paid ? 'Sim' : 'Não',
      ].join(';'),
    );
  return [header.join(';'), ...rows].join('\n');
}
