# 0001. Registrar decisões de arquitetura

- Status: aceita
- Data: 2026-12-02

## Contexto

Decisões de arquitetura se perdem em conversas e commits. Quem chega depois não sabe por que o código é como é.

## Decisão

Registrar decisões relevantes como ADRs curtos em `docs/adr/`, numerados em sequência, usando `_template.md`. Mudar uma decisão = novo ADR que substitui o anterior (os antigos não são editados).

## Alternativas consideradas

- Wiki externa: sai de sincronia com o código.
- Só comentários no código: não explicam trade-offs.

## Consequências

Histórico versionado junto do código, ao custo de escrever um parágrafo a cada decisão importante.
