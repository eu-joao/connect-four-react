/**
 * Protocolo de comunicação Cliente-Servidor (Socket.IO)
 * 
 * Tipos compartilhados para mensagens de rede.
 * Cliente e servidor importam os mesmos tipos - sem 'any'.
 */

import type { Player, GameState } from './types.ts'

// ============================================
// EVENTOS: Cliente -> Servidor
// ============================================

/** Cria uma nova sala */
export interface CreateRoomRequest {
  type: 'create-room'
}

/** Entra em uma sala existente */
export interface JoinRoomRequest {
  type: 'join-room'
  code: string
}

/** Faz uma jogada na coluna especificada */
export interface MakeMoveRequest {
  type: 'make-move'
  col: number
}

/** Solicita revanche */
export interface RequestRematchRequest {
  type: 'request-rematch'
}

/** Desiste da partida (forfeit) */
export interface ForfeitRequest {
  type: 'forfeit'
}

/** Sai da sala e volta ao menu */
export interface LeaveRoomRequest {
  type: 'leave-room'
}

/** Encerra a partida e vence por desconexão do adversário */
export interface ClaimWinRequest {
  type: 'claim-win'
}

/** Reconecta a uma sala após queda */
export interface ReconnectRoomRequest {
  type: 'reconnect-room'
  code: string
}

/** União de todas as requisições do cliente */
export type ClientToServerRequest =
  | CreateRoomRequest
  | JoinRoomRequest
  | MakeMoveRequest
  | RequestRematchRequest
  | ForfeitRequest
  | LeaveRoomRequest
  | ClaimWinRequest
  | ReconnectRoomRequest

// ============================================
// EVENTOS: Servidor -> Cliente
// ============================================

/** Resposta genérica com sucesso/erro */
export interface BaseResponse {
  success: boolean
  error?: string
}

/** Resposta de criação de sala */
export interface CreateRoomResponse extends BaseResponse {
  type: 'create-room-response'
  code?: string
  color?: Player
  state?: GameState
  localAddresses?: string[]
  opponentConnected?: boolean
  paused?: boolean
  disconnectedColor?: Player | null
}

/** Resposta de entrada na sala */
export interface JoinRoomResponse extends BaseResponse {
  type: 'join-room-response'
  code?: string
  color?: Player
  state?: GameState
  localAddresses?: string[]
  opponentConnected?: boolean
  paused?: boolean
  disconnectedColor?: Player | null
}

/** Resposta de jogada */
export interface MakeMoveResponse extends BaseResponse {
  type: 'make-move-response'
  row?: number
  state?: GameState
}

/** Resposta de revanche */
export interface RequestRematchResponse extends BaseResponse {
  type: 'request-rematch-response'
}

/** Resposta de desistência */
export interface ForfeitResponse extends BaseResponse {
  type: 'forfeit-response'
}

/** Resposta à saída da sala */
export interface LeaveRoomResponse extends BaseResponse {
  type: 'leave-room-response'
}

/** Resposta para reivindicar vitória após desconexão */
export interface ClaimWinResponse extends BaseResponse {
  type: 'claim-win-response'
}

/** Resposta de reconexão */
export interface ReconnectRoomResponse extends BaseResponse {
  type: 'reconnect-room-response'
  code?: string
  color?: Player
  state?: GameState
  localAddresses?: string[]
  opponentConnected?: boolean
  paused?: boolean
  disconnectedColor?: Player | null
}

/** União de todas as respostas do servidor */
export type ServerToClientResponse =
  | CreateRoomResponse
  | JoinRoomResponse
  | MakeMoveResponse
  | RequestRematchResponse
  | ForfeitResponse
  | LeaveRoomResponse
  | ClaimWinResponse
  | ReconnectRoomResponse

// ============================================
// EVENTOS: Broadcast (Servidor -> Todos na sala)
// ============================================

/** Estado da partida atualizado */
export interface StateUpdateEvent {
  type: 'state-update'
  state: GameState
}

/** Outro jogador entrou na sala */
export interface PlayerJoinedEvent {
  type: 'player-joined'
  color: Player
}

/** Jogador desconectou */
export interface PlayerDisconnectedEvent {
  type: 'player-disconnected'
  color: Player
}

/** Partida pausada porque um jogador desconectou */
export interface GamePausedEvent {
  type: 'game-paused'
  color: Player
}

/** Partida retomada após a reconexão */
export interface GameResumedEvent {
  type: 'game-resumed'
  color: Player
}

/** Outro jogador pediu revanche */
export interface RematchRequestedEvent {
  type: 'rematch-requested'
  from: Player
}

/** Revanche confirmada - jogo reiniciou */
export interface RematchStartedEvent {
  type: 'rematch-started'
  state: GameState
}

/** Cor do jogador mudou (após revanche) */
export interface ColorChangedEvent {
  type: 'color-changed'
  color: Player
}

/** Partida terminou */
export interface GameEndedEvent {
  type: 'game-ended'
  reason: 'win' | 'draw' | 'forfeit' | 'disconnect'
  winner?: Player
}

/** União de todos os eventos de broadcast */
export type ServerBroadcastEvent =
  | StateUpdateEvent
  | PlayerJoinedEvent
  | PlayerDisconnectedEvent
  | GamePausedEvent
  | GameResumedEvent
  | RematchRequestedEvent
  | RematchStartedEvent
  | ColorChangedEvent
  | GameEndedEvent

// ============================================
// MAPA DE EVENTOS PARA TIPAGEM SEGURA DO SOCKET.IO
// ============================================

/** Eventos que o cliente emite para o servidor */
export interface ClientToServerEvents {
  'create-room': (callback: (response: CreateRoomResponse) => void) => void
  'join-room': (data: JoinRoomRequest, callback: (response: JoinRoomResponse) => void) => void
  'make-move': (data: MakeMoveRequest, callback: (response: MakeMoveResponse) => void) => void
  'request-rematch': (callback: (response: RequestRematchResponse) => void) => void
  'forfeit': (callback: (response: ForfeitResponse) => void) => void
  'leave-room': (data: LeaveRoomRequest, callback: (response: LeaveRoomResponse) => void) => void
  'claim-win': (callback: (response: ClaimWinResponse) => void) => void
  'reconnect-room': (data: ReconnectRoomRequest, callback: (response: ReconnectRoomResponse) => void) => void
}

/** Eventos que o servidor emite para o cliente */
export interface ServerToClientEvents {
  'state-update': (data: StateUpdateEvent) => void
  'player-joined': (data: PlayerJoinedEvent) => void
  'player-disconnected': (data: PlayerDisconnectedEvent) => void
  'game-paused': (data: GamePausedEvent) => void
  'game-resumed': (data: GameResumedEvent) => void
  'rematch-requested': (data: RematchRequestedEvent) => void
  'rematch-started': (data: RematchStartedEvent) => void
  'color-changed': (data: ColorChangedEvent) => void
  'game-ended': (data: GameEndedEvent) => void
}

/** Dados anexados ao socket */
export interface SocketData {
  roomCode?: string
  color?: Player
}

// ============================================
// TIPOS AUXILIARES PARA SALA (lado servidor)
// ============================================

export interface Room {
  code: string
  players: Record<Player, string | null>
  sockets: Record<Player, string | null>
  state: GameState
  createdAt: number
  paused?: boolean
  disconnectedColor?: Player | null
}

export interface ServerState {
  rooms: Map<string, Room>
}
