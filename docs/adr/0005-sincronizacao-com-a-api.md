# 0005. Sincronização com a API (offline-first)

- Status: aceita (complementa o ADR 0004)
- Data: 2026-12-02

## Contexto

O ADR 0004 manteve os dados só no aparelho. Agora existe uma API (`controle-de-despesas-api`, SQLite) para login e sincronização entre aparelhos. O app deve continuar funcionando sem conta e sem internet.

## Decisão

- Os dados continuam sendo lidos e gravados localmente (AsyncStorage); a API é só um espelho.
- `writeCollection` (`src/services/local-db.ts`) carimba cada registro novo ou alterado com `updatedAt` e guarda "tombstones" dos removidos. Assim os `services` das features não mudaram.
- A feature `sync` envia o que mudou (`POST /sync/push`) e busca o que mudou no servidor (`GET /sync/pull?since=<cursor>`); em conflito vence o `updatedAt` mais recente (ver ADR 0005 da API).
- A feature `auth` guarda o token (Zustand persistido) e o repassa ao Axios por `src/services/auth-token.ts`, para a camada `services` não depender de features.
- A sincronização roda ao abrir o app, ao entrar na conta e pelo botão "Sincronizar agora".

## Alternativas consideradas

- Trocar o armazenamento local por chamadas diretas à API: o app deixaria de funcionar offline.
- Sincronizar a cada alteração: mais tráfego e complexidade; adiado.

## Consequências

Funciona offline e sincroniza quando há rede. Limites: conflitos usam o relógio dos aparelhos (relógio errado pode fazer a versão antiga vencer); duas edições simultâneas do mesmo registro perdem uma delas; a sincronização não é automática depois de cada edição; "Sair da conta" mantém os dados no aparelho, e entrar em outra conta envia esses dados para ela.
