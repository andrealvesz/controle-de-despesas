import { Chip, ChipRow } from '@/shared/components';
import type { Account } from '../types';

type Props = {
  accounts: Account[];
  value?: string;
  onChange: (id: string) => void;
};

/** Seletor de conta em formato de chips. */
export function AccountChips({ accounts, value, onChange }: Props) {
  return (
    <ChipRow>
      {accounts.map((account) => (
        <Chip
          key={account.id}
          label={account.name}
          selected={account.id === value}
          onPress={() => onChange(account.id)}
        />
      ))}
    </ChipRow>
  );
}
