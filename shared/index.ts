/**
 * Motor do Connect Four - API pública
 * 
 * Este módulo contém toda a lógica de regras do jogo,
 * independente de interface ou rede.
 * 
 * Usado tanto pelo cliente (React) quanto pelo servidor (Node/Socket.IO)
 */

// Tipos
export type {
  Player,
  Cell,
  Board,
  Position,
  GameState,
  MoveResult,
  RoomInfo
} from './types'

export {
  ROWS,
  COLS,
  WIN_LENGTH,
  PLAYERS,
  INITIAL_SCORES,
  INITIAL_REMATCH,
  otherPlayer
} from './types'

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
} from './board'

// Win detection
export {
  checkWin,
  checkDraw
} from './win'

// Game state
export {
  createInitialState,
  createRematchState,
  makeMove,
  requestRematch,
  forfeit,
  resetRematchRequest
} from './game'
