import { parseQuickEntry } from './parse-quick-entry';

const today = '2026-12-02';

describe('parseQuickEntry', () => {
  it('interpreta despesa com data relativa', () => {
    expect(parseQuickEntry('almoço 35,90 ontem', today)).toEqual({
      description: 'Almoço',
      amountCents: 3590,
      type: 'expense',
      date: '2026-12-01',
    });
  });

  it('interpreta receita', () => {
    expect(parseQuickEntry('recebi 3000 salário', today)).toMatchObject({
      type: 'income',
      amountCents: 300_000,
      description: 'Salário',
      date: today,
    });
  });

  it('entende milhar com ponto e prefixo R$', () => {
    expect(parseQuickEntry('aluguel R$ 1.250,00', today)).toMatchObject({
      amountCents: 125_000,
      description: 'Aluguel',
    });
  });

  it('usa descrição padrão quando só há valor', () => {
    expect(parseQuickEntry('50', today)).toMatchObject({
      description: 'Despesa',
      amountCents: 5000,
    });
  });

  it('retorna null sem valor', () => {
    expect(parseQuickEntry('almoço ontem', today)).toBeNull();
  });
});
