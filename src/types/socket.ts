import type { 
  ClientToServerEvents, 
  ServerToClientEvents,
  CreateRoomResponse,
  JoinRoomResponse,
  MakeMoveResponse,
  RequestRematchResponse,
  ForfeitResponse,
  ReconnectRoomResponse,
  StateUpdateEvent,
  PlayerJoinedEvent,
  PlayerDisconnectedEvent,
  RematchRequestedEvent,
  RematchStartedEvent,
  ColorChangedEvent,
  GameEndedEvent
} from '../../shared/protocol'

// Tipos para o socket.io client tipado
export type TypedSocket = import('socket.io-client').Socket<
  ServerToClientEvents,
  ClientToServerEvents
>

// Tipos de resposta simplificados para uso no frontend
export type RoomResponse = CreateRoomResponse | JoinRoomResponse
export type GameResponse = MakeMoveResponse | RequestRematchResponse | ForfeitResponse | ReconnectRoomResponse

// Eventos de broadcast
export type BroadcastEvent = 
  | StateUpdateEvent 
  | PlayerJoinedEvent 
  | PlayerDisconnectedEvent 
  | RematchRequestedEvent 
  | RematchStartedEvent 
  | ColorChangedEvent 
  | GameEndedEvent

// Estado da conexão
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

// Tipos para o contexto do socket
export interface SocketContextValue {
  socket: TypedSocket | null
  status: ConnectionStatus
  error: string | null
  roomCode: string | null
  color: 'red' | 'blue' | null
  isHost: boolean
  gameState: import('../../shared/types').GameState | null
  createRoom: () => Promise<RoomResponse>
  joinRoom: (code: string) => Promise<RoomResponse>
  makeMove: (col: number) => Promise<GameResponse>
  requestRematch: () => Promise<GameResponse>
  forfeit: () => Promise<GameResponse>
  reconnectRoom: (code: string) => Promise<ReconnectRoomResponse>
  disconnect: () => void
}
