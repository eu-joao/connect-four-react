/**
 * Estado do jogo - orquestra board, win detection, scores, rematch
 */
import type { GameState, Player, MoveResult } from './types.ts'
import { createBoard, isValidMove, dropDisc, cloneBoard } from './board.ts'
import { checkWin, checkDraw } from './win.ts'
import { INITIAL_SCORES, INITIAL_REMATCH, otherPlayer } from './types.ts'

/**
 * Cria estado inicial do jogo
 */
export function createInitialState(): GameState {
  return {
    board: createBoard(),
    currentPlayer: 'red',
    winner: null,
    winningLine: null,
    isDraw: false,
    scores: { ...INITIAL_SCORES },
    rematchRequested: { ...INITIAL_REMATCH }
  }
}

/**
 * Cria novo estado para revanche (troca cores e quem começa)
 * O jogador que era blue agora é red (começa)
 */
export function createRematchState(prevState: GameState): GameState {
  return {
    board: createBoard(),
    currentPlayer: 'red',
    winner: null,
    winningLine: null,
    isDraw: false,
    scores: { ...prevState.scores },
    rematchRequested: { ...INITIAL_REMATCH }
  }
}

/**
 * Tenta fazer uma jogada
 * Retorna resultado com sucesso/erro e novo estado se válido
 */
export function makeMove(state: GameState, col: number, player: Player): MoveResult {
  if (state.winner || state.isDraw) {
    return { success: false, error: 'Partida já terminou' }
  }

  if (state.currentPlayer !== player) {
    return { success: false, error: 'Não é sua vez' }
  }

  if (!isValidMove(state.board, col)) {
    return { success: false, error: 'Jogada inválida' }
  }

  const newBoard = cloneBoard(state.board)
  const row = dropDisc(newBoard, col, player)

  const newState: GameState = {
    ...state,
    board: newBoard,
    currentPlayer: otherPlayer(player),
    winner: null,
    winningLine: null,
    isDraw: false,
    scores: { ...state.scores },
    rematchRequested: { ...state.rematchRequested },
  }

  const winningLine = checkWin(newBoard, row, col, player)
  if (winningLine) {
    newState.winner = player
    newState.winningLine = winningLine
    newState.currentPlayer = player
    newState.scores[player]++
    return { success: true, row, state: newState }
  }

  if (checkDraw(newBoard)) {
    newState.isDraw = true
    return { success: true, row, state: newState }
  }

  return { success: true, row, state: newState }
}

/**
 * Solicita revanche
 * Retorna true se ambos pediram e o jogo deve reiniciar
 */
export function requestRematch(state: GameState, player: Player): { state: GameState; shouldRestart: boolean; error?: string } {
  if (!state.winner && !state.isDraw) {
    return { state, shouldRestart: false, error: 'Partida em andamento' }
  }

  const newState = {
    ...state,
    rematchRequested: {
      ...state.rematchRequested,
      [player]: true
    }
  }

  const bothRequested = newState.rematchRequested.red && newState.rematchRequested.blue

  if (bothRequested) {
    return { state: createRematchState(newState), shouldRestart: true }
  }

  return { state: newState, shouldRestart: false }
}

/**
 * Processa desistência (forfeit)
 */
export function forfeit(state: GameState, player: Player): GameState {
  if (state.winner || state.isDraw) {
    return state
  }

  const winner = otherPlayer(player)
  return {
    ...state,
    winner,
    winningLine: null,
    isDraw: false,
    currentPlayer: winner,
    scores: {
      ...state.scores,
      [winner]: state.scores[winner] + 1
    }
  }
}

/**
 * Reseta apenas o pedido de revanche
 */
export function resetRematchRequest(state: GameState): GameState {
  return {
    ...state,
    rematchRequested: { ...INITIAL_REMATCH }
  }
}
