import { newId, readCollection, writeCollection } from '@/services/local-db';
import { DEFAULT_CATEGORIES, type Category, type NewCategoryInput } from '../types';

const KEY = 'categories';

/** Retorna as categorias salvas; na primeira execução, as categorias padrão. */
export function listCategories(): Promise<Category[]> {
  return readCollection<Category>(KEY, DEFAULT_CATEGORIES);
}

export async function createCategory(input: NewCategoryInput): Promise<Category> {
  const items = await listCategories();
  const category: Category = { ...input, id: newId() };
  await writeCollection(KEY, [...items, category], DEFAULT_CATEGORIES);
  return category;
}

export async function deleteCategory(id: string): Promise<void> {
  const items = await listCategories();
  await writeCollection(
    KEY,
    items.filter((item) => item.id !== id),
    DEFAULT_CATEGORIES,
  );
}
