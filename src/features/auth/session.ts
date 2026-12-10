/**
 * Diz se o token já venceu, lendo a data dentro dele. Não precisa de internet.
 * Um token que não dá para ler fica para o servidor julgar.
 */
export function isSessionExpired(token: string, now = Date.now()): boolean {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = payload.padEnd(Math.ceil(payload.length / 4) * 4, '=');
    const { exp } = JSON.parse(atob(padded)) as { exp?: number };
    return typeof exp === 'number' && exp * 1000 <= now;
  } catch {
    return false;
  }
}
