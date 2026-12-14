# Arquitetura

O jogo destina-se a duas pessoas em dois dispositivos situados na mesma rede local. Um dos jogadores hospeda o servidor na própria máquina, e o outro ingressa pelo link, pelo QR code ou pelo código da sala. As salas permanecem somente na memória do servidor; portanto, não há contas nem banco de dados.

## Como uma sala e uma jogada acontecem

O diagrama seguinte resume a sequência principal. Os passos abaixo detalham cada etapa, incluindo a revanche.

```mermaid
sequenceDiagram
    participant A as Jogador A (cliente)
    participant S as Servidor
    participant B as Jogador B (cliente)
    A->>S: create-room
    S-->>A: código da sala, cor vermelha e estado inicial
    B->>S: join-room com o código
    S-->>A: player-joined (azul)
    S-->>B: estado inicial e cor azul
    A->>S: make-move (coluna)
    S->>S: valida turno, coluna e pausa; aplica a jogada em shared/
    S-->>A: state-update com o novo estado
    S-->>B: state-update com o novo estado
```

1. Quem cria a sala recebe a cor vermelha, e quem ingressa em seguida recebe a cor azul. O servidor sorteia um código de quatro caracteres para identificar a sala.
2. Quando um jogador seleciona uma coluna, o cliente solicita a jogada ao servidor pelo Socket.IO.
3. O servidor verifica se a partida está pausada e se a jogada é válida: é o turno de quem solicitou a jogada, a coluna existe e não está cheia, e a partida ainda não terminou.
4. Se a jogada for válida, o servidor aplica a jogada no estado da sala e envia o estado completo e atualizado aos dois jogadores. É esse estado que o cliente apresenta na tela; portanto, o cliente não determina, por si só, o turno nem o vencedor.
5. Ao final da partida, um jogador pode solicitar revanche. Quando ambos solicitam, o servidor inverte as cores dos dois jogadores e inicia uma partida nova, mantendo o placar. Quem recebe o vermelho na revanche é quem começa.

O código da sala também é registrado na URL, no parâmetro `room`. Se a página for recarregada, o `App.tsx` lê esse código uma única vez no início e solicita a reconexão à sala.

## Quando um jogador se desconecta

Se um jogador se desconectar no meio da partida, o servidor pausa a sala e avisa o adversário. Enquanto a sala estiver pausada, o servidor recusa jogadas, revanches e desistências.

O jogador desconectado pode reconectar-se pelo mesmo link e continuar a partida, pois a reconexão ocupa a cor que ficou vaga. O jogador remanescente pode, alternativamente, encerrar a partida e receber a vitória.

## Onde fica cada parte

- `shared/` reúne o código utilizado em comum pelo cliente e pelo servidor: o tabuleiro de 6 linhas por 7 colunas, a detecção de vitória e de empate, o placar, a revanche e a desistência. Como esse código não depende da tela nem da rede, ele é testado isoladamente.
- `shared/protocol.ts` define todos os eventos do Socket.IO nos dois sentidos: o que o cliente solicita, o que o servidor responde e o que ele transmite para a sala. Quem alterar um evento deve verificar os dois lados e os testes do protocolo.
- `server/index.js` constitui o servidor: Express, servidor HTTP e Socket.IO em um único processo, com a rota `/health` para verificar se o servidor está em funcionamento. Ele mantém as salas em um mapa em memória e, ao iniciar, passa a escutar na porta 3001 (ou na porta indicada pela variável `PORT`) e imprime os endereços da rede local.
- `src/context/SocketContext.tsx` gerencia a conexão no cliente. Ele se conecta ao servidor (no endereço indicado pela variável `VITE_SERVER_URL` ou no mesmo anfitrião da página, na porta 3001), armazena as respostas e os avisos do servidor e disponibiliza essas informações às telas por meio do `useSocket`. Fora do provedor do contexto, o `useSocket` lança um erro.
- `src/App.tsx` seleciona a tela conforme o estado: sem sala, apresenta a tela inicial; com sala e sem adversário, apresenta a tela de espera; com o jogo iniciado, pausado ou encerrado, apresenta a partida. Não há biblioteca de rotas.
- `src/pages/` integra o contexto às telas, e `src/components/` apresenta as informações. A pasta `ui/` reúne os componentes visuais reutilizáveis.

## Um ponto de atenção

O servidor em execução utiliza o motor de `shared/`. O arquivo `server/game-logic.js` contém uma cópia de parte das mesmas funções, mas atualmente é importado somente pelo respectivo teste. Se uma regra for alterada, é necessário verificar esse arquivo e decidir se a cópia continua pertinente.

## Testes e publicação

O Vitest executa três projetos: o cliente em `jsdom`, o servidor e o código compartilhado em Node. A CI é executada em cada push e em cada pull request destinado à `main`, e também pode ser acionada manualmente. O título do PR, os commits e os arquivos Markdown são verificados por fluxos reutilizáveis do repositório `eu-joao/devops`. O release-please é executado a cada push na `main` e atualiza a versão, o `CHANGELOG.md` e o manifesto por meio do PR de release, sem edição manual desses arquivos.

## Limitações

Se o servidor for reiniciado, as salas, as partidas e os placares em andamento são perdidos. O código da sala não possui senha: ele apenas identifica a sala, de modo que qualquer pessoa que conheça o código e encontre uma cor vaga poderá ingressar. Os dois dispositivos devem estar na mesma rede local, e quem hospeda o servidor deve mantê-lo em execução; os problemas mais comuns de rede encontram-se descritos no [README](../README.md).
