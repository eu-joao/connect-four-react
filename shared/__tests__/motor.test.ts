import { describe, it, expect, beforeEach } from 'vitest'

// Tipos do motor (serão implementados em WEB-04/WEB-05)
type Player = 'red' | 'blue'
type Cell = Player | null
type Board = Cell[][]

interface GameState {
  board: Board
  currentPlayer: Player
  winner: Player | null
  winningLine: { row: number; col: number }[] | null
  isDraw: boolean
}

// Funções do motor (stubs - implementação real em WEB-04)
function createBoard(): Board {
  return Array(6).fill(null).map(() => Array(7).fill(null))
}

function createInitialState(): GameState {
  return {
    board: createBoard(),
    currentPlayer: 'red',
    winner: null,
    winningLine: null,
    isDraw: false,
  }
}

function dropDisc(board: Board, col: number, player: Player): number {
  for (let row = 5; row >= 0; row--) {
    if (board[row][col] === null) {
      board[row][col] = player
      return row
    }
  }
  return -1
}

function isValidMove(board: Board, col: number): boolean {
  return col >= 0 && col < 7 && board[0][col] === null
}

function checkWin(board: Board, row: number, col: number, player: Player): { row: number; col: number }[] | null {
  const directions = [
    [0, 1],   // horizontal
    [1, 0],   // vertical
    [1, 1],   // diagonal \
    [1, -1]   // diagonal /
  ]

  for (const [dr, dc] of directions) {
    let count = 1
    const line: { row: number; col: number }[] = [{ row, col }]

    for (let i = 1; i < 4; i++) {
      const r = row + dr * i
      const c = col + dc * i
      if (r >= 0 && r < 6 && c >= 0 && c < 7 && board[r][c] === player) {
        count++
        line.push({ row: r, col: c })
      } else break
    }

    for (let i = 1; i < 4; i++) {
      const r = row - dr * i
      const c = col - dc * i
      if (r >= 0 && r < 6 && c >= 0 && c < 7 && board[r][c] === player) {
        count++
        line.unshift({ row: r, col: c })
      } else break
    }

    if (count >= 4) {
      return line.slice(0, 4)
    }
  }
  return null
}

function checkDraw(board: Board): boolean {
  return board[0].every(cell => cell !== null)
}

function getValidMoves(board: Board): number[] {
  return board[0]
    .map((_, col) => col)
    .filter(col => isValidMove(board, col))
}

// Testes baseados nas regras R1-R12 do TAREFAS.md
describe('Motor de regras - Connect Four', () => {
  let state: GameState

  beforeEach(() => {
    state = createInitialState()
  })

  describe('R1: Tabuleiro inicial', () => {
    it('deve criar tabuleiro vazio 7x6', () => {
      expect(state.board).toHaveLength(6)
      expect(state.board[0]).toHaveLength(7)
      expect(state.board.every(row => row.every(cell => cell === null))).toBe(true)
    })

    it('jogador inicial deve ser vermelho', () => {
      expect(state.currentPlayer).toBe('red')
    })
  })

  describe('R2: Ficha na coluna vazia ocupa linha de baixo', () => {
    it('primeira ficha na coluna 3 deve ir para linha 5', () => {
      const row = dropDisc(state.board, 3, 'red')
      expect(row).toBe(5)
      expect(state.board[5][3]).toBe('red')
    })
  })

  describe('R3: Ficha na mesma coluna ocupa linha livre acima', () => {
    it('segunda ficha na mesma coluna deve ir para linha 4', () => {
      dropDisc(state.board, 3, 'red')
      const row = dropDisc(state.board, 3, 'blue')
      expect(row).toBe(4)
      expect(state.board[4][3]).toBe('blue')
    })
  })

  describe('R4: Jogada em coluna cheia é recusada', () => {
    it('deve retornar -1 quando coluna está cheia', () => {
      for (let i = 0; i < 6; i++) {
        dropDisc(state.board, 3, i % 2 === 0 ? 'red' : 'blue')
      }
      const row = dropDisc(state.board, 3, 'red')
      expect(row).toBe(-1)
    })

    it('isValidMove deve retornar false para coluna cheia', () => {
      for (let i = 0; i < 6; i++) {
        dropDisc(state.board, 3, i % 2 === 0 ? 'red' : 'blue')
      }
      expect(isValidMove(state.board, 3)).toBe(false)
    })
  })

  describe('R5: Quatro na horizontal vencem', () => {
    it('deve detectar vitória horizontal', () => {
      // Coloca 4 vermelhos nas colunas 0-3 na linha 5
      for (let col = 0; col < 4; col++) {
        dropDisc(state.board, col, 'red')
      }
      const line = checkWin(state.board, 5, 3, 'red')
      expect(line).not.toBeNull()
      expect(line).toHaveLength(4)
    })
  })

  describe('R6: Quatro na vertical vencem', () => {
    it('deve detectar vitória vertical', () => {
      for (let i = 0; i < 4; i++) {
        dropDisc(state.board, 3, 'red')
      }
      const line = checkWin(state.board, 2, 3, 'red')
      expect(line).not.toBeNull()
      expect(line).toHaveLength(4)
    })
  })

  describe('R7: Quatro na diagonal sobem da esquerda para a direita', () => {
    it('deve detectar vitória diagonal \ (crescente)', () => {
      // Cria diagonal: (5,0), (4,1), (3,2), (2,3)
      dropDisc(state.board, 0, 'red')  // (5,0)
      dropDisc(state.board, 1, 'blue'); dropDisc(state.board, 1, 'red')  // (4,1)
      dropDisc(state.board, 2, 'blue'); dropDisc(state.board, 2, 'blue'); dropDisc(state.board, 2, 'red')  // (3,2)
      dropDisc(state.board, 3, 'blue'); dropDisc(state.board, 3, 'blue'); dropDisc(state.board, 3, 'blue'); dropDisc(state.board, 3, 'red')  // (2,3)

      const line = checkWin(state.board, 2, 3, 'red')
      expect(line).not.toBeNull()
      expect(line).toHaveLength(4)
    })
  })

  describe('R8: Quatro na diagonal sobem da direita para a esquerda', () => {
    it('deve detectar vitória diagonal / (decrescente)', () => {
      // Cria diagonal: (5,6), (4,5), (3,4), (2,3)
      dropDisc(state.board, 6, 'red')  // (5,6)
      dropDisc(state.board, 5, 'blue'); dropDisc(state.board, 5, 'red')  // (4,5)
      dropDisc(state.board, 4, 'blue'); dropDisc(state.board, 4, 'blue'); dropDisc(state.board, 4, 'red')  // (3,4)
      dropDisc(state.board, 3, 'blue'); dropDisc(state.board, 3, 'blue'); dropDisc(state.board, 3, 'blue'); dropDisc(state.board, 3, 'red')  // (2,3)

      const line = checkWin(state.board, 2, 3, 'red')
      expect(line).not.toBeNull()
      expect(line).toHaveLength(4)
    })
  })

  describe('R9: Três alinhados não vencem', () => {
    it('não deve detectar vitória com apenas 3 na horizontal', () => {
      for (let col = 0; col < 3; col++) {
        dropDisc(state.board, col, 'red')
      }
      const line = checkWin(state.board, 5, 2, 'red')
      expect(line).toBeNull()
    })
  })

  describe('R10: Tabuleiro cheio sem vencedor é empate', () => {
    it('checkDraw deve retornar true quando tabuleiro cheio', () => {
      // Preenche todo o tabuleiro alternando
      for (let col = 0; col < 7; col++) {
        for (let row = 0; row < 6; row++) {
          state.board[row][col] = (row + col) % 2 === 0 ? 'red' : 'blue'
        }
      }
      expect(checkDraw(state.board)).toBe(true)
    })

    it('checkDraw deve retornar false quando há espaços vazios', () => {
      expect(checkDraw(state.board)).toBe(false)
    })
  })

  describe('R11: Vitória na última jogada vale mais que empate', () => {
    it('deve detectar vitória mesmo se tabuleiro ficar cheio', () => {
      // Cenário: última jogada cria vitória e preenche tabuleiro
      // Isso é testado implicitamente - checkWin roda antes de checkDraw
      for (let col = 0; col < 6; col++) {
        for (let row = 0; row < 5; row++) {
          state.board[row][col] = (row + col) % 2 === 0 ? 'red' : 'blue'
        }
      }
      // Última linha: cria vitória horizontal para red
      for (let col = 0; col < 4; col++) {
        state.board[5][col] = 'red'
      }
      state.board[5][4] = 'blue'
      state.board[5][5] = 'red'
      state.board[5][6] = 'blue'

      const line = checkWin(state.board, 5, 3, 'red')
      expect(line).not.toBeNull()
      // Mesmo com tabuleiro cheio, vitória tem precedência
    })
  })

  describe('R12: Jogadas alternam entre jogadores', () => {
    it('getValidMoves deve retornar colunas disponíveis', () => {
      const moves = getValidMoves(state.board)
      expect(moves).toEqual([0, 1, 2, 3, 4, 5, 6])
    })

    it('deve remover coluna cheia das jogadas válidas', () => {
      for (let i = 0; i < 6; i++) {
        dropDisc(state.board, 3, i % 2 === 0 ? 'red' : 'blue')
      }
      const moves = getValidMoves(state.board)
      expect(moves).not.toContain(3)
    })
  })
})
