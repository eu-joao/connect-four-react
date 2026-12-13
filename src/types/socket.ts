import type { Socket } from 'socket.io-client'
import type { 
  ClientToServerEvents, 
  ServerToClientEvents,
  CreateRoomResponse,
  JoinRoomResponse,
  MakeMoveResponse,
  RequestRematchResponse,
  ForfeitResponse,
  LeaveRoomResponse,
  ReconnectRoomResponse,
  ClaimWinResponse,
} from '../../shared/protocol'
import type { GameState, Player } from '../../shared/types'

export type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

export interface SocketContextValue {
  socket: TypedSocket | null
  status: ConnectionStatus
  error: string | null
  roomCode: string | null
  localAddresses: string[]
  color: 'red' | 'blue' | null
  isHost: boolean
  gameState: GameState | null
  opponentConnected: boolean
  paused: boolean
  disconnectedColor: Player | null
  createRoom: () => Promise<CreateRoomResponse>
  joinRoom: (code: string) => Promise<JoinRoomResponse>
  makeMove: (col: number) => Promise<MakeMoveResponse>
  requestRematch: () => Promise<RequestRematchResponse>
  forfeit: () => Promise<ForfeitResponse>
  claimWin: () => Promise<ClaimWinResponse>
  reconnectRoom: (code: string) => Promise<ReconnectRoomResponse>
  leaveRoom: () => Promise<LeaveRoomResponse>
}
