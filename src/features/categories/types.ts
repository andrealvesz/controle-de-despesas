export type CategoryKind = 'expense' | 'income';

export type Category = {
  id: string;
  name: string;
  /** Emoji exibido ao lado do nome. */
  icon: string;
  kind: CategoryKind;
};

export type NewCategoryInput = Omit<Category, 'id'>;

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-mercado', name: 'Mercado', icon: '🛒', kind: 'expense' },
  { id: 'cat-restaurantes', name: 'Restaurantes', icon: '🍔', kind: 'expense' },
  { id: 'cat-transporte', name: 'Transporte', icon: '🚌', kind: 'expense' },
  { id: 'cat-combustivel', name: 'Combustível', icon: '⛽', kind: 'expense' },
  { id: 'cat-moradia', name: 'Moradia', icon: '🏠', kind: 'expense' },
  { id: 'cat-contas', name: 'Contas e energia', icon: '💡', kind: 'expense' },
  { id: 'cat-saude', name: 'Saúde', icon: '💊', kind: 'expense' },
  { id: 'cat-educacao', name: 'Educação', icon: '📚', kind: 'expense' },
  { id: 'cat-lazer', name: 'Lazer', icon: '🎬', kind: 'expense' },
  { id: 'cat-assinaturas', name: 'Assinaturas', icon: '📺', kind: 'expense' },
  { id: 'cat-compras', name: 'Compras', icon: '🛍️', kind: 'expense' },
  { id: 'cat-outras-despesas', name: 'Outras despesas', icon: '🧾', kind: 'expense' },
  { id: 'cat-salario', name: 'Salário', icon: '💰', kind: 'income' },
  { id: 'cat-freela', name: 'Freelas', icon: '💻', kind: 'income' },
  { id: 'cat-investimentos', name: 'Rendimentos', icon: '📈', kind: 'income' },
  { id: 'cat-outras-receitas', name: 'Outras receitas', icon: '✨', kind: 'income' },
];
