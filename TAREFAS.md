# Planejamento e tarefas — Connect Four web

O jogo web precisa colocar dois jogadores humanos na mesma partida, cada um em um dispositivo, com entrega até 14/12/2026.

## Contexto e resultado esperado

O repositório `connect-four-react` implementa o Lig 4 para navegador. Uma pessoa hospeda o servidor na própria máquina, e a outra entra pelo endereço da rede local usando um código ou link.

Ao final, duas pessoas devem conseguir:

- criar e entrar em uma sala;
- jogar uma partida completa, com turnos alternados;
- ver o vencedor ou o empate;
- ver o placar compartilhado da sala;
- pedir revanche sem perder o placar;
- continuar a partida depois de uma queda de conexão.

## Análise do enunciado

O texto do projeto pede uma implementação web, com dois usuários humanos em dispositivos distintos. Também exige reconhecimento do fim da partida, indicação do vencedor e placar de vitórias.

O enunciado não pede contas, matchmaking público, chat, espectadores, ranking permanente ou publicação na internet. Esses itens ficam fora do escopo para proteger o prazo.

A partida em rede local exige quatro coisas que o texto não detalha: servidor, entrada em sala, sincronização de estado e tratamento de queda de conexão. Elas entram nas tarefas abaixo.

## Decisões fechadas

| Tema | Decisão |
| --- | --- |
| Interface | React com Vite e TypeScript. |
| Servidor | Node com Express e Socket.IO, no mesmo repositório. |
| Estado | Salas em memória, sem banco de dados. |
| Rede | Mesma rede local; uma pessoa hospeda. |
| Entrada | Código de sala e link compartilhável. |
| Cores | Anfitrião vermelho; convidado azul. |
| Início | Anfitrião começa. Na revanche, cores e saída alternam. |
| Placar | Compartilhado por sala, sem conta de jogador. |
| Queda | Partida pausa; jogador pode voltar pelo mesmo link. O outro pode encerrar por desistência. |
| Visual | Limpo e responsivo, em português. |
| Testes | Regras, servidor, componentes e fluxo principal com dois navegadores. |

## Contrato de regras

As duas tasklists usam os mesmos casos de regra. O motor do projeto Vue deve passar pelos mesmos testes. A linha 0 é o topo do tabuleiro; a ficha ocupa a maior linha vazia da coluna escolhida.

| Caso | Regra |
| --- | --- |
| R1 | O tabuleiro começa vazio, com 7 colunas e 6 linhas. |
| R2 | Uma ficha solta na coluna vazia ocupa a linha de baixo. |
| R3 | Outra ficha na mesma coluna ocupa a linha livre acima. |
| R4 | Jogada em coluna cheia é recusada. |
| R5 | Quatro fichas iguais na horizontal vencem. |
| R6 | Quatro fichas iguais na vertical vencem. |
| R7 | Quatro fichas iguais na diagonal sobem da esquerda para a direita. |
| R8 | Quatro fichas iguais na diagonal sobem da direita para a esquerda. |
| R9 | Três fichas alinhadas não vencem. |
| R10 | Tabuleiro cheio sem vencedor termina em empate. |
| R11 | Vitória na última jogada vale mais que empate. |
| R12 | Jogadas alternam entre vermelho e azul, e só o jogador da vez pode jogar. |

## Arquitetura

```mermaid
flowchart LR
    H[Navegador do anfitrião] -->|HTTP e Socket.IO| S[Servidor Node]
    G[Navegador do convidado] -->|HTTP e Socket.IO| S
    S --> R[Salas em memória]
```

O servidor é a autoridade da partida. Ele valida turno, coluna, vitória e placar. O cliente só envia a intenção de jogar e renderiza o estado recebido.

Estrutura sugerida:

```text
src/        interface React
server/     servidor Node e Socket.IO
shared/     motor de regras e tipos do protocolo
tests/      testes com Vitest
e2e/        testes com Playwright
```

## Prioridades e hierarquia de issues

As prioridades usam os labels existentes no repositório:

- `P1`: importante e urgente; fazer agora.
- `P2`: importante, mas não urgente; planejar.
- `P3`: urgente, mas não importante; delegar.
- `P4`: nem importante nem urgente; reconsiderar ou eliminar.

Não há calendário fixo. A ordem de execução segue as fases e as prioridades.

Cada fase vira uma issue pai. Cada tarefa vira uma subissue da fase. A fase só fecha quando as subissues `P1` estiverem concluídas; as `P2` e `P3` podem ficar para depois.

| Issue pai | Subissues |
| --- | --- |
| Fase 0 — Fundação | WEB-01 a WEB-03 |
| Fase 1 — Motor e protocolo | WEB-04 e WEB-05 |
| Fase 2 — Salas e servidor | WEB-06 a WEB-11 |
| Fase 3 — Interface | WEB-12 a WEB-16 |
| Fase 4 — Testes e entrega | WEB-17 a WEB-22 |

As issues pai são de acompanhamento. O trabalho executável fica nas subissues, que recebem a prioridade e os labels de tipo aplicáveis.

## Tarefas

### Fase 0 — Fundação

- [x] **WEB-01 — Criar a base React com Vite e TypeScript** `P1`
  - Entrega: projeto React com Vite, TypeScript estrito, ESLint, Prettier e scripts de desenvolvimento.
  - Aceite: `npm run dev` abre a página inicial; `npm run lint` e `npm run typecheck` passam.
  - Depende: nada.

- [x] **WEB-02 — Criar o servidor Node com Socket.IO** `P1`
  - Entrega: servidor Express com Socket.IO, rota de saúde e script para rodar junto com o cliente.
  - Aceite: o servidor sobe, responde à rota de saúde e imprime os endereços da rede local.
  - Depende: WEB-01.

- [x] **WEB-03 — Configurar testes automatizados** `P1`
  - Entrega: Vitest configurado para o motor e para o servidor, com um teste de exemplo.
  - Aceite: `npm test` executa e passa; a configuração não depende da interface.
  - Depende: WEB-01.

### Fase 1 — Motor e protocolo

- [x] **WEB-04 — Implementar o motor de regras** `P1` `enhancement`
  - Entrega: funções para criar tabuleiro, soltar ficha, listar jogadas válidas, detectar vitória e detectar empate.
  - Aceite: os casos R1 a R12 passam em testes unitários, incluindo vitória nas quatro direções e vitória na última jogada.
  - Depende: WEB-03.

- [x] **WEB-05 — Definir os tipos e eventos do protocolo** `P1` `enhancement`
  - Entrega: tipos compartilhados para sala, jogador, estado da partida, jogada, revanche e erros.
  - Aceite: cliente e servidor importam os mesmos tipos; não há `any` nas mensagens do protocolo.
  - Depende: WEB-04.

### Fase 2 — Salas e servidor

- [x] **WEB-06 — Criar e entrar em sala** `P1` `enhancement`
  - Entrega: criação de sala com código curto, entrada do segundo jogador e transmissão do estado.
  - Aceite: o anfitrião recebe um código; o convidado entra com esse código; sala cheia e código inválido mostram erro claro.
  - Depende: WEB-05.

- [x] **WEB-07 — Validar jogadas no servidor** `P1` `enhancement`
  - Entrega: processamento de jogadas com validação de turno, coluna e estado da partida.
  - Aceite: jogada fora do turno, coluna cheia e coluna inexistente são recusadas; o tabuleiro e o turno só mudam quando a jogada é válida.
  - Depende: WEB-06.

- [x] **WEB-08 — Detectar fim de partida e atualizar o placar** `P1` `enhancement`
  - Entrega: verificação de vitória e empate após cada jogada, com incremento de placar e envio do resultado aos dois jogadores.
  - Aceite: o vencedor e a linha vencedora aparecem para os dois; o empate não incrementa placar; o placar não conta duas vezes.
  - Depende: WEB-07.

- [x] **WEB-09 — Implementar revanche com troca de cores** `P1` `enhancement`
  - Entrega: pedido de revanche dos dois jogadores, reinício do tabuleiro e troca de cores e de jogador inicial.
  - Aceite: a revanche só começa quando os dois confirmam; o placar continua; a nova partida usa as cores invertidas.
  - Depende: WEB-08.

- [x] **WEB-10 — Tratar queda, pausa e desistência** `P1` `enhancement`
  - Entrega: identificação do jogador, pausa por desconexão, retorno pelo mesmo link e botão para encerrar por desistência.
  - Aceite: a partida pausa quando alguém cai; o jogador volta e retoma o estado; o adversário consegue encerrar e receber a vitória.
  - Depende: WEB-08.

- [x] **WEB-11 — Mostrar o endereço da rede e o link da sala** `P1` `enhancement`
  - Entrega: endereço da rede local no terminal e link com o código da sala na interface.
  - Aceite: o link funciona em outro dispositivo da mesma rede; a cópia funciona também quando a API de área de transferência não está disponível.
  - Depende: WEB-06.

### Fase 3 — Interface

- [x] **WEB-12 — Criar a tela inicial e a sala de espera** `P1` `enhancement`
  - Entrega: tela para criar sala, entrar com código, aguardar o adversário e compartilhar o link.
  - Aceite: os dois caminhos funcionam; a tela mostra o código e o estado de espera; erros de entrada são visíveis.
  - Depende: WEB-06.

- [x] **WEB-13 — Construir o tabuleiro e o fluxo de jogadas** `P1` `enhancement`
  - Entrega: tabuleiro 7x6 responsivo, indicador de turno, seleção de coluna e bloqueio de colunas cheias.
  - Aceite: clicar ou tocar em uma coluna solta a ficha na posição correta; o tabuleiro não aceita jogada fora do turno; funciona em tela pequena.
  - Depende: WEB-07 e WEB-12.

- [x] **WEB-14 — Mostrar resultado, placar e revanche** `P1` `enhancement`
  - Entrega: destaque da linha vencedora, aviso de vitória ou empate, placar dos dois jogadores e botão de revanche.
  - Aceite: os dois jogadores veem o mesmo resultado e o mesmo placar; o botão de revanche mostra quando falta a confirmação do outro.
  - Depende: WEB-08 e WEB-13.

- [x] **WEB-15 — Criar estados de conexão e erro** `P1` `enhancement`
  - Entrega: aviso de conexão perdida, tentativa de reconexão, mensagem de sala inexistente e erro de servidor indisponível.
  - Aceite: nenhum estado deixa a tela travada; o jogador entende o que aconteceu e o que fazer.
  - Depende: WEB-10 e WEB-13.

- [ ] **WEB-16 — Revisar acessibilidade e polimento visual** `P2` `accessibility`
  - Entrega: navegação por teclado, rótulos acessíveis, foco visível, contraste adequado e animação de queda.
  - Aceite: o jogo pode ser jogado sem mouse; leitores de tela anunciam turno e resultado; não há erros no console.
  - Depende: WEB-14.

### Fase 4 — Testes e entrega

- [x] **WEB-17 — Escrever testes de integração do servidor** `P1`
  - Entrega: testes com cliente Socket.IO cobrindo criação, entrada, jogada válida, jogada inválida, vitória, empate, revanche e reconexão.
  - Aceite: os testes rodam sem navegador e passam de forma repetível.
  - Depende: WEB-10.

- [ ] **WEB-18 — Escrever testes dos componentes principais** `P2`
  - Entrega: testes da tela inicial, do tabuleiro e do resultado com React Testing Library.
  - Aceite: os testes cobrem os estados de erro, espera, jogo e fim de partida.
  - Depende: WEB-14.

- [ ] **WEB-19 — Criar o teste de ponta a ponta com dois navegadores** `P2`
  - Entrega: teste Playwright com dois contextos, criando sala, jogando e verificando placar e revanche.
  - Aceite: o teste roda em um comando e reproduz o fluxo principal sem intervenção manual.
  - Depende: WEB-15.

- [x] **WEB-20 — Adicionar a verificação do projeto ao CI** `P1`
  - Entrega: job no GitHub Actions para instalar, verificar tipos, rodar lint, testes e build.
  - Aceite: o job passa em um pull request; o markdownlint existente continua funcionando; nenhum segredo é necessário.
  - Depende: WEB-17.

- [x] **WEB-21 — Escrever o README e validar em dois dispositivos** `P1` `documentation`
  - Entrega: instruções de instalação, execução, teste, rede local e limitações conhecidas; validação em dois aparelhos.
  - Aceite: outra pessoa consegue rodar seguindo o README; uma partida completa funciona em dois dispositivos na mesma rede.
  - Validação: partida conferida em celular e computador em 12/12/2026, registrada na issue #62.
  - Depende: WEB-20.

- [x] **WEB-22 — Gerar QR code para entrar na sala** `P3` `enhancement`
  - Entrega: QR code do link da sala na tela de espera.
  - Aceite: o código abre a sala correta em outro dispositivo.
  - Depende: WEB-11.

## Riscos

| Risco | Mitigação |
| --- | --- |
| Firewall ou rede isolam os dispositivos | Testar em dois aparelhos no primeiro dia e documentar a liberação da porta. |
| Área de transferência indisponível em HTTP na rede local | Mostrar o link em texto e oferecer cópia com alternativa. |
| Reconexão aumentar o escopo | Usar token simples em memória e testar o fluxo manualmente antes de automatizar. |
| Servidor reiniciar e perder salas | Aceitar como limitação da entrega e registrar no README. |
| Prazo curto | Entregar todas as tarefas `P1` antes de começar qualquer `P2`. |
| Layout quebrar em telas pequenas | Testar em largura de 360 px e em um aparelho real. |

## Definition of Done

A entrega termina quando:

- todas as tarefas `P1` estiverem concluídas;
- `npm run lint`, `npm run typecheck`, `npm test` e `npm run build` passarem;
- uma partida completa funcionar em dois dispositivos na mesma rede;
- vitória, empate, placar e revanche estiverem validados;
- queda e retorno estiverem validados;
- o README explicar como rodar e jogar;
- não houver erros no console durante o fluxo principal.

## Estado da entrega

Em 12/12/2026, todas as tarefas `P1` estão concluídas. As verificações `npm run lint`, `npm run typecheck`, `npm test` e `npm run build` passam; o `npm test` executou 109 testes. A validação em dois dispositivos foi registrada na issue #62.

Continuam abertas, sem bloquear a entrega:

- #34 (WEB-16): revisar acessibilidade e polimento visual.
- #36 (WEB-18): escrever testes dos componentes principais.
- #37 (WEB-19): criar o teste de ponta a ponta com dois navegadores.
- #62: concluir a migração da interface para Tailwind CSS e shadcn/ui. A configuração e o tabuleiro já usam Tailwind; as telas ainda mantêm estilos inline.

## Conversão para issues

O template de issue e o template de pull request já estão iguais aos do repositório `devops`. As issues usam apenas os labels existentes:

- Prioridade: `P1`, `P2`, `P3` ou `P4`.
- Tipo: use os labels disponíveis que se aplicarem, como `enhancement`, `documentation`, `accessibility` ou `bug`.
- Também é possível usar `good first issue` ou `help wanted` quando fizer sentido.
- Quando nenhum label de tipo se aplicar, use apenas a prioridade. Não crie labels que não existam, como `feature`, `test` ou `chore`.

Crie uma issue pai para cada fase:

1. Fase 0 — Fundação.
2. Fase 1 — Motor e protocolo.
3. Fase 2 — Salas e servidor.
4. Fase 3 — Interface.
5. Fase 4 — Testes e entrega.

Depois, crie cada tarefa como subissue da fase correspondente. O título leva o identificador, por exemplo `WEB-04 — Implementar o motor de regras`. Use `gh issue create --parent <número da fase>` ou o botão de subissue do GitHub.

Preencha o corpo com as seções do template: Descrição, Escopo, Critérios de aceite, Validação e Anexos. Crie primeiro as issues pai e as subissues `P1`. As subissues `P2` e `P3` ficam para depois da entrega.
