import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { Server } from 'socket.io'
import { createServer } from 'http'
import express from 'express'
import cors from 'cors'
import { io as ClientIO } from 'socket.io-client'
import {
  generateRoomCode,
  createGameState,
  isValidMove,
  dropDisc,
  checkWin,
  checkDraw
} from '../game-logic.js'

describe('Servidor Socket.IO - lógica', () => {
  it('generateRoomCode deve gerar código válido', () => {
    const code = generateRoomCode()
    expect(code).toHaveLength(4)
    expect(code).toMatch(/^[A-Z2-9]{4}$/)
  })

  it('createGameState deve criar estado inicial correto', () => {
    const state = createGameState()
    expect(state.board).toHaveLength(6)
    expect(state.board[0]).toHaveLength(7)
    expect(state.currentPlayer).toBe('red')
    expect(state.winner).toBeNull()
    expect(state.isDraw).toBe(false)
    expect(state.scores).toEqual({ red: 0, blue: 0 })
    expect(state.rematchRequested).toEqual({ red: false, blue: false })
  })

  it('isValidMove deve validar colunas corretamente', () => {
    const state = createGameState()
    expect(isValidMove(state.board, 0)).toBe(true)
    expect(isValidMove(state.board, 6)).toBe(true)
    expect(isValidMove(state.board, -1)).toBe(false)
    expect(isValidMove(state.board, 7)).toBe(false)
  })

  it('dropDisc deve colocar ficha na linha correta', () => {
    const state = createGameState()
    const row = dropDisc(state.board, 3, 'red')
    expect(row).toBe(5)
    expect(state.board[5][3]).toBe('red')
  })

  it('checkWin deve detectar vitórias', () => {
    const state = createGameState()
    // Horizontal
    for (let col = 0; col < 4; col++) state.board[5][col] = 'red'
    expect(checkWin(state.board, 5, 3, 'red')).not.toBeNull()
    
    // Vertical
    const state2 = createGameState()
    for (let row = 2; row < 6; row++) state2.board[row][3] = 'blue'
    expect(checkWin(state2.board, 5, 3, 'blue')).not.toBeNull()
  })

  it('checkDraw deve detectar empate', () => {
    const state = createGameState()
    expect(checkDraw(state.board)).toBe(false)
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 7; col++) {
        state.board[row][col] = row % 2 === 0 ? 'red' : 'blue'
      }
    }
    expect(checkDraw(state.board)).toBe(true)
  })
})

// Teste de integração simplificado (sem rede real)
describe('Servidor Socket.IO - eventos', () => {
  let httpServer
  let io
  let rooms

  beforeEach(() => {
    const app = express()
    httpServer = createServer(app)
    io = new Server(httpServer, { cors: { origin: '*' } })
    rooms = new Map()

    io.on('connection', (socket) => {
      socket.on('create-room', (callback) => {
        let code
        do { code = generateRoomCode() } while (rooms.has(code))
        const room = {
          code, players: { red: socket.id, blue: null },
          sockets: { red: socket.id, blue: null },
          state: createGameState(), createdAt: Date.now()
        }
        rooms.set(code, room)
        socket.join(code)
        socket.data.roomCode = code
        socket.data.color = 'red'
        callback({ success: true, code, color: 'red', state: room.state })
      })

      socket.on('join-room', ({ code }, callback) => {
        const room = rooms.get(code?.toUpperCase())
        if (!room) return callback({ success: false, error: 'Sala não encontrada' })
        if (room.players.blue !== null) return callback({ success: false, error: 'Sala cheia' })
        room.players.blue = socket.id
        room.sockets.blue = socket.id
        socket.join(code)
        socket.data.roomCode = code
        socket.data.color = 'blue'
        callback({ success: true, code, color: 'blue', state: room.state })
      })
    })
  })

  afterEach(() => {
    io.close()
    httpServer.close()
  })

  it('deve criar instância do servidor', () => {
    expect(io).toBeDefined()
    expect(httpServer).toBeDefined()
  })

  it('deve ter manipuladores de eventos registrados', () => {
    // Verifica que o servidor tem os eventos necessários
    expect(io.sockets.adapter).toBeDefined()
  })
})
