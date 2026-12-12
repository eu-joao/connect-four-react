// Lógica do jogo extraída para ser testável independentemente do servidor

// Gera código curto de sala (4 caracteres alfanuméricos)
export function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

// Cria estado inicial do jogo
export function createGameState() {
  return {
    board: Array(6).fill(null).map(() => Array(7).fill(null)),
    currentPlayer: 'red',
    winner: null,
    winningLine: null,
    isDraw: false,
    scores: { red: 0, blue: 0 },
    rematchRequested: { red: false, blue: false }
  }
}

// Valida jogada
export function isValidMove(board, col) {
  return col >= 0 && col < 7 && board[0][col] === null
}

// Aplica jogada no tabuleiro
export function dropDisc(board, col, player) {
  for (let row = 5; row >= 0; row--) {
    if (board[row][col] === null) {
      board[row][col] = player
      return row
    }
  }
  return -1
}

// Verifica vitória
export function checkWin(board, row, col, player) {
  const directions = [
    [0, 1],   // horizontal
    [1, 0],   // vertical
    [1, 1],   // diagonal \
    [1, -1]   // diagonal /
  ]

  for (const [dr, dc] of directions) {
    let count = 1
    const line = [{ row, col }]

    // Verifica em uma direção
    for (let i = 1; i < 4; i++) {
      const r = row + dr * i
      const c = col + dc * i
      if (r >= 0 && r < 6 && c >= 0 && c < 7 && board[r][c] === player) {
        count++
        line.push({ row: r, col: c })
      } else break
    }

    // Verifica na direção oposta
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

// Verifica empate
export function checkDraw(board) {
  return board[0].every(cell => cell !== null)
}
