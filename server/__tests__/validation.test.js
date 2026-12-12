import { describe, it, expect, beforeEach } from 'vitest'

// Importa a lógica do servidor diretamente (funções puras)
import { createGameState, isValidMove, dropDisc, checkWin, checkDraw, generateRoomCode } from '../game-logic.js'

describe('Validação de jogadas no servidor (lógica pura)', () => {
  let state

  beforeEach(() => {
    state = createGameState()
  })

  it('createGameState deve criar estado inicial correto', () => {
    expect(state.board).toHaveLength(6)
    expect(state.board[0]).toHaveLength(7)
    expect(state.currentPlayer).toBe('red')
    expect(state.winner).toBeNull()
    expect(state.isDraw).toBe(false)
    expect(state.scores).toEqual({ red: 0, blue: 0 })
  })

  it('isValidMove deve validar colunas 0-6', () => {
    expect(isValidMove(state.board, 0)).toBe(true)
    expect(isValidMove(state.board, 3)).toBe(true)
    expect(isValidMove(state.board, 6)).toBe(true)
    expect(isValidMove(state.board, -1)).toBe(false)
    expect(isValidMove(state.board, 7)).toBe(false)
  })

  it('isValidMove deve recusar coluna cheia', () => {
    // Enche a coluna 0
    for (let row = 0; row < 6; row++) {
      state.board[row][0] = row % 2 === 0 ? 'red' : 'blue'
    }
    expect(isValidMove(state.board, 0)).toBe(false)
  })

  it('dropDisc deve colocar ficha na linha mais baixa disponível', () => {
    const row = dropDisc(state.board, 3, 'red')
    expect(row).toBe(5)
    expect(state.board[5][3]).toBe('red')
  })

  it('dropDisc deve empilhar fichas na mesma coluna', () => {
    dropDisc(state.board, 3, 'red')
    const row = dropDisc(state.board, 3, 'blue')
    expect(row).toBe(4)
    expect(state.board[4][3]).toBe('blue')
  })

  it('dropDisc deve retornar -1 para coluna cheia', () => {
    for (let i = 0; i < 6; i++) {
      dropDisc(state.board, 3, i % 2 === 0 ? 'red' : 'blue')
    }
    const row = dropDisc(state.board, 3, 'red')
    expect(row).toBe(-1)
  })

  it('checkWin deve detectar vitória horizontal', () => {
    // Coloca 4 fichas vermelhas na horizontal na linha 5
    for (let col = 0; col < 4; col++) {
      state.board[5][col] = 'red'
    }
    const line = checkWin(state.board, 5, 3, 'red')
    expect(line).not.toBeNull()
    expect(line).toHaveLength(4)
  })

  it('checkWin deve detectar vitória vertical', () => {
    for (let row = 2; row < 6; row++) {
      state.board[row][3] = 'blue'
    }
    const line = checkWin(state.board, 5, 3, 'blue')
    expect(line).not.toBeNull()
    expect(line).toHaveLength(4)
  })

  it('checkWin deve detectar diagonal principal (\)', () => {
    state.board[5][0] = 'red'
    state.board[4][1] = 'red'
    state.board[3][2] = 'red'
    state.board[2][3] = 'red'
    const line = checkWin(state.board, 2, 3, 'red')
    expect(line).not.toBeNull()
    expect(line).toHaveLength(4)
  })

  it('checkWin deve detectar diagonal secundária (/)', () => {
    state.board[2][0] = 'blue'
    state.board[3][1] = 'blue'
    state.board[4][2] = 'blue'
    state.board[5][3] = 'blue'
    const line = checkWin(state.board, 5, 3, 'blue')
    expect(line).not.toBeNull()
    expect(line).toHaveLength(4)
  })

  it('checkWin não deve detectar vitória com apenas 3', () => {
    for (let col = 0; col < 3; col++) {
      state.board[5][col] = 'red'
    }
    const line = checkWin(state.board, 5, 2, 'red')
    expect(line).toBeNull()
  })

  it('checkDraw deve retornar true para tabuleiro cheio', () => {
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 7; col++) {
        state.board[row][col] = row % 2 === 0 ? 'red' : 'blue'
      }
    }
    expect(checkDraw(state.board)).toBe(true)
  })

  it('checkDraw deve retornar false para tabuleiro com espaços', () => {
    expect(checkDraw(state.board)).toBe(false)
    state.board[5][0] = 'red'
    expect(checkDraw(state.board)).toBe(false)
  })

  it('generateRoomCode deve gerar código de 4 caracteres', () => {
    const code = generateRoomCode()
    expect(code).toHaveLength(4)
    expect(code).toMatch(/^[A-Z2-9]{4}$/)
  })

  it('generateRoomCode deve gerar códigos diferentes', () => {
    const codes = new Set()
    for (let i = 0; i < 100; i++) {
      codes.add(generateRoomCode())
    }
    expect(codes.size).toBeGreaterThan(90) // Baixa probabilidade de colisão
  })
})
