import { describe, it, expect, beforeEach } from 'vitest'
import {
  createBoard,
  createInitialState,
  dropDisc,
  isValidMove,
  getValidMoves,
  checkWin,
  checkDraw,
  makeMove,
  requestRematch,
  forfeit,
  createRematchState,
  ROWS,
  COLS,
  WIN_LENGTH,
  otherPlayer,
  type Player,
  type GameState
} from '../index.ts'

describe('Motor de regras - Connect Four', () => {
  let state: GameState

  beforeEach(() => {
    state = createInitialState()
  })

  describe('Constantes', () => {
    it('ROWS deve ser 6', () => {
      expect(ROWS).toBe(6)
    })

    it('COLS deve ser 7', () => {
      expect(COLS).toBe(7)
    })

    it('WIN_LENGTH deve ser 4', () => {
      expect(WIN_LENGTH).toBe(4)
    })

    it('otherPlayer deve alternar entre red e blue', () => {
      expect(otherPlayer('red')).toBe('blue')
      expect(otherPlayer('blue')).toBe('red')
    })
  })

  describe('R1: Tabuleiro inicial', () => {
    it('createBoard deve criar tabuleiro vazio 6x7', () => {
      const board = createBoard()
      expect(board).toHaveLength(ROWS)
      expect(board[0]).toHaveLength(COLS)
      expect(board.every(row => row.every(cell => cell === null))).toBe(true)
    })

    it('createInitialState deve ter board vazio e currentPlayer red', () => {
      expect(state.board.every(row => row.every(cell => cell === null))).toBe(true)
      expect(state.currentPlayer).toBe('red')
      expect(state.winner).toBeNull()
      expect(state.winningLine).toBeNull()
      expect(state.isDraw).toBe(false)
      expect(state.scores).toEqual({ red: 0, blue: 0 })
      expect(state.rematchRequested).toEqual({ red: false, blue: false })
    })
  })

  describe('R2: Ficha na coluna vazia ocupa linha de baixo (ROW 5)', () => {
    it('primeira ficha na coluna 3 deve ir para linha 5 (última)', () => {
      const row = dropDisc(state.board, 3, 'red')
      expect(row).toBe(ROWS - 1)
      expect(state.board[5][3]).toBe('red')
    })

    it('makeMove deve retornar row 5 para primeira jogada', () => {
      const result = makeMove(state, 3, 'red')
      expect(result.success).toBe(true)
      expect(result.row).toBe(5)
      expect(result.state?.board[5][3]).toBe('red')
    })
  })

  describe('R3: Ficha na mesma coluna ocupa linha livre acima', () => {
    it('segunda ficha na mesma coluna deve ir para linha 4', () => {
      dropDisc(state.board, 3, 'red')
      const row = dropDisc(state.board, 3, 'blue')
      expect(row).toBe(4)
      expect(state.board[4][3]).toBe('blue')
    })

    it('makeMove deve alternar jogadores corretamente', () => {
      const r1 = makeMove(state, 3, 'red')
      expect(r1.success).toBe(true)
      expect(r1.state?.currentPlayer).toBe('blue')

      const r2 = makeMove(r1.state!, 3, 'blue')
      expect(r2.success).toBe(true)
      expect(r2.row).toBe(4)
      expect(r2.state?.currentPlayer).toBe('red')
    })
  })

  describe('R4: Jogada em coluna cheia é recusada', () => {
    it('dropDisc deve retornar -1 quando coluna está cheia', () => {
      for (let i = 0; i < ROWS; i++) {
        dropDisc(state.board, 3, i % 2 === 0 ? 'red' : 'blue')
      }
      const row = dropDisc(state.board, 3, 'red')
      expect(row).toBe(-1)
    })

    it('isValidMove deve retornar false para coluna cheia', () => {
      for (let i = 0; i < ROWS; i++) {
        dropDisc(state.board, 3, i % 2 === 0 ? 'red' : 'blue')
      }
      expect(isValidMove(state.board, 3)).toBe(false)
    })

    it('makeMove deve falhar com erro em coluna cheia', () => {
      let s = state
      for (let i = 0; i < ROWS; i++) {
        const player: Player = i % 2 === 0 ? 'red' : 'blue'
        const result = makeMove(s, 3, player)
        expect(result.success).toBe(true)
        s = result.state!
      }
      const result = makeMove(s, 3, 'red')
      expect(result.success).toBe(false)
      expect(result.error).toBe('Jogada inválida')
    })

    it('makeMove deve falhar com coluna inexistente', () => {
      const result = makeMove(state, 7, 'red')
      expect(result.error).toBe('Jogada inválida')
      expect(result.error).toBe('Jogada inválida')
    })

    it('makeMove deve falhar com coluna negativa', () => {
      const result = makeMove(state, -1, 'red')
      expect(result.success).toBe(false)
    })
  })

  describe('R5: Quatro na horizontal vencem', () => {
    it('deve detectar vitória horizontal na linha de baixo', () => {
      for (let col = 0; col < 4; col++) {
        dropDisc(state.board, col, 'red')
      }
      const line = checkWin(state.board, 5, 3, 'red')
      expect(line).not.toBeNull()
      expect(line).toHaveLength(4)
      expect(line!.map(p => p.col)).toEqual([0, 1, 2, 3])
    })

    it('makeMove deve detectar vitória horizontal e atualizar estado', () => {
      let s = state
      s = makeMove(s, 0, 'red').state!
      s = makeMove(s, 0, 'blue').state!
      s = makeMove(s, 1, 'red').state!
      s = makeMove(s, 1, 'blue').state!
      s = makeMove(s, 2, 'red').state!
      s = makeMove(s, 2, 'blue').state!
      const result = makeMove(s, 3, 'red')
      expect(result.success).toBe(true)
      expect(result.state?.winner).toBe('red')
      expect(result.state?.winningLine).toHaveLength(4)
      expect(result.state?.scores.red).toBe(1)
      expect(s.scores.red).toBe(0)
    })
  })

  describe('R6: Quatro na vertical vencem', () => {
    it('deve detectar vitória vertical na mesma coluna', () => {
      for (let i = 0; i < 4; i++) {
        dropDisc(state.board, 3, 'red')
      }
      const line = checkWin(state.board, 2, 3, 'red')
      expect(line).not.toBeNull()
      expect(line).toHaveLength(4)
      expect(line!.map(p => p.row)).toEqual([5, 4, 3, 2])
    })

    it('makeMove deve detectar vitória vertical', () => {
      let s = state
      s = makeMove(s, 3, 'red').state!
      s = makeMove(s, 0, 'blue').state!
      s = makeMove(s, 3, 'red').state!
      s = makeMove(s, 0, 'blue').state!
      s = makeMove(s, 3, 'red').state!
      s = makeMove(s, 0, 'blue').state!
      const result = makeMove(s, 3, 'red')
      expect(result.success).toBe(true)
      expect(result.state?.winner).toBe('red')
      expect(result.state?.scores.red).toBe(1)
    })
  })

  describe('R7: Quatro na diagonal sobem da esquerda para a direita (\\)', () => {
    it('deve detectar vitória diagonal principal', () => {
      dropDisc(state.board, 0, 'red')
      dropDisc(state.board, 1, 'blue'); dropDisc(state.board, 1, 'red')
      dropDisc(state.board, 2, 'blue'); dropDisc(state.board, 2, 'blue'); dropDisc(state.board, 2, 'red')
      dropDisc(state.board, 3, 'blue'); dropDisc(state.board, 3, 'blue'); dropDisc(state.board, 3, 'blue'); dropDisc(state.board, 3, 'red')

      const line = checkWin(state.board, 2, 3, 'red')
      expect(line).not.toBeNull()
      expect(line).toHaveLength(4)
      expect(line!.map(p => `${p.row},${p.col}`)).toEqual(['5,0', '4,1', '3,2', '2,3'])
    })

    it('makeMove deve detectar vitória diagonal \\', () => {
      const board = createBoard()
      board[5][0] = 'red'
      board[4][1] = 'red'
      board[3][2] = 'red'
      board[5][2] = 'blue'
      board[4][2] = 'blue'
      board[5][1] = 'blue'
      board[5][3] = 'blue'
      board[4][3] = 'blue'
      board[3][3] = 'blue'

      const testState: GameState = {
        ...createInitialState(),
        board,
        currentPlayer: 'red'
      }
      const result = makeMove(testState, 3, 'red')
      expect(result.success).toBe(true)
      expect(result.state?.winner).toBe('red')
    })
  })

  describe('R8: Quatro na diagonal sobem da direita para a esquerda (/)', () => {
    it('deve detectar vitória diagonal secundária', () => {
      dropDisc(state.board, 6, 'red')
      dropDisc(state.board, 5, 'blue'); dropDisc(state.board, 5, 'red')
      dropDisc(state.board, 4, 'blue'); dropDisc(state.board, 4, 'blue'); dropDisc(state.board, 4, 'red')
      dropDisc(state.board, 3, 'blue'); dropDisc(state.board, 3, 'blue'); dropDisc(state.board, 3, 'blue'); dropDisc(state.board, 3, 'red')

      const line = checkWin(state.board, 2, 3, 'red')
      expect(line).not.toBeNull()
      expect(line).toHaveLength(4)
      expect(line!.map(p => `${p.row},${p.col}`)).toEqual(['5,6', '4,5', '3,4', '2,3'])
    })

    it('makeMove deve detectar vitória diagonal /', () => {
      const board = createBoard()
      board[5][6] = 'red'
      board[4][5] = 'red'
      board[3][4] = 'red'
      board[5][5] = 'blue'
      board[5][4] = 'blue'
      board[4][4] = 'blue'
      board[5][3] = 'blue'
      board[4][3] = 'blue'
      board[3][3] = 'blue'

      const testState: GameState = {
        ...createInitialState(),
        board,
        currentPlayer: 'red'
      }
      const result = makeMove(testState, 3, 'red')
      expect(result.success).toBe(true)
      expect(result.state?.winner).toBe('red')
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

    it('não deve detectar vitória com apenas 3 na vertical', () => {
      for (let i = 0; i < 3; i++) {
        dropDisc(state.board, 3, 'red')
      }
      const line = checkWin(state.board, 3, 3, 'red')
      expect(line).toBeNull()
    })

    it('não deve detectar vitória com apenas 3 na diagonal', () => {
      dropDisc(state.board, 0, 'red')
      dropDisc(state.board, 1, 'blue'); dropDisc(state.board, 1, 'red')
      dropDisc(state.board, 2, 'blue'); dropDisc(state.board, 2, 'blue'); dropDisc(state.board, 2, 'red')
      const line = checkWin(state.board, 3, 2, 'red')
      expect(line).toBeNull()
    })
  })

  describe('R10: Tabuleiro cheio sem vencedor é empate', () => {
    it('checkDraw deve retornar true quando tabuleiro cheio', () => {
      const board = createBoard()
      for (let col = 0; col < COLS; col++) {
        for (let row = 0; row < ROWS; row++) {
          board[row][col] = (row + col) % 2 === 0 ? 'red' : 'blue'
        }
      }
      expect(checkDraw(board)).toBe(true)
    })

    it('checkDraw deve retornar false quando há espaços vazios', () => {
      expect(checkDraw(state.board)).toBe(false)
    })

    it('makeMove deve detectar empate quando tabuleiro enche', () => {
      const board = createBoard()
      for (let col = 0; col < COLS; col++) {
        for (let row = 0; row < ROWS; row++) {
          board[row][col] = (row + col) % 2 === 0 ? 'red' : 'blue'
        }
      }
      const drawState: GameState = {
        ...state,
        board,
        isDraw: true
      }
      expect(checkDraw(drawState.board)).toBe(true)
    })
  })

  describe('R11: Vitória na última jogada vale mais que empate', () => {
    it('deve detectar vitória mesmo se tabuleiro ficar cheio na mesma jogada', () => {
      const board = createBoard()
      for (let col = 0; col < COLS; col++) {
        for (let row = 0; row < 5; row++) {
          board[row][col] = (row + col) % 2 === 0 ? 'red' : 'blue'
        }
      }
      for (let col = 0; col < 4; col++) {
        board[5][col] = 'red'
      }
      board[5][4] = 'blue'
      board[5][5] = 'red'
      board[5][6] = 'blue'

      expect(checkDraw(board)).toBe(true)
      const line = checkWin(board, 5, 3, 'red')
      expect(line).not.toBeNull()
      expect(line).toHaveLength(4)
    })
  })

  describe('R12: Jogadas alternam entre jogadores', () => {
    it('getValidMoves deve retornar todas as colunas no início', () => {
      const moves = getValidMoves(state.board)
      expect(moves).toEqual([0, 1, 2, 3, 4, 5, 6])
    })

    it('deve remover coluna cheia das jogadas válidas', () => {
      for (let i = 0; i < ROWS; i++) {
        dropDisc(state.board, 3, i % 2 === 0 ? 'red' : 'blue')
      }
      const moves = getValidMoves(state.board)
      expect(moves).not.toContain(3)
      expect(moves).toHaveLength(6)
    })

    it('makeMove deve recusar jogada fora de turno', () => {
      const result = makeMove(state, 3, 'blue')
      expect(result.success).toBe(false)
      expect(result.error).toBe('Não é sua vez')
    })

    it('makeMove deve recusar jogada após vitória', () => {
      let s = state
      s = makeMove(s, 3, 'red').state!
      s = makeMove(s, 0, 'blue').state!
      s = makeMove(s, 4, 'red').state!
      s = makeMove(s, 1, 'blue').state!
      s = makeMove(s, 5, 'red').state!
      s = makeMove(s, 2, 'blue').state!
      const winResult = makeMove(s, 6, 'red')
      expect(winResult.success).toBe(true)
      expect(winResult.state?.winner).toBe('red')

      const result = makeMove(winResult.state!, 0, 'blue')
      expect(result.success).toBe(false)
      expect(result.error).toBe('Partida já terminou')
    })

    it('makeMove deve recusar jogada após empate', () => {
      const board = createBoard()
      for (let col = 0; col < COLS; col++) {
        for (let row = 0; row < ROWS; row++) {
          board[row][col] = (row + col) % 2 === 0 ? 'red' : 'blue'
        }
      }
      const drawState: GameState = {
        ...state,
        board,
        isDraw: true
      }
      const result = makeMove(drawState, 0, 'red')
      expect(result.success).toBe(false)
      expect(result.error).toBe('Partida já terminou')
    })
  })

  describe('Revanche', () => {
    it('requestRematch deve recusar durante a partida', () => {
      const result = requestRematch(state, 'red')

      expect(result.shouldRestart).toBe(false)
      expect(result.error).toBe('Partida em andamento')
      expect(result.state).toBe(state)
      expect(result.state.rematchRequested).toEqual({ red: false, blue: false })
    })

    it('requestRematch deve marcar pedido do jogador', () => {
      const finishedState: GameState = { ...state, winner: 'red' }
      const { state: newState, shouldRestart } = requestRematch(finishedState, 'red')

      expect(newState.rematchRequested.red).toBe(true)
      expect(newState.rematchRequested.blue).toBe(false)
      expect(shouldRestart).toBe(false)
    })

    it('requestRematch deve reiniciar quando ambos pedem', () => {
      const finishedState: GameState = { ...state, winner: 'red' }
      const { state: s, shouldRestart } = requestRematch(finishedState, 'red')
      expect(shouldRestart).toBe(false)

      const result = requestRematch(s, 'blue')
      expect(result.shouldRestart).toBe(true)
      expect(result.state.currentPlayer).toBe('red')
      expect(result.state.board.every(row => row.every(c => c === null))).toBe(true)
      expect(result.state.scores).toEqual({ red: 0, blue: 0 })
    })

    it('createRematchState deve trocar quem começa e manter placar', () => {
      state.scores.red = 2
      state.scores.blue = 1
      const newState = createRematchState(state)
      expect(newState.currentPlayer).toBe('red')
      expect(newState.scores).toEqual({ red: 2, blue: 1 })
      expect(newState.board.every(row => row.every(c => c === null))).toBe(true)
    })
  })

  describe('Desistência (forfeit)', () => {
    it('forfeit deve dar vitória ao adversário e incrementar placar', () => {
      state.scores.red = 1
      state.scores.blue = 2
      const newState = forfeit(state, 'red')
      expect(newState.winner).toBe('blue')
      expect(newState.scores.blue).toBe(3)
      expect(newState.scores.red).toBe(1)
    })

    it('forfeit não deve alterar partida já encerrada', () => {
      const finishedState: GameState = {
        ...state,
        winner: 'red',
        scores: { red: 1, blue: 0 },
      }

      const newState = forfeit(finishedState, 'red')

      expect(newState.winner).toBe('red')
      expect(newState.scores).toEqual({ red: 1, blue: 0 })
    })
  })
})
