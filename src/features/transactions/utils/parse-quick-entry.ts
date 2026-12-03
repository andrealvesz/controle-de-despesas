import { addDays, type ISODate } from '@/shared/utils/date';
import { parseToCents } from '@/shared/utils/money';

export type QuickEntry = {
  description: string;
  amountCents: number;
  type: 'income' | 'expense';
  date: ISODate;
};

const AMOUNT = /(?:r\$\s*)?(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)/i;
const DATE_WORDS: Record<string, number> = { hoje: 0, ontem: -1, anteontem: -2 };
const INCOME_WORDS = /(^|\s)(recebi|ganhei|salário|salario|receita|freela|reembolso)(?=\s|$)/i;

/**
 * Interpreta um texto livre como lançamento, ex.: "almoço 35,90 ontem" ou "recebi 3000 salário".
 * Regras simples e locais (sem IA); retorna null quando não encontra um valor.
 */
export function parseQuickEntry(text: string, today: ISODate): QuickEntry | null {
  const trimmed = text.trim();
  const match = trimmed.match(AMOUNT);
  if (!match) return null;
  const amountCents = parseToCents(match[1]);
  if (!amountCents) return null;

  const type: QuickEntry['type'] = INCOME_WORDS.test(trimmed) ? 'income' : 'expense';

  let date = today;
  const dateMatch = trimmed.match(/(^|\s)(anteontem|ontem|hoje)(?=\s|$)/i);
  if (dateMatch) date = addDays(today, DATE_WORDS[dateMatch[2].toLowerCase()]);

  let description = trimmed
    .replace(AMOUNT, ' ')
    .replace(/(^|\s)(anteontem|ontem|hoje)(?=\s|$)/gi, ' ')
    .replace(/(^|\s)(recebi|ganhei)(?=\s|$)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!description) description = type === 'income' ? 'Receita' : 'Despesa';
  description = description.charAt(0).toUpperCase() + description.slice(1);

  return { description, amountCents, type, date };
}
