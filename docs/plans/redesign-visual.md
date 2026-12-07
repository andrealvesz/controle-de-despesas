# Plano: redesign visual "azul-noite"

Status: **direção visual aprovada, revisada por engenharia e design; implementação não iniciada**. Mockups: `redesign-mockup.html` (conteúdo do Resumo), `redesign-headers.html` (cabeçalhos) e `redesign-tabs.html` (tabs). Onde divergirem, valem os dois últimos.

## Objetivo

O app parece genérico. A tela inicial deve responder de imediato: **quanto tenho, o que vence e como o mês termina**.

## Por que parece genérico hoje

- Verde-petróleo sobre fundo menta (`src/shared/theme/index.ts`).
- `Card` com o mesmo raio, borda e sombra em todo conteúdo.
- Fonte do sistema em tudo.
- `SummaryCard`: bloco colorido, número grande e estatísticas empilhadas.
- Toda despesa em vermelho, então o vermelho deixa de sinalizar problema.

## Direção

A referência é o caderno de contas com divisórias por mês: sóbrio, com cor forte só no que é ação ou problema.

### Cores

Opção "Azul-noite" (`redesign-cores.html`, 1), escolhida na revisão de design. Substitui o azul vivo e o marca-texto, que foram descartados; os mockups anteriores valem só para estrutura.

| Nome | Hex | Uso |
|---|---|---|
| Papel | `#FFFFFF` | fundo |
| Tinta | `#1C1E26` | texto, despesas e barra de hoje |
| Noite | `#25335C` | cabeçalho |
| Ação | `#35508F` | botões, seleção, barras realizadas |
| Previsto | `#8393BD` | barras de dias futuros |
| Barra | `#1A2238` | fundo das tabs |
| Entrada | `#0A7A50` | receitas |
| Atraso | `#C22F2F` | atraso, estouro e erro |
| Atenção | `#8A4B08` | orçamento entre 80% e 99% (cor atual) |

Não há cor de destaque extra. Destaques do cabeçalho usam branco a 13% de opacidade; alerta no cabeçalho é etiqueta branca com texto em Atraso.

### Tipografia

Uma família, **Archivo** (400, 600, 800), via `expo-font` e `@expo-google-fonts/archivo`.
A verificar no aparelho: algarismos tabulares em `MoneyText`.

### Layout

Alinhado à esquerda. Seções separadas por espaço e linhas finas; cartão só para o que é um objeto (conta, cartão de crédito).

```
 ‹ Dezembro ›                    [ocultar]
 Hoje você tem
 R$ 3.240,00
 ▇▇▇▆▆▆█▅▅▅▃▃▃▃▅▅        linha do mês
 1      hoje        31
 Fecha o mês com R$ 1.180,00

 Vence a seguir
 10  Aluguel              1.500,00
 15  Internet                99,90

 Entrou 5.000,00   Saiu 3.820,00
 [        Novo lançamento        ]
```

### O que continua no Resumo (não aparece no mockup)

- "Últimos lançamentos" fica abaixo do botão.
- Contas atrasadas aparecem no topo de "Vence a seguir", em Atraso.
- "Saúde financeira" vira uma linha discreta junto de Entrou e Saiu.

### Elemento marcante: linha do mês

Uma barra por dia com o saldo: realizado até hoje, previsto depois. Hoje é a barra em Tinta. É o único elemento ousado; o resto fica quieto.

### O que descartei

- Tema escuro com cor neon: padrão comum e sem relação com o assunto.
- Paleta das cédulas de real, uma cor por categoria: ruído demais.

## Tabs e cabeçalhos

**Aprovado:** opção A, com as 5 tabs atuais e o botão de novo lançamento dentro da tela.

**Aprovado** (`redesign-headers.html`): cabeçalho azul em que cada aba abre com a própria resposta, e os meses como divisórias de caderno no lugar das setas.

| Aba | Cabeçalho |
|---|---|
| Resumo | saldo de hoje e fechamento previsto |
| Lançamentos | quanto saiu e entrou, e a busca |
| Contas | total nas contas e divisão entre elas |
| Orçamentos | quanto ainda pode gastar e o que estourou |
| Relatórios | quanto sobrou e o maior gasto |

O cabeçalho substitui o título nativo e o `MonthSelector`. Como o mês vem de `features/transactions`, a montagem fica em `app/` ou na feature, nunca em `shared`.

**Aprovado** (`redesign-tabs.html`, versão 2): barra flutuante escura (Barra) com a aba ativa em Ação e ícone Ionicons preenchido. Testar o rótulo "Lançamentos" em tela pequena e a área segura inferior.

## Etapas

1. **Base:** tokens, fonte e componentes em `src/shared/components`. Tirar o `rgba` fixo de `summary-card.tsx`.
2. **Resumo:** cálculo do saldo diário em `src/features/transactions/utils/` (com testes), linha do mês feita com `View` (sem biblioteca de gráfico) e lista "Vence a seguir".
3. **Demais telas:** Lançamentos, Contas, Orçamentos, Relatórios e formulários.

## Pontos para a revisão de engenharia

- O saldo previsto no último dia da linha precisa bater com `forecastCents` (`utils/summary.ts`), que inclui pendências atrasadas de meses anteriores.
- Definir a linha em meses passados e futuros, com saldo negativo e sem contas cadastradas.
- Modo privado: a altura das barras não pode revelar valores.
- Leitor de tela: a linha precisa de um resumo em texto.
- O README diz que os tokens espelham um design system "Controle de Despesas"; ele precisa mudar junto.
- Cores de conta salvas (`ACCOUNT_COLORS`) devem continuar funcionando.

## Fora do escopo

Tema escuro, troca dos emojis de categoria e o campo de data digitado como AAAA-MM-DD.

## Revisão de engenharia (alvo: este plano)

Scope record: feature answers: nenhum corte proposto; structure: Menor (D1); accepted scope: todo o visual aprovado, com `ScreenHeader`, barra de tabs e linha do mês como componentes novos, o cálculo diário com testes e o `MonthSelector` reescrito como divisórias; pending remedies: F1, F2.

## Decision ledger

### R1: como calcular o saldo de cada dia (F1)
Finding: F1, CRITICAL, confidence 9/10, `src/features/transactions/utils/balances.ts:12`, revisão principal.
Plan baseline: "uma barra por dia com o saldo: realizado até hoje, previsto depois" (proposta original, sem regra de cálculo).
Runtime evidence: o saldo atual soma todo lançamento pago, de qualquer data (`balances.ts:12`); o formulário marca "pago" por padrão (`transaction-form.tsx:46`). Somar por data até hoje pode divergir do saldo exibido. `Transaction` não guarda a data do pagamento (`types.ts:7-25`).
Comparison grid:

| Choice | Current | A | B |
|---|---|---|---|
| R1 barras passadas | sem regra, pendente | reconstruídas para trás a partir do saldo atual | não existem |
| R1 barra de hoje | sem regra, pendente | saldo atual | saldo atual |
| R1 barras futuras | sem regra, pendente | saldo atual + pendências até o dia; atrasadas entram amanhã | igual a A |
| R2 outros meses | pendente | pendente | pendente |

Question D2:
D2 — Como calcular o saldo de cada dia na linha do mês?
Project: controle-de-despesas, branch main.
ELI10: o "saldo de hoje" do app conta tudo que está marcado como pago, mesmo com data futura. Se as barras forem somadas só por data, a barra de hoje pode mostrar um valor diferente do número grande logo acima (balances.ts:12).
Stakes: dois saldos diferentes na mesma tela destroem a confiança no app.
Recommendation: Ancorar no saldo porque mantém o desenho aprovado e hoje e o último dia batem com os números que o app já mostra.
Note: options differ in kind, not coverage — no completeness score.
Pros / cons:
Ancorar no saldo: ✅ mostra o mês inteiro ✅ bate com saldo e previsão ❌ o passado é aproximado, pois usa a data do lançamento e não a do pagamento
Só daqui para frente: ✅ cálculo mais simples, sem aproximação ❌ perde o histórico do desenho e fica quase vazio no fim do mês
Net: histórico aproximado contra um gráfico menor e exato.
Header: Cálculo
Options:
A) Ancorar no saldo (recommended)
Hoje é o saldo atual; o passado é reconstruído para trás; o futuro soma as pendências, com atrasadas a partir de amanhã. Esforço: humano ~3h, CC ~15min. Risco: baixo. Manutenção: uma função pura com testes.
B) Só daqui para frente
Mostra de hoje ao fim do mês, sem barras passadas. Esforço: humano ~2h, CC ~10min. Risco: baixo. Manutenção: menor.

State: approved
Actual answer: A) Ancorar no saldo (resposta a D2)
Accepted scope: função pura em `utils/` com as regras da coluna A e testes provando que a barra de hoje é igual a `balanceCents` e o último dia futuro é igual a `forecastCents`.
History: nenhum.

### R2: o que o Resumo mostra em outros meses (F2)
Finding: F2, CRITICAL, confidence 9/10, `src/features/transactions/utils/summary.ts:26`, revisão principal.
Plan baseline: cabeçalho aprovado "Hoje você tem" com divisórias de mês; outros meses sem regra.
Runtime evidence: `balanceCents` não depende do mês escolhido (`summary.ts:26`); `forecastCents` soma pendências até o fim do mês escolhido (`summary.ts:33,51`). Tocar em "Out" manteria o saldo de hoje no topo.
Comparison grid:

| Choice | Current | A | B |
|---|---|---|---|
| R2 mês passado | sem regra, pendente | "Fechou o mês com" + barras realizadas | "Hoje você tem", sem linha |
| R2 mês futuro | sem regra, pendente | "Previsão para o fim do mês" + barras previstas | "Hoje você tem", sem linha |
| R1 cálculo | aprovado: ancorado (D2) | igual | igual |

Question D3:
D3 — O que o topo do Resumo mostra ao tocar em outro mês?
Project: controle-de-despesas, branch main.
ELI10: o saldo atual é o mesmo em qualquer mês escolhido (summary.ts:26). Com as divisórias, tocar em "Out" mostraria "Hoje você tem" numa tela de outubro.
Stakes: o número principal da tela pareceria errado.
Recommendation: Acompanhar o mês porque cada divisória passa a responder sobre o próprio mês.
Note: options differ in kind, not coverage — no completeness score.
Pros / cons:
Acompanhar o mês: ✅ o topo sempre fala do mês escolhido ✅ a linha serve em qualquer mês ❌ três estados para testar
Sempre hoje: ✅ um estado só no topo ❌ divisória e número principal falam de períodos diferentes
Net: mais um pouco de trabalho contra uma tela incoerente fora do mês atual.
Header: Outros meses
Options:
A) Acompanhar o mês (recommended)
Passado: "Fechou o mês com", barras realizadas. Futuro: "Previsão para o fim do mês", barras previstas. Esforço: humano ~2h, CC ~10min. Risco: baixo. Manutenção: três estados.
B) Sempre hoje
O topo mantém o saldo de hoje e a linha some fora do mês atual. Esforço: humano ~30min, CC ~5min. Risco: baixo. Manutenção: menor.

State: approved
Actual answer: A) Acompanhar o mês (resposta a D3)
Accepted scope: os três estados da coluna A, com testes para mês passado, atual e futuro.
History: nenhum.

### R3: o que os gráficos mostram no modo privado (F3)
Finding: F3, CRITICAL, confidence 9/10, `src/features/settings/components/money-text.tsx:12`, revisão principal.
Plan baseline: "a altura das barras não pode revelar valores", sem definir o que aparece.
Runtime evidence: o modo privado só troca o texto em `MoneyText`; não há regra para gráficos. A linha do mês e a barra de divisão das contas mostrariam proporções.
Comparison grid:

| Choice | Current | A | B |
|---|---|---|---|
| R3 linha do mês no modo privado | pendente | barras todas da mesma altura | removida |
| R3 divisão das contas no modo privado | pendente | uma faixa lisa | removida |
| R1, R2 | aprovados (D2, D3) | iguais | iguais |

Question D4:
D4 — No modo privado, o que aparece no lugar dos gráficos?
Project: controle-de-despesas, branch main.
ELI10: ocultar valores hoje troca os números por pontos (money-text.tsx:12). Os gráficos novos continuariam mostrando que o saldo caiu ou qual conta tem mais dinheiro.
Stakes: o modo privado deixaria vazar o que promete esconder.
Recommendation: Neutralizar porque protege os valores e a tela não muda de formato ao tocar no olho.
Note: options differ in kind, not coverage — no completeness score.
Pros / cons:
Neutralizar: ✅ nada vaza ✅ layout não pula ❌ um estado visual a mais
Esconder: ✅ mais simples ❌ o conteúdo se desloca ao ligar o modo
Net: estabilidade da tela contra um pouco menos de código.
Header: Privacidade
Options:
A) Neutralizar (recommended)
Linha com barras de altura igual, só marcando hoje; divisão das contas vira faixa lisa. Esforço: humano ~1h, CC ~5min. Risco: baixo. Manutenção: um estado.
B) Esconder
Os dois gráficos somem enquanto o modo estiver ligado. Esforço: humano ~30min, CC ~3min. Risco: baixo. Manutenção: mínima.

State: approved
Actual answer: A) Neutralizar (resposta a D4)
Accepted scope: os dois estados neutros da coluna A, com teste de que as alturas não variam no modo privado.
History: nenhum.

### R4: como proteger o que já funciona nas telas (F4)
Finding: F4, CRITICAL, confidence 9/10, `src/features/transactions/components/transaction-item.tsx`, revisão principal.
Plan baseline: o plano só prevê testes do cálculo diário.
Runtime evidence: `npm test` passa com 38 testes em 9 suítes, nenhuma de componente. `@testing-library/react-native` já está nas dependências.
Comparison grid:

| Choice | Current | A | B |
|---|---|---|---|
| R4 marcar como pago, trocar mês, ocultar valores, aviso de atraso | sem teste, pendente | testes de componente antes de redesenhar | roteiro manual |
| R1, R2, R3 testes | aprovados (D2 a D4) | iguais | iguais |

Question D5:
D5 — Como garantir que o redesign não quebre o que já funciona?
Project: controle-de-despesas, branch main.
ELI10: o redesign reescreve as telas, e hoje nenhum teste olha para elas. Quatro comportamentos precisam continuar iguais: marcar como pago, trocar de mês, ocultar valores e avisar contas atrasadas.
Stakes: um botão pode parar de funcionar sem ninguém perceber.
Recommendation: Testes antes porque eles descrevem o comportamento atual e denunciam qualquer quebra durante a troca.
Completeness: Testes antes 9/10, Roteiro manual 4/10.
Pros / cons:
Testes antes: ✅ roda sozinho na CI ✅ protege mudanças futuras ❌ alguns minutos a mais
Roteiro manual: ✅ nada a escrever agora ❌ depende de alguém lembrar de conferir
Net: um pouco de trabalho agora contra conferência manual a cada mudança.
Header: Regressão
Options:
A) Testes antes (recommended)
Testes de componente para os quatro comportamentos, escritos e passando antes do redesign; continuam passando depois. Esforço: humano ~4h, CC ~15min. Risco: baixo. Manutenção: ajustar se o texto visível mudar.
B) Roteiro manual
Lista dos quatro comportamentos para conferir no aparelho após cada etapa. Esforço: humano ~20min por etapa, CC ~2min. Risco: médio. Manutenção: repetir sempre.

State: approved
Actual answer: A) Testes antes (resposta a D5)
Accepted scope: testes de componente para marcar como pago, trocar mês, ocultar valores e aviso de atraso, antes da etapa 1.
History: nenhum.

### R5: fatura do cartão em "Vence a seguir" (F5)
Finding: F5, INFORMATIONAL, confidence 9/10, `src/features/transactions/utils/summary.ts:33`, revisão principal.
Plan baseline: "Vence a seguir" lista pendências; faturas não citadas.
Runtime evidence: pendências excluem contas-cartão (`summary.ts:33`), então nem a lista nem a previsão consideram a fatura enquanto ela não for lançada como transferência.
Comparison grid:

| Choice | Current | A | B | C |
|---|---|---|---|---|
| R5 fatura na lista e na previsão | não entra, pendente | anotar em TODOS.md | não anotar | incluir neste redesign |
| R1 a R4 | aprovados | iguais | iguais | iguais |

Question D6:
D6 — A fatura do cartão deve entrar em "Vence a seguir" agora?
Project: controle-de-despesas, branch main.
ELI10: compras no cartão não contam como pendência (summary.ts:33). A fatura, que costuma ser uma das maiores contas, não vai aparecer na lista nova nem no "Fecha o mês com".
Stakes: a previsão pode parecer mais otimista que a realidade, como já acontece hoje.
Recommendation: Anotar porque muda a regra de previsão, o que é uma funcionalidade e não parte do visual.
Note: options differ in kind, not coverage — no completeness score.
Pros / cons:
Anotar: ✅ redesign continua só visual ❌ a limitação continua por enquanto
Ignorar: ✅ nenhum trabalho ❌ a ideia se perde
Fazer agora: ✅ previsão mais fiel ❌ muda cálculo existente no meio do redesign
Net: redesign focado contra uma previsão mais completa já.
Header: Fatura
Options:
A) Anotar no TODOS.md (recommended)
Registra para depois; o redesign mantém a regra atual. Esforço: CC ~2min. Risco: nenhum novo.
B) Ignorar
Não registra. Esforço: zero. Risco: esquecimento.
C) Fazer agora
Fatura em aberto entra na lista e na previsão, com testes. Esforço: humano ~1d, CC ~30min. Risco: médio, pois pode contar em dobro um pagamento já lançado.

State: approved
Actual answer: A) Anotar no TODOS.md (resposta a D6)
Accepted scope: item registrado em `TODOS.md`; a regra de previsão não muda neste redesign.
History: nenhum.

Approval readiness: PASS. R1 (D2), R2 (D3), R3 (D4), R4 (D5), R5 (D6); estrutura em D1.

## Achados por seção

### Arquitetura
- [CRITICAL] (9/10) `balances.ts:12`: F1, saldo diário sem regra. Aceito (D2).
- [CRITICAL] (9/10) `summary.ts:26`: F2, outros meses sem regra. Aceito (D3).
- [CRITICAL] (9/10) `money-text.tsx:12`: F3, gráficos revelam valores. Aceito (D4).

`ScreenHeader` é a única superfície pública nova. Forma escolhida: componente só de apresentação em `shared`, que recebe título, frase, valor e filhos. Alternativa descartada: cabeçalho configurado por rota no navegador, que espalharia dados das features pelo layout. Valores chegam como `MoneyText`, passados pela tela, porque `shared` não importa features.

### Qualidade de código
- [INFORMATIONAL] (9/10) `src/shared/theme/index.ts`: F6, com Archivo cada peso precisa do seu `fontFamily`; há 12 linhas com `fontWeight` em 9 arquivos fora do tema, além dos tokens. Se a fonte não carregar, usar a do sistema sem travar a abertura. Coberto pela aprovação da fonte.
- [INFORMATIONAL] (9/10) `progress-bar.tsx`: F7, a paleta nova não tem a cor de atenção. Manter os três estados atuais (abaixo de 80%, de 80% a 99%, 100% ou mais); só o primeiro passa para Ação.
- [INFORMATIONAL] (8/10) `accounts.tsx`: F8, a barra de divisão usa só contas com saldo positivo, fora cartões, e some com menos de duas. `StatusBar` (`app/_layout.tsx:15`) precisa ficar clara sobre o cabeçalho azul.

### Testes
Gaps: G1 cálculo diário; G2 três estados de mês; G3 gráficos no modo privado; G4 os quatro comportamentos atuais (CRITICAL, D5).

```
CODE PATHS                                   USER FLOWS
[+] utils/daily-balance                      [+] Resumo
  ├── [GAP] hoje = balanceCents                ├── [GAP] trocar mês
  ├── [GAP] passado reconstruído               ├── [GAP] marcar como pago
  ├── [GAP] futuro e atrasadas = forecast      ├── [GAP] aviso de atraso
  ├── [GAP] hoje é o último dia do mês         └── [GAP] ocultar valores
  ├── [GAP] mês passado / mês futuro         [+] Estados vazios
  └── [GAP] sem contas, saldo negativo         └── [GAP] sem contas / sem orçamento
[+] linha do mês e divisão das contas
  └── [GAP] modo privado não varia alturas
```

Cobertura hoje: 0 desses caminhos. Nenhum teste existente fica obsoleto.

### Desempenho
Nenhum problema. O saldo diário deve ser calculado em uma passada sobre os lançamentos já carregados, com `useMemo`.

## O que já existe
`summarizeMonth` (saldo, previsão, atrasos), `accountBalanceCents`, `computeBudgetProgress`, `useMonthStore`, `MoneyText` e `@testing-library/react-native`. Nada disso é reescrito.

## NOT in scope
- Fatura na previsão: registrada em `TODOS.md` (D6).
- Tema escuro, ícones de categoria e campo de data: fora desde a proposta.
- Cabeçalho que encolhe ao rolar: não foi pedido; avaliar após testar no aparelho.

## Modos de falha
| Caminho | Falha | Proteção | O usuário vê |
|---|---|---|---|
| saldo diário | diverge do saldo | teste G1 | número incoerente |
| fonte | não carrega | fonte do sistema (F6) | app com outra fonte |
| tabs | área segura cobre a barra | conferir no aparelho | barra cortada |
| cabeçalho | valor grande estoura a largura | reduzir a fonte para caber | número menor |

Nenhuma falha crítica silenciosa.

## Paralelização
Implementação sequencial: as etapas dependem do tema e dos componentes compartilhados. Um único PR.

## Implementation Tasks
Estimativas aproximadas.

- [x] **T1 (P1, humano ~4h / CC ~15min)**: testes dos quatro comportamentos atuais, antes de mudar telas. Origem: G4, D5. Verificar: `npm test`.
- [x] **T2 (P1, humano ~1d / CC ~30min)**: tema, Archivo e componentes base. Origem: F6, F7. Verificar: `npm test`, `npm run lint`, `npm run typecheck`.
- [x] **T3 (P1, humano ~3h / CC ~15min)**: cálculo do saldo diário com testes. Origem: F1, F2. Verificar: `npm test`.
- [x] **T4 (P1, humano ~1d / CC ~30min)**: `ScreenHeader`, `MonthSelector` em divisórias, barra de tabs e barra de status. Origem: D1, F8. Verificar: no aparelho, com tela pequena.
- [x] **T5 (P1, humano ~1d / CC ~30min)**: Resumo com linha do mês e "Vence a seguir". Origem: F2, F3. Verificar: três meses e modo privado.
- [ ] **T6 (P2, humano ~1d / CC ~40min)**: demais telas e formulários. Origem: F7, F8. Verificar: roteiro no aparelho.
- [ ] **T7 (P2, humano ~15min / CC ~3min)**: atualizar README e o design system "Controle de Despesas". Origem: README, seção Design system.

## Verificação das premissas
| premise | claim | file:line receipt | verdict |
|---|---|---|---|
| P1 | saldo soma todo pago | balances.ts:12 | confirmada |
| P2 | saldo não depende do mês | summary.ts:26 | confirmada |
| P3 | cartões fora das pendências | summary.ts:33 | confirmada |
| P4 | modo privado só troca texto | money-text.tsx:12 | confirmada |
| P5 | Archivo tem algarismos tabulares | sem fonte no repositório | unverified |
| P6 | `@expo-google-fonts/archivo` instala neste SDK | pacote não instalado | unverified |

unverified=2

Atualização na implementação: P5 e P6 confirmadas (a Archivo tem `tnum`; instalou no SDK 58).

REALITY: premise-table finding 2 premissas não verificadas docs/plans/redesign-visual.md:34
REALITY: already-done pass origin/main sem commits novos docs/plans/redesign-visual.md:1
REALITY: surface-check pass expo CLI 58.1.23 e scripts conferidos package.json:5
REALITY: binding-decisions pass nenhuma decisão anterior registrada docs/plans/redesign-visual.md:1
REALITY: numbers pass 38 testes e 12 linhas medidos; esforço e ~30 arquivos estimados docs/plans/redesign-visual.md:1
REALITY: deferred-asks pass sem issue vinculada docs/plans/redesign-visual.md:1
REALITY: pr-count pass um PR docs/plans/redesign-visual.md:1

## Completion summary
- Step 0: Scope Challenge: scope accepted as-is
- Reality rows: 7/7 (`PLAN_REALITY` complete), 2 unverified premises
- Architecture Review: 3 issues found
- Code Quality Review: 3 issues found
- Test Review: diagram produced, 4 gaps identified
- Performance Review: 0 issues found
- NOT in scope: written
- What already exists: written
- TODOS.md updates: 1 item proposed to user
- Failure modes: 0 critical gaps flagged
- Unresolved decisions: 0 in this review
- Outside voice: unavailable (Codex não instalado; subagente não iniciado porque não foi pedido)
- Parallelization: 1 lane, sequential
- Lake Score: 0/1

## Decisões de design

- **D7 e cor:** sem amarelo; paleta Azul-noite (respostas do usuário no chat).
- **D8, primeiro uso:** cabeçalho "Comece cadastrando uma conta", botão "Cadastrar conta", sem gráfico.
- **D9, carregando:** skeleton no valor, gráfico e linhas, do tamanho do conteúdo; pulso suave, parado quando o sistema pede menos movimento.
- **D10, erro de leitura:** "Não foi possível ler seus dados" e "Tentar de novo", no lugar do conteúdo.
- **D11, formulários:** topo Noite com tipo e valor grande; contas e categorias com o mesmo padrão de topo. O lançamento rápido continua, logo abaixo do topo, e nenhum campo é removido.
- **D12, acessibilidade:** toque de pelo menos 44 pontos; cabeçalho quebra linha com fonte ampliada, sem cortar.

### Estados
| Área | Carregando | Vazio | Erro | Normal | Parcial |
|---|---|---|---|---|---|
| Resumo | skeleton | D8 | D10 | saldo, linha, vencimentos | sem pendências: "Nada vence até o fim do mês" |
| Lançamentos | skeleton | texto atual com ação | D10 | lista | filtro sem resultado: texto atual |
| Contas | skeleton | texto atual com ação | D10 | total e lista | menos de duas contas: sem barra |
| Orçamentos | skeleton | "Defina um orçamento" | D10 | restante e barras | estouro: etiqueta de alerta |
| Relatórios | skeleton | "Sem dados neste mês" | D10 | resultado e categorias | só receita ou só despesa |

### Jornada
| Passo | A pessoa faz | Quer sentir | O plano apoia com |
|---|---|---|---|
| 1 | abre o app | saber onde está | saldo no topo |
| 2 | olha o mês | previsibilidade | linha e fechamento |
| 3 | vê o que vence | controle | "Vence a seguir" |
| 4 | registra um gasto | rapidez | valor em destaque e lançamento rápido |

### Tarefas de design
- [ ] **D-T1 (P1, humano ~3h / CC ~15min)**: skeleton e erro de leitura. Origem: D9, D10. Verificar: testes dos dois estados.
- [x] **D-T2 (P1, humano ~1h / CC ~5min)**: primeiro uso do Resumo. Origem: D8. Verificar: teste sem contas.
- [ ] **D-T3 (P2, humano ~4h / CC ~20min)**: formulários com valor em destaque. Origem: D11. Verificar: criar e editar no aparelho.
- [ ] **D-T4 (P2, humano ~2h / CC ~10min)**: áreas de toque e fonte ampliada. Origem: D12. Verificar: aparelho com fonte grande.

## Design Review Completion Summary

Foco escolhido: as quatro lacunas. Vozes externas: não executadas. Imagens novas: não geradas (mockups HTML do projeto).

| Passada | Antes | Depois |
|---|---|---|
| 1 Arquitetura de informação | 8 | 8 |
| 2 Estados | 4 | 9 |
| 3 Jornada | 7 | 8 |
| 4 Risco de genérico | 7 | 8 |
| 5 Sistema de design (sem DESIGN.md) | 6 | 8 |
| 6 Responsivo e acessibilidade | 5 | 8 |
| 7 Decisões | 7 resolvidas | 0 adiadas |

Nota geral (menor das seis): 4 → 8. Sem decisões pendentes. Nenhum TODO novo.

## GSTACK REVIEW REPORT

| Review | Trigger | Why | Runs | Status | Findings |
|--------|---------|-----|------|--------|----------|
| CEO Review | `/plan-ceo-review` | Scope & strategy | 0 | not run | none |
| Outside Review | Codex, plan review | Independent 2nd opinion | 0 | unavailable | none |
| Eng Review | `/plan-eng-review` | Architecture & tests (required) | 1 | ISSUES OPEN | 10 issues, 0 critical gaps |
| Design Review | `/plan-design-review` | UI/UX gaps | 1 | CLEAR | score: 4/10 → 8/10, 7 decisions |
| DX Review | `/plan-devex-review` | Developer experience gaps | 0 | not run | none |

- **OUTSIDE COVERAGE:** Codex, plan-review: unavailable (não instalado). Design: vozes externas não executadas.
- **VERDICT:** Design CLEAR. Achados de engenharia mapeados em tarefas, a implementar. Skeleton, erro e formulários entraram depois da revisão de engenharia. eng review required

NO UNRESOLVED DECISIONS
