/**
 * Detecção de vitória - verifica 4 em linha nas 4 direções
 */
import type { Board, Player, Position } from './types.ts'
import { ROWS, COLS, WIN_LENGTH } from './types.ts'

// Direções: [deltaRow, deltaCol]
// Horizontal: [0, 1], Vertical: [1, 0], Diagonal \: [1, 1], Diagonal /: [1, -1]
const DIRECTIONS: [number, number][] = [
  [0, 1],   // horizontal
  [1, 0],   // vertical
  [1, 1],   // diagonal \ (crescente)
  [1, -1]   // diagonal / (decrescente)
]

/**
 * Verifica se houve vitória a partir da última jogada
 * Retorna a linha vencedora (array de 4 posições) ordenada da base para o topo
 * (menor row primeiro = mais embaixo no tabuleiro)
 */
export function checkWin(board: Board, lastRow: number, lastCol: number, player: Player): Position[] | null {
  for (const [dr, dc] of DIRECTIONS) {
    const line: Position[] = [{ row: lastRow, col: lastCol }]
    let count = 1

    // Verifica na direção positiva (dr, dc)
    for (let i = 1; i < WIN_LENGTH; i++) {
      const r = lastRow + dr * i
      const c = lastCol + dc * i
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
        count++
        line.push({ row: r, col: c })
      } else break
    }

    // Verifica na direção negativa (-dr, -dc)
    for (let i = 1; i < WIN_LENGTH; i++) {
      const r = lastRow - dr * i
      const c = lastCol - dc * i
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && board[r][c] === player) {
        count++
        line.unshift({ row: r, col: c })
      } else break
    }

    if (count >= WIN_LENGTH) {
      // Ordena da base (row maior) para o topo (row menor) para consistência
      // Mas mantém a ordem natural da linha (horizontal: esq->dir, vertical: baixo->cima)
      const sorted = line.slice(0, WIN_LENGTH).sort((a, b) => {
        // Para vertical e diagonais: maior row primeiro (mais embaixo)
        // Para horizontal: menor col primeiro (mais à esquerda)
        if (dr === 0) return a.col - b.col // horizontal: esquerda para direita
        return b.row - a.row // vertical/diagonal: baixo para cima
      })
      return sorted
    }
  }
  return null
}

/**
 * Verifica empate (tabuleiro cheio sem vencedor)
 */
export function checkDraw(board: Board): boolean {
  return board[0].every((cell: Player | null) => cell !== null)
}
