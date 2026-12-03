import { Chip, ChipRow } from '@/shared/components';
import type { Category, CategoryKind } from '../types';

type Props = {
  categories: Category[];
  kind: CategoryKind;
  value?: string;
  onChange: (id: string) => void;
};

/** Seletor de categoria (filtrado por despesa/receita) em formato de chips. */
export function CategoryChips({ categories, kind, value, onChange }: Props) {
  return (
    <ChipRow>
      {categories
        .filter((category) => category.kind === kind)
        .map((category) => (
          <Chip
            key={category.id}
            label={`${category.icon} ${category.name}`}
            selected={category.id === value}
            onPress={() => onChange(category.id)}
          />
        ))}
    </ChipRow>
  );
}
