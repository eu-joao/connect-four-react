# Connect Four React

Lig 4 para navegador, com dois jogadores em dispositivos distintos na mesma rede local.

Uma pessoa hospeda o servidor na própria máquina. A outra entra pelo link, pelo QR code ou pelo código da sala. Não é preciso conta nem banco de dados.

Quem vai mexer no código encontra o mapa do projeto na [documentação em `docs/`](docs/), que também registra o uso de agentes de IA na construção do projeto.

## Pré-requisitos

- Node.js 22 ou superior
- npm

## Instalação

```bash
git clone git@github.com:eu-joao/connect-four-react.git
cd connect-four-react
npm ci
```

## Como rodar

```bash
npm run dev:all
```

Esse comando sobe o cliente e o servidor juntos:

- cliente em `http://localhost:5173`
- servidor em `http://localhost:3001`, com rota de saúde em `/health`

Para outro dispositivo acessar, use o endereço da rede local que o servidor imprime no terminal ao iniciar. O Vite já escuta na rede, então o endereço é algo como `http://192.168.0.110:5173`.

Também dá para rodar em dois terminais separados: `npm run dev` para o cliente e `npm run dev:server` para o servidor.

## Como jogar

1. Uma pessoa abre o endereço e cria uma sala. Ela recebe a cor vermelha.
2. Ela compartilha o link, o QR code ou o código de 4 letras da sala.
3. A outra pessoa entra pelo QR code, pelo link ou digitando o código. Ela recebe a cor azul.
4. O vermelho começa. Cada jogador clica ou toca em uma coluna para soltar a ficha.
5. Vence quem alinhar 4 fichas na horizontal, na vertical ou na diagonal. Se o tabuleiro encher sem vencedor, a partida empata.
6. O placar fica na sala e continua na revanche. Na revanche, as cores trocam e quem começa é o novo vermelho.

Durante a partida, cada jogador pode desistir. Se alguém cair, a partida pausa: a pessoa pode voltar pelo mesmo link e continuar de onde parou, ou o adversário pode encerrar e receber a vitória.

## Verificações

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Releases

As versões e o changelog são gerados automaticamente pelo [release-please](https://github.com/googleapis/release-please) a partir dos commits na `main`.

- A versão do projeto fica em `version.txt`.
- O histórico de mudanças fica em `CHANGELOG.md`.
- A automação abre um PR de release. Ao fazer o merge, ela cria a tag e o GitHub Release.
- Os commits seguem Conventional Commits. `feat`, `fix` e `docs` aparecem no changelog nas seções Adicionado, Corrigido e Documentação.
- As regras ficam em `release-please-config.json`. A primeira release será `0.1.0`.

## Estrutura

- `src/` — interface React
- `server/` — servidor Node com Express e Socket.IO
- `shared/` — motor de regras e tipos do protocolo, usados por cliente e servidor

## Limitações conhecidas

- As salas ficam em memória. Se o servidor reiniciar, as partidas e os placares em andamento se perdem.
- Os dois dispositivos precisam estar na mesma rede local.
- Uma pessoa precisa manter o servidor rodando na própria máquina.
- Não há contas, ranking, chat nem espectadores.

## Problemas comuns

- **O outro dispositivo não abre a página:** confirme que os dois estão na mesma rede Wi-Fi e use o endereço `192.168...` impresso no terminal, não `localhost`.
- **A página abre, mas o jogo não conecta:** libere as portas `5173` e `3001` no firewall da máquina que hospeda o servidor.
- **Não consigo copiar o link:** em HTTP na rede local, o navegador pode bloquear a cópia automática. Selecione o texto do link e copie manualmente.
- **O terminal diz que a porta 3001 já está em uso:** outra cópia do servidor ainda está aberta. Encerre o `npm run dev:all` anterior com Ctrl+C no terminal dele e rode o comando de novo. Enquanto a outra cópia estiver aberta, use o endereço dela (`http://localhost:5173`) em vez de abrir outra.
