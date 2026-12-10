import { formatCents, parseToCents, sanitizeMoney } from './money';

describe('formatCents', () => {
  it('formata em reais com milhar e vírgula', () => {
    expect(formatCents(123_456)).toBe('R$ 1.234,56');
    expect(formatCents(5)).toBe('R$ 0,05');
    expect(formatCents(-1_000)).toBe('-R$ 10,00');
  });
});

describe('parseToCents', () => {
  it.each([
    ['1.234,56', 123_456],
    ['35,5', 3_550],
    ['35.50', 3_550],
    ['35', 3_500],
    ['R$ 10,00', 1_000],
    ['1.000', 100_000],
  ])('converte %s', (input, expected) => {
    expect(parseToCents(input)).toBe(expected);
  });

  it('rejeita texto sem número', () => {
    expect(parseToCents('abc')).toBeNull();
    expect(parseToCents('')).toBeNull();
  });
});

describe('sanitizeMoney', () => {
  it.each([
    ['12a', '12'],
    ['-R$ 35', '35'],
    ['12,3,4', '12,34'],
    ['12,345', '12,34'],
    ['35.5', '35,5'],
    ['1.234,56', '1234,56'],
    ['1.234', '1234'],
    ['abc', ''],
  ])('%s vira %s', (input, expected) => {
    expect(sanitizeMoney(input)).toBe(expected);
  });
});
