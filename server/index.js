import express from 'express'
import { createServer as createHttpServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import { networkInterfaces } from 'os'
import { pathToFileURL } from 'url'
import {
  createInitialState,
  makeMove,
  requestRematch as requestRematchState,
  forfeit as forfeitGame,
  otherPlayer,
} from '../shared/index.ts'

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

  function removePlayerFromRoom(socket) {
    const { roomCode, color } = socket.data
    if (!roomCode || !color) return null

    const room = rooms.get(roomCode)
    if (room && room.sockets[color] === socket.id) {
      const opponentColor = otherPlayer(color)
      const opponentSocketId = room.sockets[opponentColor]
      room.players[color] = null
      room.sockets[color] = null
      room.disconnectedColor = color
      room.paused = !room.state.winner && !room.state.isDraw

      if (opponentSocketId) {
        io.to(opponentSocketId).emit('player-disconnected', { color })
        if (room.paused) {
          io.to(opponentSocketId).emit('game-paused', { color })
        }
      }

      console.log(`Jogador saiu da sala ${roomCode}: ${socket.id} (${color})`)
    }

    socket.data.roomCode = undefined
    socket.data.color = undefined
    return roomCode
  }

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
        state: createInitialState(),
        createdAt: Date.now(),
        paused: false,
        disconnectedColor: null,
      }
      rooms.set(code, room)
      socket.join(code)
      socket.data.roomCode = code
      socket.data.color = 'red'

      console.log(`Sala criada: ${code} por ${socket.id}`)
      callback({
        success: true,
        code,
        color: 'red',
        state: room.state,
        localAddresses: getLocalIPs(),
        opponentConnected: false,
        paused: room.paused,
        disconnectedColor: room.disconnectedColor,
      })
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

      if (room.sockets.red) {
        room.paused = false
        room.disconnectedColor = null
        io.to(room.code).emit('player-joined', { color: 'blue' })
        if (!room.state.winner && !room.state.isDraw) {
          io.to(room.code).emit('game-resumed', { color: 'blue' })
        }
      }

      callback({
        success: true,
        code: room.code,
        color: 'blue',
        state: room.state,
        localAddresses: getLocalIPs(),
        opponentConnected: Boolean(room.sockets.red),
        paused: room.paused,
        disconnectedColor: room.disconnectedColor,
      })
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
      if (room.paused) {
        return callback({ success: false, error: 'Partida pausada enquanto aguarda a reconexão do adversário' })
      }

      const result = makeMove(room.state, col, color)
      if (!result.success || !result.state) {
        return callback({ success: false, error: result.error ?? 'Jogada inválida' })
      }

      room.state = result.state

      // Envia estado atualizado para ambos os jogadores
      io.to(roomCode).emit('state-update', { state: room.state })

      callback({ success: true, state: room.state })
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

      if (!room.sockets.red || !room.sockets.blue) {
        return callback({ success: false, error: 'Aguardando reconexão do adversário' })
      }
      if (room.paused) {
        return callback({ success: false, error: 'Partida pausada enquanto aguarda a reconexão do adversário' })
      }

      const result = requestRematchState(room.state, color)
      if (result.error) {
        return callback({ success: false, error: result.error })
      }

      room.state = result.state

      const otherColor = otherPlayer(color)
      const otherSocketId = room.sockets[otherColor]

      if (otherSocketId) {
        io.to(otherSocketId).emit('rematch-requested', { from: color })
      }

      if (result.shouldRestart) {
        // Troca as cores dos jogadores
        const newRed = room.sockets.blue
        const newBlue = room.sockets.red

        room.players.red = newRed
        room.players.blue = newBlue
        room.sockets.red = newRed
        room.sockets.blue = newBlue
        room.paused = false
        room.disconnectedColor = null

        // Atualiza as cores usadas na validação das jogadas
        const redSocket = io.sockets.sockets.get(newRed)
        const blueSocket = io.sockets.sockets.get(newBlue)
        if (redSocket) redSocket.data.color = 'red'
        if (blueSocket) blueSocket.data.color = 'blue'

        io.to(newRed).emit('color-changed', { color: 'red' })
        io.to(newBlue).emit('color-changed', { color: 'blue' })

        io.to(roomCode).emit('state-update', { state: room.state })
        io.to(roomCode).emit('rematch-started', { state: room.state })
      } else {
        io.to(roomCode).emit('state-update', { state: room.state })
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

      if (room.state.winner || room.state.isDraw) {
        return callback({ success: false, error: 'Partida já terminou' })
      }
      if (room.paused) {
        return callback({ success: false, error: 'Partida pausada enquanto aguarda a reconexão do adversário' })
      }

      room.state = forfeitGame(room.state, color)
      const winner = room.state.winner

      io.to(roomCode).emit('state-update', { state: room.state })
      io.to(roomCode).emit('game-ended', { reason: 'forfeit', winner })

      callback({ success: true })
    })

    // Reivindicar vitória quando o adversário desconecta
    socket.on('claim-win', (callback) => {
      const { roomCode, color } = socket.data
      if (!roomCode) {
        return callback({ success: false, error: 'Não está em uma sala' })
      }

      const room = rooms.get(roomCode)
      if (!room) {
        return callback({ success: false, error: 'Sala não existe' })
      }
      if (room.state.winner || room.state.isDraw) {
        return callback({ success: false, error: 'Partida já terminou' })
      }

      const disconnectedColor = otherPlayer(color)
      if (
        !room.paused ||
        room.disconnectedColor !== disconnectedColor ||
        room.sockets[disconnectedColor] !== null
      ) {
        return callback({ success: false, error: 'O adversário ainda não desconectou' })
      }

      room.state = forfeitGame(room.state, disconnectedColor)
      room.paused = false

      io.to(roomCode).emit('state-update', { state: room.state })
      io.to(roomCode).emit('game-ended', { reason: 'disconnect', winner: color })

      callback({ success: true })
    })

    // Sai da sala sem encerrar a conexão Socket.IO
    socket.on('leave-room', (_request, callback) => {
      const roomCode = removePlayerFromRoom(socket)
      if (roomCode) {
        socket.leave(roomCode)
      }
      callback({ success: true, type: 'leave-room-response' })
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

      const opponentColor = otherPlayer(color)
      const opponentSocketId = room.sockets[opponentColor]
      if (opponentSocketId) {
        room.paused = false
        room.disconnectedColor = null
        io.to(room.code).emit('player-joined', { color })
        if (!room.state.winner && !room.state.isDraw) {
          io.to(room.code).emit('game-resumed', { color })
        }
      }

      console.log(`Jogador conectou na sala ${room.code}: ${socket.id} (${color})`)
      callback({
        success: true,
        code: room.code,
        color,
        state: room.state,
        localAddresses: getLocalIPs(),
        opponentConnected: Boolean(opponentSocketId),
        paused: room.paused,
        disconnectedColor: room.disconnectedColor,
      })
    })

    // Desconexão
    socket.on('disconnect', () => {
      removePlayerFromRoom(socket)
      console.log(`Cliente desconectado: ${socket.id}`)
    })
  })

  return { app, httpServer, io, rooms }
}

export function startServer(port = Number(process.env.PORT) || 3001) {
  const { httpServer } = createGameServer()

  httpServer.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(
        `Erro: a porta ${port} já está em uso. ` +
          'Outra cópia do servidor já está rodando: encerre-a (Ctrl+C no terminal dela) e tente de novo, ' +
          'ou rode com outra porta, por exemplo PORT=3002 npm run dev:server.'
      )
    } else {
      console.error(`Erro ao iniciar o servidor na porta ${port}: ${error.message}`)
    }
    process.exit(1)
  })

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
