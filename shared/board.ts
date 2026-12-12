/**
 * Lógica do tabuleiro - funções puras para manipulação do board
 */
import type { Board, Cell, Player } from './types.ts'
import { ROWS, COLS } from './types.ts'

/**
 * Cria um tabuleiro vazio (6 linhas x 7 colunas)
 * Linha 0 = topo, Linha 5 = fundo
 */
export function createBoard(): Board {
  return Array(ROWS).fill(null).map(() => Array(COLS).fill(null))
}

/**
 * Verifica se uma coluna é válida (0-6)
 */
export function isValidColumn(col: number): boolean {
  return col >= 0 && col < COLS
}

/**
 * Verifica se a jogada é válida (coluna existe e não está cheia)
 * A linha 0 é o topo - se estiver ocupada, a coluna está cheia
 */
export function isValidMove(board: Board, col: number): boolean {
  if (!isValidColumn(col)) return false
  return board[0][col] === null
}

/**
 * Retorna todas as colunas onde é possível jogar
 */
export function getValidMoves(board: Board): number[] {
  const moves: number[] = []
  for (let col = 0; col < COLS; col++) {
    if (isValidMove(board, col)) moves.push(col)
  }
  return moves
}

/**
 * Solta uma ficha na coluna especificada
 * Retorna a linha onde a ficha parou, ou -1 se inválido
 * A ficha cai até a última linha vazia da coluna (gravidade)
 */
export function dropDisc(board: Board, col: number, player: Player): number {
  if (!isValidMove(board, col)) return -1

  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row][col] === null) {
      board[row][col] = player
      return row
    }
  }
  return -1
}

/**
 * Verifica se o tabuleiro está cheio (empate)
 */
export function isBoardFull(board: Board): boolean {
  return board[0].every((cell: Cell) => cell !== null)
}

/**
 * Clona o tabuleiro (deep copy)
 */
export function cloneBoard(board: Board): Board {
  return board.map(row => [...row])
}

/**
 * Obtém a célula em uma posição
 */
export function getCell(board: Board, row: number, col: number): Cell {
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return null
  return board[row][col]
}

/**
 * Define a célula em uma posição (para testes)
 */
export function setCell(board: Board, row: number, col: number, player: Player): boolean {
  if (row < 0 || row >= ROWS || col < 0 || col >= COLS) return false
  board[row][col] = player
  return true
}
