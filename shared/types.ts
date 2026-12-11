/**
 * Tipos compartilhados do motor do Connect Four
 */

export type Player = 'red' | 'blue'
export type Cell = Player | null
export type Board = Cell[][]

export interface Position {
  row: number
  col: number
}

export interface GameState {
  board: Board
  currentPlayer: Player
  winner: Player | null
  winningLine: Position[] | null
  isDraw: boolean
  scores: Record<Player, number>
  rematchRequested: Record<Player, boolean>
}

export interface MoveResult {
  success: boolean
  row?: number
  state?: GameState
  error?: string
}

export interface RoomInfo {
  code: string
  players: Record<Player, string | null>
  state: GameState
}

export const ROWS = 6
export const COLS = 7
export const WIN_LENGTH = 4

export const PLAYERS: Player[] = ['red', 'blue']
export const INITIAL_SCORES: Record<Player, number> = { red: 0, blue: 0 }
export const INITIAL_REMATCH: Record<Player, boolean> = { red: false, blue: false }

export function otherPlayer(player: Player): Player {
  return player === 'red' ? 'blue' : 'red'
}
