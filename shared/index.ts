/**
 * Motor do Connect Four - API pública
 * 
 * Este módulo contém toda a lógica de regras do jogo,
 * independente de interface ou rede.
 * 
 * Usado tanto pelo cliente (React) quanto pelo servidor (Node/Socket.IO)
 */

// Tipos do motor
export type {
  Player,
  Cell,
  Board,
  Position,
  GameState,
  MoveResult,
  RoomInfo
} from './types.ts'

export {
  ROWS,
  COLS,
  WIN_LENGTH,
  PLAYERS,
  INITIAL_SCORES,
  INITIAL_REMATCH,
  otherPlayer
} from './types.ts'

// Board
export {
  createBoard,
  isValidColumn,
  isValidMove,
  getValidMoves,
  dropDisc,
  isBoardFull,
  cloneBoard,
  getCell,
  setCell
} from './board.ts'

// Win detection
export {
  checkWin,
  checkDraw
} from './win.ts'

// Game state
export {
  createInitialState,
  createRematchState,
  makeMove,
  requestRematch,
  forfeit,
  resetRematchRequest
} from './game.ts'

// Protocolo de rede (Socket.IO)
export type {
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
  BaseResponse,
  CreateRoomResponse,
  JoinRoomResponse,
  MakeMoveResponse,
  RequestRematchResponse,
  ForfeitResponse,
  LeaveRoomResponse,
  ClaimWinResponse,
  ReconnectRoomResponse,
  ServerToClientResponse,
  // Broadcast events
  StateUpdateEvent,
  PlayerJoinedEvent,
  PlayerDisconnectedEvent,
  GamePausedEvent,
  GameResumedEvent,
  RematchRequestedEvent,
  RematchStartedEvent,
  ColorChangedEvent,
  GameEndedEvent,
  ServerBroadcastEvent,
  // Socket.IO typed events
  ClientToServerEvents,
  ServerToClientEvents,
  SocketData,
  // Server room types
  Room,
  ServerState
} from './protocol.ts'
