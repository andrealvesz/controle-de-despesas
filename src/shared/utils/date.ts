/** Data local no formato AAAA-MM-DD (sem fuso). */
export type ISODate = string;

const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const pad = (n: number) => String(n).padStart(2, '0');

export function toISODate(d: Date): ISODate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO(now: Date = new Date()): ISODate {
  return toISODate(now);
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  return m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m);
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Chave de mês "AAAA-MM". */
export function monthKeyOf(date: ISODate): string {
  return date.slice(0, 7);
}

export function currentMonthKey(now: Date = new Date()): string {
  return monthKeyOf(toISODate(now));
}

export function addMonthsToKey(key: string, delta: number): string {
  const [y, m] = key.split('-').map(Number);
  const total = y * 12 + (m - 1) + delta;
  return `${Math.floor(total / 12)}-${pad((total % 12) + 1)}`;
}

/** Soma meses mantendo o dia (ajustado ao último dia do mês quando necessário). */
export function addMonthsToDate(date: ISODate, delta: number): ISODate {
  const day = Number(date.slice(8, 10));
  const key = addMonthsToKey(monthKeyOf(date), delta);
  const [y, m] = key.split('-').map(Number);
  return `${key}-${pad(Math.min(day, daysInMonth(y, m)))}`;
}

export function addDays(date: ISODate, delta: number): ISODate {
  const [y, m, d] = date.split('-').map(Number);
  const result = new Date(Date.UTC(y, m - 1, d + delta));
  return `${result.getUTCFullYear()}-${pad(result.getUTCMonth() + 1)}-${pad(result.getUTCDate())}`;
}

export function lastDayOfMonth(key: string): ISODate {
  const [y, m] = key.split('-').map(Number);
  return `${key}-${pad(daysInMonth(y, m))}`;
}

export function monthLabel(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

/** Nome do mês em minúsculas, para frases: "Saiu em dezembro". */
export function monthName(key: string): string {
  return MONTHS[Number(key.split('-')[1]) - 1].toLowerCase();
}

export function shortMonthLabel(key: string): string {
  return MONTHS[Number(key.split('-')[1]) - 1].slice(0, 3);
}

export function formatDateBR(date: ISODate): string {
  const [y, m, d] = date.split('-');
  return `${d}/${m}/${y}`;
}

export function formatDayMonth(date: ISODate): string {
  const [, m, d] = date.split('-');
  return `${d}/${m}`;
}
