type ReadQuery = { data: unknown; isError: boolean; refetch: () => unknown };

/**
 * Junta o estado das leituras de uma tela. Dados já carregados continuam visíveis
 * mesmo que uma releitura falhe.
 */
export function readState(...queries: ReadQuery[]) {
  const missing = queries.filter((q) => q.data === undefined);
  const failed = missing.some((q) => q.isError);
  return {
    loading: !failed && missing.length > 0,
    failed,
    ready: missing.length === 0,
    retry: () => missing.forEach((q) => void q.refetch()),
  };
}
