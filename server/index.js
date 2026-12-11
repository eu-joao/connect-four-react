import express from 'express'
import { createServer as createHttpServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import { networkInterfaces } from 'os'
import { pathToFileURL } from 'url'

// Função para obter IPs da rede local
function getLocalIPs() {
  const nets = networkInterfaces()
  const ips = []
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        ips.push(net.address)
      }
    }
  }
  return ips
}

// Gera código curto de sala (4 caracteres alfanuméricos)
function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

// Cria estado inicial do jogo
function createGameState() {
  return {
    board: Array(6).fill(null).map(() => Array(7).fill(null)),
    currentPlayer: 'red',
    winner: null,
    winningLine: null,
    isDraw: false,
    scores: { red: 0, blue: 0 },
    rematchRequested: { red: false, blue: false }
  }
}

// Valida jogada
function isValidMove(board, col) {
  return col >= 0 && col < 7 && board[0][col] === null
}

// Aplica jogada no tabuleiro
function dropDisc(board, col, player) {
  for (let row = 5; row >= 0; row--) {
    if (board[row][col] === null) {
      board[row][col] = player
      return row
    }
  }
  return -1
}

// Verifica vitória
function checkWin(board, row, col, player) {
  const directions = [
    [0, 1],   // horizontal
    [1, 0],   // vertical
    [1, 1],   // diagonal \
    [1, -1]   // diagonal /
  ]

  for (const [dr, dc] of directions) {
    let count = 1
    const line = [{ row, col }]

    // Verifica em uma direção
    for (let i = 1; i < 4; i++) {
      const r = row + dr * i
      const c = col + dc * i
      if (r >= 0 && r < 6 && c >= 0 && c < 7 && board[r][c] === player) {
        count++
        line.push({ row: r, col: c })
      } else break
    }

    // Verifica na direção oposta
    for (let i = 1; i < 4; i++) {
      const r = row - dr * i
      const c = col - dc * i
      if (r >= 0 && r < 6 && c >= 0 && c < 7 && board[r][c] === player) {
        count++
        line.unshift({ row: r, col: c })
      } else break
    }

    if (count >= 4) {
      return line.slice(0, 4)
    }
  }
  return null
}

// Verifica empate
function checkDraw(board) {
  return board[0].every(cell => cell !== null)
}

export function createGameServer() {
  const app = express()
  const httpServer = createHttpServer(app)
  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    }
  })

  app.use(cors())
  app.use(express.json())

  // Rota de saúde
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
  })

  // Armazenamento em memória das salas
  const rooms = new Map()

  // Socket.IO connection handling
  io.on('connection', (socket) => {
    console.log(`Cliente conectado: ${socket.id}`)

    // Criar sala
    socket.on('create-room', (callback) => {
      let code
      do {
        code = generateRoomCode()
      } while (rooms.has(code))

      const room = {
        code,
        players: { red: socket.id, blue: null },
        sockets: { red: socket.id, blue: null },
        state: createGameState(),
        createdAt: Date.now()
      }
      rooms.set(code, room)
      socket.join(code)
      socket.data.roomCode = code
      socket.data.color = 'red'

      console.log(`Sala criada: ${code} por ${socket.id}`)
      callback({ success: true, code, color: 'red', state: room.state })
    })

    // Entrar na sala
    socket.on('join-room', ({ code }, callback) => {
      const room = rooms.get(code?.toUpperCase())
      if (!room) {
        return callback({ success: false, error: 'Sala não encontrada' })
      }
      if (room.sockets.blue !== null) {
        return callback({ success: false, error: 'Sala cheia' })
      }

      room.players.blue = socket.id
      room.sockets.blue = socket.id
      socket.join(room.code)
      socket.data.roomCode = room.code
      socket.data.color = 'blue'

      console.log(`Jogador entrou na sala ${room.code}: ${socket.id} (blue)`)

      // Notifica o anfitrião que o convidado entrou
      if (room.sockets.red) {
        io.to(room.sockets.red).emit('player-joined', { color: 'blue' })
      }

      callback({ success: true, code: room.code, color: 'blue', state: room.state })
    })

    // Jogada
    socket.on('make-move', ({ col }, callback) => {
      const { roomCode, color } = socket.data
      if (!roomCode) {
        return callback({ success: false, error: 'Não está em uma sala' })
      }

      const room = rooms.get(roomCode)
      if (!room) {
        return callback({ success: false, error: 'Sala não existe' })
      }

      const state = room.state
      if (state.winner || state.isDraw) {
        return callback({ success: false, error: 'Partida já terminou' })
      }
      if (state.currentPlayer !== color) {
        return callback({ success: false, error: 'Não é sua vez' })
      }
      if (!isValidMove(state.board, col)) {
        return callback({ success: false, error: 'Jogada inválida' })
      }

      const row = dropDisc(state.board, col, color)
      const winningLine = checkWin(state.board, row, col, color)

      if (winningLine) {
        state.winner = color
        state.winningLine = winningLine
        state.scores[color]++
      } else if (checkDraw(state.board)) {
        state.isDraw = true
      } else {
        state.currentPlayer = color === 'red' ? 'blue' : 'red'
      }

      // Envia estado atualizado para ambos os jogadores
      io.to(roomCode).emit('state-update', { state })

      callback({ success: true, state })
    })

    // Pedido de revanche
    socket.on('request-rematch', (callback) => {
      const { roomCode, color } = socket.data
      if (!roomCode) {
        return callback({ success: false, error: 'Não está em uma sala' })
      }

      const room = rooms.get(roomCode)
      if (!room) {
        return callback({ success: false, error: 'Sala não existe' })
      }

      if (!room.state.winner && !room.state.isDraw) {
        return callback({ success: false, error: 'Partida em andamento' })
      }

      room.state.rematchRequested[color] = true

      const otherColor = color === 'red' ? 'blue' : 'red'
      const otherSocketId = room.sockets[otherColor]

      if (otherSocketId) {
        io.to(otherSocketId).emit('rematch-requested', { from: color })
      }

      // Verifica se ambos pediram revanche
      if (room.state.rematchRequested.red && room.state.rematchRequested.blue) {
        const previousScores = { ...room.state.scores }

        // Troca as cores dos jogadores
        const newRed = room.sockets.blue
        const newBlue = room.sockets.red

        room.players.red = newRed
        room.players.blue = newBlue
        room.sockets.red = newRed
        room.sockets.blue = newBlue

        // Atualiza as cores usadas na validação das jogadas
        const redSocket = io.sockets.sockets.get(newRed)
        const blueSocket = io.sockets.sockets.get(newBlue)
        if (redSocket) redSocket.data.color = 'red'
        if (blueSocket) blueSocket.data.color = 'blue'

        io.to(newRed).emit('color-changed', { color: 'red' })
        io.to(newBlue).emit('color-changed', { color: 'blue' })

        // Reinicia o tabuleiro mantendo o placar
        room.state = createGameState()
        room.state.scores = previousScores
        room.state.currentPlayer = 'red'

        io.to(roomCode).emit('state-update', { state: room.state })
        io.to(roomCode).emit('rematch-started', { state: room.state })
      }

      callback({ success: true })
    })

    // Desistência
    socket.on('forfeit', (callback) => {
      const { roomCode, color } = socket.data
      if (!roomCode) {
        return callback({ success: false, error: 'Não está em uma sala' })
      }

      const room = rooms.get(roomCode)
      if (!room) {
        return callback({ success: false, error: 'Sala não existe' })
      }

      const state = room.state
      if (state.winner || state.isDraw) {
        return callback({ success: false, error: 'Partida já terminou' })
      }

      const winner = color === 'red' ? 'blue' : 'red'
      state.winner = winner
      state.scores[winner]++

      io.to(roomCode).emit('state-update', { state })
      io.to(roomCode).emit('game-ended', { reason: 'forfeit', winner })

      callback({ success: true })
    })

    // Reconexão ou entrada pelo link da sala
    socket.on('reconnect-room', ({ code }, callback) => {
      const room = rooms.get(code?.toUpperCase())
      if (!room) {
        return callback({ success: false, error: 'Sala não encontrada' })
      }

      // Mantém a cor de quem já está na sala
      let color = null
      if (room.sockets.red === socket.id) color = 'red'
      else if (room.sockets.blue === socket.id) color = 'blue'

      // Ocupa uma vaga deixada por um jogador que caiu
      if (!color) {
        if (room.sockets.red === null) color = 'red'
        else if (room.sockets.blue === null) color = 'blue'
      }

      if (!color) {
        return callback({ success: false, error: 'Sala cheia' })
      }

      room.players[color] = socket.id
      room.sockets[color] = socket.id
      socket.join(room.code)
      socket.data.roomCode = room.code
      socket.data.color = color

      console.log(`Jogador conectou na sala ${room.code}: ${socket.id} (${color})`)
      callback({ success: true, code: room.code, color, state: room.state })
    })

    // Desconexão
    socket.on('disconnect', () => {
      const { roomCode, color } = socket.data
      if (roomCode) {
        const room = rooms.get(roomCode)
        if (room) {
          // Notifica o outro jogador
          const otherColor = color === 'red' ? 'blue' : 'red'
          const otherSocketId = room.sockets[otherColor]
          if (otherSocketId) {
            io.to(otherSocketId).emit('player-disconnected', { color })
          }

          // Libera a vaga para uma nova conexão
          if (room.sockets[color] === socket.id) {
            room.players[color] = null
            room.sockets[color] = null
          }

          console.log(`Jogador desconectou da sala ${roomCode}: ${socket.id} (${color})`)
        }
      }
      console.log(`Cliente desconectado: ${socket.id}`)
    })
  })

  return { app, httpServer, io, rooms }
}

export function startServer(port = Number(process.env.PORT) || 3001) {
  const { httpServer } = createGameServer()

  httpServer.listen(port, '0.0.0.0', () => {
    const address = httpServer.address()
    const actualPort = typeof address === 'object' && address ? address.port : port
    const ips = getLocalIPs()

    console.log(`\n🚀 Servidor rodando na porta ${actualPort}`)
    console.log(`📡 Health check: http://localhost:${actualPort}/health`)
    if (ips.length > 0) {
      console.log(`🌐 Acesso pela rede local:`)
      for (const ip of ips) {
        console.log(`   http://${ip}:${actualPort}/health`)
      }
    }
    console.log('')
  })

  return httpServer
}

const isMainModule =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href

if (isMainModule) {
  startServer()
}
