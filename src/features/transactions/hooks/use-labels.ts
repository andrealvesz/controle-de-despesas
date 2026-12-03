import { useMemo } from 'react';
import { useAccounts } from '@/features/accounts';
import { useCategories } from '@/features/categories';

/** Funções para exibir nomes de conta/categoria a partir dos ids guardados nos lançamentos. */
export function useLabels() {
  const { data: accounts = [] } = useAccounts();
  const { data: categories = [] } = useCategories();
  return useMemo(
    () => ({
      accountName: (id?: string) => accounts.find((a) => a.id === id)?.name,
      categoryLabel: (id?: string) => {
        const category = categories.find((c) => c.id === id);
        return category ? `${category.icon} ${category.name}` : undefined;
      },
      isCard: (id?: string) => accounts.find((a) => a.id === id)?.type === 'credit_card',
    }),
    [accounts, categories],
  );
}
