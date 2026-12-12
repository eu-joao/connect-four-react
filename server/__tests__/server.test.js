import { createServer } from 'http'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { io as ClientIO } from 'socket.io-client'
import { createGameServer, startServer } from '../index.js'

let httpServer
let io
let rooms
let baseUrl
const clients = new Set()

const DRAW_MOVES = [
  0, 4, 5, 6, 6, 5, 0, 3, 3, 0, 6, 2, 2, 3, 0, 0, 6, 2, 1, 1, 1, 1,
  5, 2, 3, 3, 0, 6, 4, 1, 2, 2, 1, 4, 6, 3, 4, 4, 4, 5, 5, 5,
]

beforeAll(async () => {
  const server = createGameServer()
  httpServer = server.httpServer
  io = server.io
  rooms = server.rooms

  await new Promise(resolve => httpServer.listen(0, '127.0.0.1', resolve))
  const address = httpServer.address()
  baseUrl = `http://127.0.0.1:${address.port}`
})

afterAll(async () => {
  for (const client of clients) client.disconnect()
  await new Promise(resolve => io.close(resolve))
})

function connect() {
  return new Promise((resolve, reject) => {
    const socket = ClientIO(baseUrl, { forceNew: true, reconnection: false })
    clients.add(socket)
    socket.once('connect', () => resolve(socket))
    socket.once('connect_error', reject)
  })
}

function emit(socket, event, payload) {
  return new Promise(resolve => {
    if (payload === undefined) socket.emit(event, resolve)
    else socket.emit(event, payload, resolve)
  })
}

async function waitForDisconnectedPlayer(code, color) {
  const deadline = Date.now() + 2000
  while (rooms.get(code)?.sockets[color] !== null && Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 10))
  }
  expect(rooms.get(code)?.sockets[color]).toBeNull()
}

function waitEvent(socket, event, timeout = 2000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout ao esperar ${event}`)), timeout)
    socket.once(event, data => {
      clearTimeout(timer)
      resolve(data)
    })
  })
}

async function createRoomPair() {
  const host = await connect()
  const guest = await connect()
  const created = await emit(host, 'create-room')
  const joined = await emit(guest, 'join-room', { code: created.code })

  expect(created.success).toBe(true)
  expect(joined.success).toBe(true)

  return { host, guest, code: created.code }
}

function closePair({ host, guest }) {
  host.disconnect()
  guest.disconnect()
  clients.delete(host)
  clients.delete(guest)
}

describe('Servidor Socket.IO', () => {
  it('health check responde ok', async () => {
    const res = await fetch(`${baseUrl}/health`)
    const data = await res.json()

    expect(res.status).toBe(200)
    expect(data.status).toBe('ok')
  })

  it('cria sala com código, cor e estado inicial', async () => {
    const host = await connect()

    try {
      const response = await emit(host, 'create-room')

      expect(response.success).toBe(true)
      expect(response.code).toMatch(/^[A-Z2-9]{4}$/)
      expect(response.color).toBe('red')
      expect(response.localAddresses).toEqual(expect.any(Array))
      expect(response.localAddresses.every(address => typeof address === 'string')).toBe(true)
      expect(response.opponentConnected).toBe(false)
      expect(response.state.board).toHaveLength(6)
      expect(response.state.board[0]).toHaveLength(7)
      expect(response.state.currentPlayer).toBe('red')
      expect(response.state.scores).toEqual({ red: 0, blue: 0 })
    } finally {
      host.disconnect()
      clients.delete(host)
    }
  })

  it('permite o segundo jogador entrar e avisa o anfitrião', async () => {
    const host = await connect()
    const guest = await connect()

    try {
      const created = await emit(host, 'create-room')
      const hostPlayerJoined = waitEvent(host, 'player-joined')
      const guestPlayerJoined = waitEvent(guest, 'player-joined')
      const joined = await emit(guest, 'join-room', { code: created.code })

      expect(joined.success).toBe(true)
      expect(joined.color).toBe('blue')
      expect(joined.opponentConnected).toBe(true)
      const joinedEvents = await Promise.all([hostPlayerJoined, guestPlayerJoined])
      expect(joinedEvents).toEqual([{ color: 'blue' }, { color: 'blue' }])
    } finally {
      host.disconnect()
      guest.disconnect()
      clients.delete(host)
      clients.delete(guest)
    }
  })

  it('recusa sala cheia e código inexistente', async () => {
    const { host, guest, code } = await createRoomPair()
    const extra = await connect()

    try {
      const full = await emit(extra, 'join-room', { code })
      expect(full.success).toBe(false)
      expect(full.error).toBe('Sala cheia')

      const missing = await emit(extra, 'join-room', { code: 'ZZZZ' })
      expect(missing.success).toBe(false)
      expect(missing.error).toBe('Sala não encontrada')
    } finally {
      closePair({ host, guest })
      extra.disconnect()
      clients.delete(extra)
    }
  })

  it('atualiza o estado dos dois jogadores após uma jogada válida', async () => {
    const { host, guest } = await createRoomPair()

    try {
      const hostStateUpdate = waitEvent(host, 'state-update')
      const guestStateUpdate = waitEvent(guest, 'state-update')
      const response = await emit(host, 'make-move', { col: 3 })
      const [hostEvent, guestEvent] = await Promise.all([hostStateUpdate, guestStateUpdate])

      expect(response.success).toBe(true)
      expect(response.state.board[5][3]).toBe('red')
      expect(response.state.currentPlayer).toBe('blue')
      for (const event of [hostEvent, guestEvent]) {
        expect(event.state.board[5][3]).toBe('red')
        expect(event.state.currentPlayer).toBe('blue')
      }
    } finally {
      closePair({ host, guest })
    }
  })

  it('recusa jogada fora do turno e coluna inexistente', async () => {
    const { host, guest, code } = await createRoomPair()

    try {
      await emit(host, 'make-move', { col: 0 })

      const beforeOutOfTurn = await emit(host, 'reconnect-room', { code })
      const outOfTurn = await emit(host, 'make-move', { col: 1 })
      expect(outOfTurn.success).toBe(false)
      expect(outOfTurn.error).toBe('Não é sua vez')
      const afterOutOfTurn = await emit(host, 'reconnect-room', { code })
      expect(afterOutOfTurn.state.board).toEqual(beforeOutOfTurn.state.board)
      expect(afterOutOfTurn.state.currentPlayer).toBe(beforeOutOfTurn.state.currentPlayer)

      for (const col of [7, -1]) {
        const beforeInvalidColumn = await emit(host, 'reconnect-room', { code })
        const invalid = await emit(guest, 'make-move', { col })
        expect(invalid.success).toBe(false)
        expect(invalid.error).toBe('Jogada inválida')
        const afterInvalidColumn = await emit(host, 'reconnect-room', { code })
        expect(afterInvalidColumn.state.board).toEqual(beforeInvalidColumn.state.board)
        expect(afterInvalidColumn.state.currentPlayer).toBe(beforeInvalidColumn.state.currentPlayer)
      }
    } finally {
      closePair({ host, guest })
    }
  })

  it('recusa jogada em coluna cheia', async () => {
    const { host, guest, code } = await createRoomPair()

    try {
      for (let i = 0; i < 6; i++) {
        const response = await emit(i % 2 === 0 ? host : guest, 'make-move', { col: 0 })
        expect(response.success).toBe(true)
      }

      const beforeFullColumn = await emit(host, 'reconnect-room', { code })
      const full = await emit(host, 'make-move', { col: 0 })
      expect(full.success).toBe(false)
      expect(full.error).toBe('Jogada inválida')
      const afterFullColumn = await emit(host, 'reconnect-room', { code })
      expect(afterFullColumn.state.board).toEqual(beforeFullColumn.state.board)
      expect(afterFullColumn.state.currentPlayer).toBe(beforeFullColumn.state.currentPlayer)
    } finally {
      closePair({ host, guest })
    }
  })

  it('envia a vitória e a linha vencedora aos dois jogadores sem contar o placar duas vezes', async () => {
    const { host, guest, code } = await createRoomPair()

    try {
      const moves = [
        [host, 0], [guest, 0],
        [host, 1], [guest, 1],
        [host, 2], [guest, 2],
      ]

      for (const [socket, col] of moves) {
        const response = await emit(socket, 'make-move', { col })
        expect(response.success).toBe(true)
      }

      const hostStateUpdate = waitEvent(host, 'state-update')
      const guestStateUpdate = waitEvent(guest, 'state-update')
      const final = await emit(host, 'make-move', { col: 3 })
      const [hostEvent, guestEvent] = await Promise.all([hostStateUpdate, guestStateUpdate])

      expect(final.success).toBe(true)
      expect(final.state.winner).toBe('red')
      expect(final.state.winningLine).toHaveLength(4)
      expect(final.state.scores).toEqual({ red: 1, blue: 0 })
      for (const event of [hostEvent, guestEvent]) {
        expect(event.state.winner).toBe('red')
        expect(event.state.winningLine).toEqual(final.state.winningLine)
        expect(event.state.scores).toEqual({ red: 1, blue: 0 })
      }

      const repeatedMove = await emit(host, 'make-move', { col: 4 })
      expect(repeatedMove.success).toBe(false)
      expect(repeatedMove.error).toBe('Partida já terminou')

      const currentState = await emit(host, 'reconnect-room', { code })
      expect(currentState.state.board).toEqual(final.state.board)
      expect(currentState.state.scores).toEqual({ red: 1, blue: 0 })
    } finally {
      closePair({ host, guest })
    }
  })

  it('detecta empate sem incrementar o placar', async () => {
    const { host, guest, code } = await createRoomPair()

    try {
      let last
      for (let i = 0; i < DRAW_MOVES.length; i++) {
        const socket = i % 2 === 0 ? host : guest
        const isFinalMove = i === DRAW_MOVES.length - 1
        const hostStateUpdate = waitEvent(host, 'state-update')
        const guestStateUpdate = waitEvent(guest, 'state-update')
        last = await emit(socket, 'make-move', { col: DRAW_MOVES[i] })
        expect(last.success).toBe(true)
        const events = await Promise.all([hostStateUpdate, guestStateUpdate])
        if (isFinalMove) {
          for (const event of events) {
            expect(event.state.isDraw).toBe(true)
            expect(event.state.winner).toBeNull()
            expect(event.state.scores).toEqual({ red: 0, blue: 0 })
          }
        }
      }

      expect(last.state.isDraw).toBe(true)
      expect(last.state.winner).toBeNull()
      expect(last.state.scores).toEqual({ red: 0, blue: 0 })

      const currentState = await emit(host, 'reconnect-room', { code })
      expect(currentState.state.isDraw).toBe(true)
      expect(currentState.state.scores).toEqual({ red: 0, blue: 0 })
    } finally {
      closePair({ host, guest })
    }
  })

  it('recusa revanche antes do fim da partida', async () => {
    const { host, guest } = await createRoomPair()

    try {
      const response = await emit(host, 'request-rematch')

      expect(response.success).toBe(false)
      expect(response.error).toBe('Partida em andamento')
    } finally {
      closePair({ host, guest })
    }
  })

  it('preserva o placar e troca as cores na revanche', async () => {
    const { host, guest } = await createRoomPair()

    try {
      const moves = [
        [host, 0], [guest, 0],
        [host, 1], [guest, 1],
        [host, 2], [guest, 2],
      ]

      for (const [socket, col] of moves) {
        const response = await emit(socket, 'make-move', { col })
        expect(response.success).toBe(true)
      }

      const hostFinalState = waitEvent(host, 'state-update')
      const guestFinalState = waitEvent(guest, 'state-update')
      const final = await emit(host, 'make-move', { col: 3 })
      const finalEvents = await Promise.all([hostFinalState, guestFinalState])
      expect(final.state.winner).toBe('red')
      expect(final.state.scores).toEqual({ red: 1, blue: 0 })
      for (const event of finalEvents) {
        expect(event.state.winner).toBe('red')
        expect(event.state.scores).toEqual({ red: 1, blue: 0 })
      }

      const rematchRequested = waitEvent(guest, 'rematch-requested')
      const hostPendingState = waitEvent(host, 'state-update')
      const guestPendingState = waitEvent(guest, 'state-update')
      const hostRequest = await emit(host, 'request-rematch')
      const [hostPendingEvent, guestPendingEvent] = await Promise.all([hostPendingState, guestPendingState])

      expect(hostRequest.success).toBe(true)
      expect(await rematchRequested).toEqual({ from: 'red' })
      for (const event of [hostPendingEvent, guestPendingEvent]) {
        expect(event.state.winner).toBe('red')
        expect(event.state.board).toEqual(final.state.board)
        expect(event.state.scores).toEqual({ red: 1, blue: 0 })
        expect(event.state.rematchRequested).toEqual({ red: true, blue: false })
      }

      const hostColor = waitEvent(host, 'color-changed')
      const guestColor = waitEvent(guest, 'color-changed')
      const hostStarted = waitEvent(host, 'rematch-started')
      const guestStarted = waitEvent(guest, 'rematch-started')

      const guestRequest = await emit(guest, 'request-rematch')
      expect(guestRequest.success).toBe(true)

      expect(await hostColor).toEqual({ color: 'blue' })
      expect(await guestColor).toEqual({ color: 'red' })

      const hostState = (await hostStarted).state
      const guestState = (await guestStarted).state

      expect(hostState.scores).toEqual({ red: 1, blue: 0 })
      expect(guestState.scores).toEqual({ red: 1, blue: 0 })
      expect(hostState.currentPlayer).toBe('red')
      expect(hostState.board.flat().every(cell => cell === null)).toBe(true)

      const outOfTurn = await emit(host, 'make-move', { col: 0 })
      expect(outOfTurn.success).toBe(false)
      expect(outOfTurn.error).toBe('Não é sua vez')

      const redMove = await emit(guest, 'make-move', { col: 0 })
      expect(redMove.success).toBe(true)
      expect(redMove.state.board[5][0]).toBe('red')
      expect(redMove.state.currentPlayer).toBe('blue')
    } finally {
      closePair({ host, guest })
    }
  })

  it('incrementa o placar uma vez quando um jogador desiste', async () => {
    const { host, guest, code } = await createRoomPair()

    try {
      const stateUpdate = waitEvent(guest, 'state-update')
      const gameEnded = waitEvent(host, 'game-ended')

      const forfeit = await emit(host, 'forfeit')
      expect(forfeit.success).toBe(true)

      const update = await stateUpdate
      expect(update.state.winner).toBe('blue')
      expect(update.state.scores).toEqual({ red: 0, blue: 1 })
      expect(await gameEnded).toEqual({ reason: 'forfeit', winner: 'blue' })

      const second = await emit(host, 'forfeit')
      expect(second.success).toBe(false)
      expect(second.error).toBe('Partida já terminou')

      const opponent = await emit(guest, 'forfeit')
      expect(opponent.success).toBe(false)
      expect(opponent.error).toBe('Partida já terminou')

      const state = await emit(host, 'reconnect-room', { code })
      expect(state.success).toBe(true)
      expect(state.state.scores).toEqual({ red: 0, blue: 1 })
    } finally {
      closePair({ host, guest })
    }
  })

  it('normaliza o código da sala ao entrar com minúsculas', async () => {
    const host = await connect()
    const guest = await connect()

    try {
      const created = await emit(host, 'create-room')
      const stateUpdate = waitEvent(guest, 'state-update')
      const joined = await emit(guest, 'join-room', { code: created.code.toLowerCase() })

      expect(joined.success).toBe(true)
      expect(joined.code).toBe(created.code)
      expect(joined.color).toBe('blue')

      const hostMove = await emit(host, 'make-move', { col: 0 })
      expect(hostMove.success).toBe(true)
      expect((await stateUpdate).state.board[5][0]).toBe('red')

      const guestMove = await emit(guest, 'make-move', { col: 1 })
      expect(guestMove.success).toBe(true)
      expect(guestMove.state.board[5][1]).toBe('blue')
    } finally {
      host.disconnect()
      guest.disconnect()
      clients.delete(host)
      clients.delete(guest)
    }
  })

  it('permite entrar pelo link de reconexão quando há vaga', async () => {
    const host = await connect()
    const guest = await connect()

    try {
      const created = await emit(host, 'create-room')
      const hostPlayerJoined = waitEvent(host, 'player-joined')
      const guestPlayerJoined = waitEvent(guest, 'player-joined')
      const joined = await emit(guest, 'reconnect-room', { code: created.code.toLowerCase() })

      expect(joined.success).toBe(true)
      expect(joined.code).toBe(created.code)
      expect(joined.color).toBe('blue')
      expect(joined.opponentConnected).toBe(true)
      const joinedEvents = await Promise.all([hostPlayerJoined, guestPlayerJoined])
      expect(joinedEvents).toEqual([{ color: 'blue' }, { color: 'blue' }])

      const hostMove = await emit(host, 'make-move', { col: 0 })
      expect(hostMove.success).toBe(true)

      const guestMove = await emit(guest, 'make-move', { col: 1 })
      expect(guestMove.success).toBe(true)
      expect(guestMove.state.board[5][1]).toBe('blue')
    } finally {
      host.disconnect()
      guest.disconnect()
      clients.delete(host)
      clients.delete(guest)
    }
  })

  it('permite reconectar após uma queda', async () => {
    const { host, guest, code } = await createRoomPair()
    let reconnectedGuest

    try {
      const first = await emit(host, 'make-move', { col: 0 })
      expect(first.success).toBe(true)

      const disconnected = waitEvent(host, 'player-disconnected')
      const paused = waitEvent(host, 'game-paused')
      guest.disconnect()
      expect(await disconnected).toEqual({ color: 'blue' })
      expect(await paused).toEqual({ color: 'blue' })

      const pausedState = await emit(host, 'reconnect-room', { code })
      expect(pausedState.paused).toBe(true)
      expect(pausedState.disconnectedColor).toBe('blue')
      expect(pausedState.state.board[5][0]).toBe('red')
      const blockedMove = await emit(host, 'make-move', { col: 1 })
      expect(blockedMove.success).toBe(false)
      const blockedForfeit = await emit(host, 'forfeit')
      expect(blockedForfeit.success).toBe(false)
      const blockedRematch = await emit(host, 'request-rematch')
      expect(blockedRematch.success).toBe(false)

      reconnectedGuest = await connect()
      const hostPlayerJoined = waitEvent(host, 'player-joined')
      const guestPlayerJoined = waitEvent(reconnectedGuest, 'player-joined')
      const hostGameResumed = waitEvent(host, 'game-resumed')
      const reconnected = await emit(reconnectedGuest, 'reconnect-room', { code: code.toLowerCase() })

      expect(reconnected.success).toBe(true)
      expect(reconnected.code).toBe(code)
      expect(reconnected.color).toBe('blue')
      expect(reconnected.opponentConnected).toBe(true)
      expect(reconnected.paused).toBe(false)
      expect(reconnected.state.board[5][0]).toBe('red')
      expect(reconnected.state.currentPlayer).toBe('blue')
      const joinedEvents = await Promise.all([hostPlayerJoined, guestPlayerJoined])
      expect(joinedEvents).toEqual([{ color: 'blue' }, { color: 'blue' }])
      expect(await hostGameResumed).toEqual({ color: 'blue' })

      const move = await emit(reconnectedGuest, 'make-move', { col: 1 })
      expect(move.success).toBe(true)
      expect(move.state.board[5][1]).toBe('blue')
      expect(move.state.currentPlayer).toBe('red')
    } finally {
      closePair({ host, guest })
      if (reconnectedGuest) {
        reconnectedGuest.disconnect()
        clients.delete(reconnectedGuest)
      }
    }
  })

  it('permite reivindicar vitória quando o adversário desconecta', async () => {
    const { host, guest, code } = await createRoomPair()

    try {
      const prematureClaim = await emit(host, 'claim-win')
      expect(prematureClaim.success).toBe(false)

      const disconnected = waitEvent(host, 'game-paused')
      guest.disconnect()
      expect(await disconnected).toEqual({ color: 'blue' })

      const ended = waitEvent(host, 'game-ended')
      const response = await emit(host, 'claim-win')
      expect(response.success).toBe(true)
      expect(await ended).toEqual({ reason: 'disconnect', winner: 'red' })

      const finalState = await emit(host, 'reconnect-room', { code })
      expect(finalState.state.winner).toBe('red')
      expect(finalState.state.scores.red).toBe(1)
      expect(finalState.paused).toBe(false)

      const repeatedClaim = await emit(host, 'claim-win')
      expect(repeatedClaim.success).toBe(false)
      expect(repeatedClaim.error).toBe('Partida já terminou')
    } finally {
      closePair({ host, guest })
    }
  })

  it('sai da sala sem desconectar o socket e permite criar outra sala', async () => {
    const { host, guest, code } = await createRoomPair()

    try {
      await emit(host, 'make-move', { col: 0 })
      const disconnected = waitEvent(guest, 'player-disconnected')
      const paused = waitEvent(guest, 'game-paused')
      const left = await emit(host, 'leave-room', { type: 'leave-room' })

      expect(left).toEqual({ success: true, type: 'leave-room-response' })
      expect(host.connected).toBe(true)
      expect(await disconnected).toEqual({ color: 'red' })
      expect(await paused).toEqual({ color: 'red' })
      expect(rooms.get(code).sockets.red).toBeNull()
      expect(io.sockets.adapter.rooms.get(code)?.has(host.id)).toBe(false)

      const nextRoom = await emit(host, 'create-room')
      expect(nextRoom.success).toBe(true)
      expect(nextRoom.code).not.toBe(code)
      expect(host.connected).toBe(true)
    } finally {
      closePair({ host, guest })
    }
  })

  it('não permite reivindicar vitória se apenas o próprio jogador desconectou', async () => {
    const host = await connect()
    let reconnectedHost
    let code

    try {
      const created = await emit(host, 'create-room')
      code = created.code
      host.disconnect()
      await waitForDisconnectedPlayer(code, 'red')

      reconnectedHost = await connect()
      const reconnected = await emit(reconnectedHost, 'reconnect-room', { code })
      expect(reconnected.success).toBe(true)
      expect(reconnected.paused).toBe(true)
      expect(reconnected.disconnectedColor).toBe('red')

      const claim = await emit(reconnectedHost, 'claim-win')
      expect(claim.success).toBe(false)
      expect(claim.error).toBe('O adversário ainda não desconectou')
    } finally {
      if (reconnectedHost) {
        reconnectedHost.disconnect()
        clients.delete(reconnectedHost)
      }
      clients.delete(host)
    }
  })

  it('permite o anfitrião reconectar após uma queda', async () => {
    const { host, guest, code } = await createRoomPair()
    let reconnectedHost

    try {
      const disconnected = waitEvent(guest, 'player-disconnected')
      host.disconnect()
      expect(await disconnected).toEqual({ color: 'red' })

      reconnectedHost = await connect()
      const reconnected = await emit(reconnectedHost, 'reconnect-room', { code })

      expect(reconnected.success).toBe(true)
      expect(reconnected.code).toBe(code)
      expect(reconnected.color).toBe('red')
      expect(reconnected.state.currentPlayer).toBe('red')

      const move = await emit(reconnectedHost, 'make-move', { col: 0 })
      expect(move.success).toBe(true)
      expect(move.state.board[5][0]).toBe('red')
    } finally {
      closePair({ host, guest })
      if (reconnectedHost) {
        reconnectedHost.disconnect()
        clients.delete(reconnectedHost)
      }
    }
  })

  it('recusa reconexão quando a sala está cheia', async () => {
    const { host, guest, code } = await createRoomPair()
    const extra = await connect()

    try {
      const response = await emit(extra, 'reconnect-room', { code })

      expect(response.success).toBe(false)
      expect(response.error).toBe('Sala cheia')
    } finally {
      closePair({ host, guest })
      extra.disconnect()
      clients.delete(extra)
    }
  })

  it('avisa em linguagem simples quando a porta já está em uso', async () => {
    const occupier = createServer()
    await new Promise(resolve => occupier.listen(0, '127.0.0.1', resolve))
    const port = occupier.address().port

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => {})

    try {
      startServer(port)
      await vi.waitFor(() => expect(exitSpy).toHaveBeenCalledWith(1))
      expect(errorSpy).toHaveBeenCalledWith(
        expect.stringContaining(`a porta ${port} já está em uso`)
      )
    } finally {
      errorSpy.mockRestore()
      exitSpy.mockRestore()
      await new Promise(resolve => occupier.close(resolve))
    }
  })
})
