import { describe, it, expect } from 'vitest'
import type {
  // Requests
  CreateRoomRequest,
  JoinRoomRequest,
  MakeMoveRequest,
  RequestRematchRequest,
  ForfeitRequest,
  LeaveRoomRequest,
  ClaimWinRequest,
  ReconnectRoomRequest,
  ClientToServerRequest,
  // Responses
  CreateRoomResponse,
  JoinRoomResponse,
  MakeMoveResponse,
  ClaimWinResponse,
  LeaveRoomResponse,
  ServerToClientResponse,
  // Broadcast
  StateUpdateEvent,
  PlayerJoinedEvent,
  PlayerDisconnectedEvent,
  GamePausedEvent,
  GameResumedEvent,
  RematchRequestedEvent,
  RematchStartedEvent,
  ColorChangedEvent,
  GameEndedEvent,
  // Socket events
  ClientToServerEvents,
  ServerToClientEvents,
  SocketData,
  // Server
  Room,
  ServerState
} from '../protocol.ts'
import type { GameState } from '../types.ts'

describe('Protocol types - verificação de tipagem', () => {
  describe('Client -> Server requests', () => {
    it('CreateRoomRequest deve ter type create-room', () => {
      const req: CreateRoomRequest = { type: 'create-room' }
      expect(req.type).toBe('create-room')
    })

    it('JoinRoomRequest deve ter type join-room e code string', () => {
      const req: JoinRoomRequest = { type: 'join-room', code: 'ABCD' }
      expect(req.type).toBe('join-room')
      expect(req.code).toBe('ABCD')
    })

    it('MakeMoveRequest deve ter type make-move e col number', () => {
      const req: MakeMoveRequest = { type: 'make-move', col: 3 }
      expect(req.type).toBe('make-move')
      expect(req.col).toBe(3)
    })

    it('RequestRematchRequest deve ter type request-rematch', () => {
      const req: RequestRematchRequest = { type: 'request-rematch' }
      expect(req.type).toBe('request-rematch')
    })

    it('ForfeitRequest deve ter type forfeit', () => {
      const req: ForfeitRequest = { type: 'forfeit' }
      expect(req.type).toBe('forfeit')
    })

    it('LeaveRoomRequest deve ter type leave-room', () => {
      const req: LeaveRoomRequest = { type: 'leave-room' }
      expect(req.type).toBe('leave-room')
    })

    it('ClaimWinRequest deve ter type claim-win', () => {
      const req: ClaimWinRequest = { type: 'claim-win' }
      expect(req.type).toBe('claim-win')
    })

    it('ReconnectRoomRequest deve ter type reconnect-room e code', () => {
      const req: ReconnectRoomRequest = { type: 'reconnect-room', code: 'ABCD' }
      expect(req.type).toBe('reconnect-room')
      expect(req.code).toBe('ABCD')
    })

    it('ClientToServerRequest deve ser união de todos', () => {
      const requests: ClientToServerRequest[] = [
        { type: 'create-room' },
        { type: 'join-room', code: 'ABCD' },
        { type: 'make-move', col: 3 },
        { type: 'request-rematch' },
        { type: 'forfeit' },
        { type: 'leave-room' },
        { type: 'claim-win' },
        { type: 'reconnect-room', code: 'ABCD' }
      ]
      expect(requests).toHaveLength(8)
    })
  })

  describe('Server -> Client responses', () => {
    it('CreateRoomResponse deve ter success, code, color, state', () => {
      const resp: CreateRoomResponse = {
        success: true,
        type: 'create-room-response',
        code: 'ABCD',
        color: 'red',
        state: {} as GameState,
        localAddresses: ['192.168.1.25']
      }
      expect(resp.success).toBe(true)
      expect(resp.code).toBe('ABCD')
      expect(resp.color).toBe('red')
    })

    it('JoinRoomResponse deve ter success, code, color, state', () => {
      const resp: JoinRoomResponse = {
        success: true,
        type: 'join-room-response',
        code: 'ABCD',
        color: 'blue',
        state: {} as GameState
      }
      expect(resp.color).toBe('blue')
    })

    it('MakeMoveResponse deve ter success, row, state', () => {
      const resp: MakeMoveResponse = {
        success: true,
        type: 'make-move-response',
        row: 5,
        state: {} as GameState
      }
      expect(resp.row).toBe(5)
    })

    it('ClaimWinResponse deve ter type claim-win-response', () => {
      const resp: ClaimWinResponse = { success: true, type: 'claim-win-response' }
      expect(resp.type).toBe('claim-win-response')
    })

    it('LeaveRoomResponse deve ter type leave-room-response', () => {
      const resp: LeaveRoomResponse = { success: true, type: 'leave-room-response' }
      expect(resp.type).toBe('leave-room-response')
    })

    it('Todas responses devem ter success e error opcional', () => {
      const responses: ServerToClientResponse[] = [
        { success: true, type: 'create-room-response', code: 'ABCD', color: 'red', state: {} as GameState },
        { success: true, type: 'join-room-response', code: 'ABCD', color: 'blue', state: {} as GameState },
        { success: true, type: 'make-move-response', row: 5, state: {} as GameState },
        { success: true, type: 'request-rematch-response' },
        { success: true, type: 'forfeit-response' },
        { success: true, type: 'leave-room-response' },
        { success: true, type: 'claim-win-response' },
        { success: true, type: 'reconnect-room-response', code: 'ABCD', color: 'red', state: {} as GameState }
      ]
      responses.forEach(r => {
        expect(typeof r.success).toBe('boolean')
      })
    })
  })

  describe('Broadcast events', () => {
    it('StateUpdateEvent deve ter state', () => {
      const evt: StateUpdateEvent = { type: 'state-update', state: {} as GameState }
      expect(evt.type).toBe('state-update')
    })

    it('PlayerJoinedEvent deve ter color', () => {
      const evt: PlayerJoinedEvent = { type: 'player-joined', color: 'blue' }
      expect(evt.color).toBe('blue')
    })

    it('PlayerDisconnectedEvent deve ter color', () => {
      const evt: PlayerDisconnectedEvent = { type: 'player-disconnected', color: 'red' }
      expect(evt.color).toBe('red')
    })

    it('GamePausedEvent e GameResumedEvent devem ter color', () => {
      const paused: GamePausedEvent = { type: 'game-paused', color: 'blue' }
      const resumed: GameResumedEvent = { type: 'game-resumed', color: 'blue' }
      expect(paused.color).toBe('blue')
      expect(resumed.color).toBe('blue')
    })

    it('RematchRequestedEvent deve ter from', () => {
      const evt: RematchRequestedEvent = { type: 'rematch-requested', from: 'blue' }
      expect(evt.from).toBe('blue')
    })

    it('RematchStartedEvent deve ter state', () => {
      const evt: RematchStartedEvent = { type: 'rematch-started', state: {} as GameState }
      expect(evt.type).toBe('rematch-started')
    })

    it('ColorChangedEvent deve ter color', () => {
      const evt: ColorChangedEvent = { type: 'color-changed', color: 'red' }
      expect(evt.color).toBe('red')
    })

    it('GameEndedEvent deve ter reason e winner opcional', () => {
      const winEvt: GameEndedEvent = { type: 'game-ended', reason: 'win', winner: 'red' }
      const drawEvt: GameEndedEvent = { type: 'game-ended', reason: 'draw' }
      const forfeitEvt: GameEndedEvent = { type: 'game-ended', reason: 'forfeit', winner: 'blue' }
      const disconnectEvt: GameEndedEvent = { type: 'game-ended', reason: 'disconnect', winner: 'red' }
      
      expect(winEvt.reason).toBe('win')
      expect(winEvt.winner).toBe('red')
      expect(drawEvt.reason).toBe('draw')
      expect(forfeitEvt.reason).toBe('forfeit')
      expect(disconnectEvt.reason).toBe('disconnect')
    })
  })

  describe('Socket.IO typed events', () => {
    it('ClientToServerEvents deve ter todos os métodos com callback', () => {
      type Check = keyof ClientToServerEvents
      const events: Check[] = [
        'create-room',
        'join-room',
        'make-move',
        'request-rematch',
        'forfeit',
        'leave-room',
        'claim-win',
        'reconnect-room'
      ]
      expect(events).toHaveLength(8)
    })

    it('ServerToClientEvents deve ter todos os broadcast events', () => {
      type Check = keyof ServerToClientEvents
      const events: Check[] = [
        'state-update',
        'player-joined',
        'player-disconnected',
        'game-paused',
        'game-resumed',
        'rematch-requested',
        'rematch-started',
        'color-changed',
        'game-ended'
      ]
      expect(events).toHaveLength(9)
    })

    it('SocketData deve ter roomCode e color opcionais', () => {
      const data1: SocketData = {}
      const data2: SocketData = { roomCode: 'ABCD' }
      const data3: SocketData = { roomCode: 'ABCD', color: 'red' }
      expect(data1.roomCode).toBeUndefined()
      expect(data2.color).toBeUndefined()
      expect(data3.color).toBe('red')
    })
  })

  describe('Server room types', () => {
    it('Room deve ter code, players, sockets, state, createdAt', () => {
      const room: Room = {
        code: 'ABCD',
        players: { red: 'socket1', blue: null },
        sockets: { red: 'socket1', blue: null },
        state: {} as GameState,
        createdAt: Date.now()
      }
      expect(room.code).toBe('ABCD')
      expect(room.players.red).toBe('socket1')
      expect(room.players.blue).toBeNull()
    })

    it('ServerState deve ter rooms Map', () => {
      const serverState: ServerState = { rooms: new Map() }
      expect(serverState.rooms).toBeInstanceOf(Map)
    })
  })
})
