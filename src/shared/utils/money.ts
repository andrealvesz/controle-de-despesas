/** Formata centavos como moeda brasileira, ex.: 123456 -> "R$ 1.234,56". */
export function formatCents(cents: number): string {
  const abs = Math.abs(Math.round(cents));
  const reais = Math.floor(abs / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const centavos = String(abs % 100).padStart(2, '0');
  return `${cents < 0 ? '-' : ''}R$ ${reais},${centavos}`;
}

/**
 * Converte texto digitado (pt-BR) em centavos. Aceita "1.234,56", "35,5", "35.50", "35".
 * Retorna null se não for um valor válido (ou for negativo).
 */
export function parseToCents(input: string): number | null {
  const clean = input.replace(/[^\d,.]/g, '');
  if (!clean) return null;
  let normalized: string;
  if (clean.includes(',')) {
    normalized = clean.replace(/\./g, '').replace(',', '.');
  } else if (/^\d+\.\d{1,2}$/.test(clean)) {
    normalized = clean;
  } else {
    normalized = clean.replace(/\./g, '');
  }
  const value = Number(normalized);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}

/**
 * Limpa o que se digita num campo de valor: só números e uma vírgula, com até 2 casas.
 * O ponto vira vírgula (teclados em inglês), salvo num valor colado como "1.234,56".
 */
export function sanitizeMoney(input: string): string {
  let text = input.replace(/[^\d,.]/g, '');
  const thousands = text.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(text);
  text = text.replace(/\./g, thousands ? '' : ',');
  const [reais, ...rest] = text.split(',');
  return rest.length ? `${reais},${rest.join('').slice(0, 2)}` : reais;
}
