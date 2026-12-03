# 0004. Dados locais primeiro (sem backend no MVP)

- Status: aceita
- Data: 2026-12-02

## Contexto

O app é de controle de despesas pessoais. Os apps de referência (Organizze, Minhas Finanças) oferecem Open Finance e sincronização como recursos pagos, que exigem backend, parceria regulatória e custo recorrente. O MVP precisa funcionar sem nada disso.

## Decisão

Persistir tudo no aparelho com AsyncStorage (`src/services/local-db.ts`), em coleções JSON. Os `services` de cada feature leem/escrevem nessas coleções e os `hooks` continuam usando React Query, então a UI não muda se um dia os services passarem a chamar uma API. A instância Axios (`src/services/api.ts`) já existe para esse momento. Valores monetários são inteiros em centavos; datas são strings `AAAA-MM-DD` sem fuso.

## Alternativas consideradas

- SQLite (`expo-sqlite`): melhor para grandes volumes e consultas; adiado até o volume de dados justificar.
- Backend desde o início: custo e complexidade sem necessidade validada.

## Consequências

Funciona offline e sem conta. Contrapartidas: sem sincronização entre aparelhos, sem backup automático, sem importação bancária; a leitura carrega a coleção inteira (ok para milhares de lançamentos, a reavaliar depois disso). Migrar para SQLite ou API será trocar os services.
