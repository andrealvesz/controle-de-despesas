import { isSessionExpired } from './session';

const token = (payload: object) =>
  `x.${btoa(JSON.stringify(payload)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')}.y`;

const now = 1_797_000_000_000;

test('vence quando a data do token já passou', () => {
  expect(isSessionExpired(token({ exp: now / 1000 - 1 }), now)).toBe(true);
  expect(isSessionExpired(token({ exp: now / 1000 + 60 }), now)).toBe(false);
});

test('um token ilegível ou sem data fica para o servidor julgar', () => {
  expect(isSessionExpired('qualquer-coisa', now)).toBe(false);
  expect(isSessionExpired(token({ sub: 'u' }), now)).toBe(false);
});
