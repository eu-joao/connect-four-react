# Arquitetura

O jogo é para duas pessoas em dois dispositivos na mesma rede local. Uma pessoa hospeda o servidor na própria máquina, e a outra entra pelo link, pelo QR code ou pelo código da sala. As salas ficam só na memória do servidor, então não há conta nem banco de dados.

## Como uma sala e uma jogada acontecem

1. Quem cria a sala recebe a cor vermelha, e quem entra em seguida recebe a cor azul. O servidor sorteia um código de quatro caracteres para identificar a sala.
2. Quando alguém toca em uma coluna, o cliente pede a jogada ao servidor pelo Socket.IO.
3. O servidor confere se a partida está pausada e se a jogada é válida: é a vez de quem pediu, a coluna existe e não está cheia, e a partida ainda não terminou.
4. Se a jogada for válida, o servidor aplica a jogada no estado da sala e envia o estado inteiro atualizado para os dois jogadores. É esse estado que o cliente mostra na tela, então o cliente não decide o turno nem o vencedor sozinho.
5. No fim da partida, um jogador pode pedir revanche. Quando os dois pedem, o servidor troca as cores dos dois e começa uma partida nova, mantendo o placar. Quem recebe o vermelho na revanche é quem começa.

O código da sala também fica na URL, no parâmetro `room`. Se a página recarregar, o `App.tsx` lê esse código uma vez no início e pede para reconectar à sala.

## Quando alguém cai

Se um jogador desconecta no meio da partida, o servidor pausa a sala e avisa o adversário. Enquanto a sala está pausada, o servidor recusa jogadas, revanches e desistências.

A pessoa que caiu pode voltar pelo mesmo link e continuar de onde parou, porque a reconexão ocupa a cor que ficou vaga. Quem ficou pode, em vez disso, encerrar a partida e receber a vitória.

## Onde fica cada parte

- `shared/` guarda o que o cliente e o servidor usam em comum: o tabuleiro de 6 linhas por 7 colunas, a detecção de vitória e empate, o placar, a revanche e a desistência. Como esse código não depende da tela nem da rede, ele é testado sozinho.
- `shared/protocol.ts` define todos os eventos do Socket.IO nos dois sentidos: o que o cliente pede, o que o servidor responde e o que ele transmite para a sala. Quem altera um evento precisa conferir os dois lados e os testes do protocolo.
- `server/index.js` é o servidor: Express, servidor HTTP e Socket.IO no mesmo processo, com a rota `/health` para conferir se está de pé. Ele guarda as salas num mapa em memória e, ao iniciar, escuta na porta 3001 (ou na porta da variável `PORT`) e imprime os endereços da rede local.
- `src/context/SocketContext.tsx` é o dono da conexão no cliente. Ele conecta no servidor (no endereço da variável `VITE_SERVER_URL` ou no mesmo anfitrião da página, na porta 3001), guarda as respostas e os avisos do servidor e entrega tudo às telas pelo `useSocket`. Sem o provedor do contexto, o `useSocket` lança um erro.
- `src/App.tsx` escolhe a tela pelo estado: sem sala, mostra a inicial; com sala e sem adversário, mostra a espera; com o jogo começado, pausado ou encerrado, mostra a partida. Não há biblioteca de rotas.
- `src/pages/` liga o contexto às telas, e `src/components/` mostra as informações. A pasta `ui/` guarda os componentes visuais reutilizáveis.

## Um ponto de atenção

O servidor em execução usa o motor de `shared/`. O arquivo `server/game-logic.js` tem uma cópia de parte das mesmas funções, mas hoje só é importado pelo teste dele. Se uma regra mudar, é preciso conferir esse arquivo e decidir se a cópia continua fazendo sentido.

## Testes e publicação

O Vitest roda três projetos: o cliente em `jsdom`, o servidor e o código compartilhado em Node. A CI roda em todo push e pull request para a `main` e também pode ser disparada na mão; título do PR, commits e arquivos Markdown são conferidos por fluxos reutilizáveis do repositório `eu-joao/devops`. O release-please roda a cada push na `main` e atualiza a versão, o `CHANGELOG.md` e o manifesto pelo PR de release, sem edição manual desses arquivos.

## Limitações

Se o servidor reiniciar, as salas, as partidas e os placares em andamento se perdem. O código da sala não tem senha: ele só identifica a sala, então quem souber o código e encontrar uma cor vaga consegue entrar. Os dois dispositivos precisam estar na mesma rede local, e a pessoa que hospeda precisa manter o servidor rodando; os problemas mais comuns de rede estão no [README](../README.md).
