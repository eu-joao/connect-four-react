import { useEffect, useState } from 'react'
import { useSocket } from '../context/SocketContext'
import type { Position } from '@shared/types'

export function GamePage() {
  const { 
    gameState, 
    color, 
    roomCode, 
    makeMove, 
    requestRematch, 
    forfeit, 
    claimWin,
    leaveRoom,
    status,
    paused,
    disconnectedColor,
  } = useSocket()
  const [message, setMessage] = useState<string | null>(null)
  const [rematchPending, setRematchPending] = useState(false)

  // Atualiza mensagem baseada no estado do jogo
  useEffect(() => {
    if (!gameState || !color) return

    if (paused) {
      if (disconnectedColor === color) {
        setMessage('Sua conexão foi interrompida. Aguardando a entrada do adversário.')
      } else {
        const disconnectedName = disconnectedColor === 'red' ? 'vermelho' : 'azul'
        setMessage(`Partida pausada. O jogador ${disconnectedName} desconectou.`)
      }
      setRematchPending(false)
    } else if (gameState.winner) {
      const isWinner = gameState.winner === color
      setMessage(isWinner ? 'Você venceu! 🎉' : 'Você perdeu!')
    } else if (gameState.isDraw) {
      setMessage('Empate!')
    } else if (gameState.currentPlayer === color) {
      setMessage('Sua vez')
    } else {
      setMessage('Vez do adversário')
    }

    // Verifica pedido de revanche
    if (gameState.rematchRequested) {
      const otherColor = color === 'red' ? 'blue' : 'red'
      if (gameState.rematchRequested[otherColor] && !gameState.rematchRequested[color]) {
        setRematchPending(true)
      } else {
        setRematchPending(false)
      }
    }
  }, [gameState, color, paused, disconnectedColor])

  const handleCellClick = async (col: number) => {
    if (!gameState || gameState.winner || gameState.isDraw) return
    if (paused) return
    if (!color) return
    if (gameState.currentPlayer !== color) return
    if (gameState.board[0][col] !== null) return

    const response = await makeMove(col)
    if (!response.success) {
      setMessage(response.error ?? 'Erro na jogada')
      setTimeout(() => {
        if (gameState && gameState.currentPlayer === color) setMessage('Sua vez')
        else setMessage('Vez do adversário')
      }, 3000)
    }
  }

  const handleRematch = async () => {
    const response = await requestRematch()
    if (response.success) {
      setMessage('Aguardando outro jogador...')
    }
  }

  const handleForfeit = async () => {
    if (!confirm('Tem certeza que deseja desistir?')) return
    const response = await forfeit()
    if (!response.success) {
      setMessage(response.error ?? 'Não foi possível desistir da partida')
    }
  }

  const handleClaimWin = async () => {
    if (!confirm('Encerrar a partida e receber a vitória por desconexão do adversário?')) return
    const response = await claimWin()
    if (!response.success) {
      setMessage(response.error ?? 'Não foi possível encerrar a partida')
    }
  }

  if (!gameState || !roomCode || !color) return null

  const isRed = color === 'red'

  // Encontra a linha vencedora para destacar
  const winningCells = new Set<string>()
  if (gameState.winningLine) {
    gameState.winningLine.forEach((pos: Position) => {
      winningCells.add(`${pos.row}-${pos.col}`)
    })
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerLeft}>
          <h1 style={styles.title}>Connect Four</h1>
          <span style={styles.roomCode}>Sala: {roomCode}</span>
        </div>
        <div style={styles.headerRight}>
          <div style={styles.score}>
            <span style={{ ...styles.scoreLabel, ...styles.redScore }}>
              {gameState.scores.red} {isRed ? ' (você)' : ''}
            </span>
            <span style={styles.vs}>×</span>
            <span style={{ ...styles.scoreLabel, ...styles.blueScore }}>
              {gameState.scores.blue} {!isRed ? ' (você)' : ''}
            </span>
          </div>
          <button onClick={leaveRoom} style={styles.leaveButton}>Sair</button>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.gameArea}>
          {/* Status da partida */}
          <div style={styles.statusBar}>
            <div style={styles.turnIndicator}>
              <span style={{ 
                ...styles.dot, 
                backgroundColor: gameState.currentPlayer === 'red' ? '#dc2626' : '#2563eb' 
              }} />
              {message}
            </div>
          </div>

          {/* Tabuleiro */}
          <div style={styles.boardWrapper}>
            <div style={styles.board} role="grid" aria-label="Tabuleiro Connect Four">
              {Array.from({ length: 7 }).map((_, col) => (
                <button
                  key={col}
                  onClick={() => handleCellClick(col)}
                  disabled={paused || gameState.winner !== null || gameState.isDraw || gameState.currentPlayer !== color || gameState.board[0][col] !== null}
                  style={{
                    ...styles.column,
                    opacity: paused || gameState.board[0][col] !== null || gameState.currentPlayer !== color ? 0.5 : 1,
                  }}
                  aria-label={`Coluna ${col + 1}${gameState.board[0][col] !== null ? ' (cheia)' : ''}`}
                >
                  <div style={styles.columnHover} />
                  {Array.from({ length: 6 }).map((_, row) => (
                    <div
                      key={row}
                      style={{
                        ...styles.cell,
                        backgroundColor: getCellColor(gameState.board[row][col], `${row}-${col}`, winningCells),
                      }}
                      role="gridcell"
                      aria-label={`Linha ${row + 1}, Coluna ${col + 1}: ${getCellAriaLabel(gameState.board[row][col])}`}
                    />
                  ))}
                </button>
              ))}
            </div>
          </div>

          {/* Legenda */}
          <div style={styles.legend}>
            <div style={{ ...styles.legendItem, ...styles.legendRed }}>
              <span style={styles.legendDotRed} /> Vermelho {isRed ? '(você)' : ''}
            </div>
            <div style={{ ...styles.legendItem, ...styles.legendBlue }}>
              <span style={styles.legendDotBlue} /> Azul {!isRed ? '(você)' : ''}
            </div>
          </div>

          {paused && (
            <div style={styles.pauseNotice}>
              {disconnectedColor === color
                ? 'A partida está pausada até o adversário entrar.'
                : 'A partida será retomada quando o adversário voltar.'}
            </div>
          )}

          {paused && disconnectedColor !== color ? (
            <button onClick={handleClaimWin} style={styles.forfeitButton}>
              Encerrar partida e receber vitória
            </button>
          ) : !gameState.winner && !gameState.isDraw ? (
            <button onClick={handleForfeit} style={styles.forfeitButton}>
              Desistir
            </button>
          ) : null}

          {/* Ações de fim de jogo */}
          {(gameState.winner || gameState.isDraw) && (
            <div style={styles.gameOverActions}>
              {rematchPending && (
                <button onClick={handleRematch} style={styles.rematchButton}>
                  Confirmar revanche
                </button>
              )}
              {!gameState.rematchRequested?.[color] && !rematchPending && (
                <button onClick={handleRematch} style={styles.rematchButton}>
                  Pedir revanche
                </button>
              )}
              {gameState.rematchRequested?.[color] && !rematchPending && (
                <button disabled style={styles.rematchButtonWaiting}>
                  Revanche pedida - aguardando adversário
                </button>
              )}
            </div>
          )}
        </div>
      </main>

      <footer style={styles.footer}>
        <ConnectionStatus status={status} />
      </footer>
    </div>
  )
}

function ConnectionStatus({ status }: { status: string }) {
  const colors = {
    connected: '#22c55e',
    connecting: '#f59e0b',
    disconnected: '#ef4444',
    error: '#ef4444',
  }
  const labels = {
    connected: 'Conectado',
    connecting: 'Conectando...',
    disconnected: 'Desconectado',
    error: 'Erro',
  }
  return (
    <div style={{ 
      ...styles.statusBadge, 
      backgroundColor: colors[status as keyof typeof colors] || '#6b7280' 
    }}>
      {labels[status as keyof typeof labels] || status}
    </div>
  )
}

function getCellColor(cell: string | null, key: string, winningCells: Set<string>) {
  if (winningCells.has(key)) return '#fef08a' // Amarelo para linha vencedora
  if (cell === 'red') return '#dc2626'
  if (cell === 'blue') return '#2563eb'
  return '#e2e8f0' // Vazio
}

function getCellAriaLabel(cell: string | null) {
  if (cell === 'red') return 'ficha vermelha'
  if (cell === 'blue') return 'ficha azul'
  return 'vazio'
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#f8fafc',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    backgroundColor: '#fff',
    borderBottom: '1px solid #e2e8f0',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  headerLeft: { display: 'flex', flexDirection: 'column', gap: '0.25rem' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '1rem' },
  title: { margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#1e293b' },
  roomCode: { fontSize: '0.75rem', color: '#64748b', fontFamily: 'monospace' },
  score: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  scoreLabel: { fontWeight: 600, fontSize: '1rem' },
  redScore: { color: '#dc2626' },
  blueScore: { color: '#2563eb' },
  vs: { color: '#94a3b8', fontWeight: 500 },
  leaveButton: {
    padding: '0.375rem 0.75rem',
    fontSize: '0.875rem',
    fontWeight: 500,
    color: '#dc2626',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  main: { flex: 1, padding: '1rem', display: 'flex', justifyContent: 'center' },
  gameArea: { width: '100%', maxWidth: '500px', minWidth: 0 },
  statusBar: { 
    padding: '0.75rem 1rem', 
    backgroundColor: '#fff', 
    borderRadius: '8px', 
    marginBottom: '1rem',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
  },
  turnIndicator: { 
    display: 'flex', 
    alignItems: 'center', 
    gap: '0.5rem',
    fontWeight: 600,
    color: '#1e293b',
  },
  dot: { width: '10px', height: '10px', borderRadius: '50%' },
  boardWrapper: { width: '100%' },
  board: { 
    display: 'flex', 
    gap: '4px', 
    width: '100%',
    maxWidth: '432px',
    margin: '0 auto',
    boxSizing: 'border-box',
    backgroundColor: '#1e40af', 
    borderRadius: '8px', 
    padding: '8px',
  },
  column: { 
    display: 'flex', 
    flexDirection: 'column', 
    flex: '0 1 56px',
    minWidth: 0,
    gap: '4px', 
    backgroundColor: 'transparent',
    border: 'none',
    padding: 0,
    cursor: 'pointer',
    transition: 'opacity 0.2s',
    position: 'relative',
  },
  columnHover: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: '4px',
    opacity: 0,
    transition: 'opacity 0.1s',
  },
  cell: { 
    width: '100%', 
    aspectRatio: '1', 
    borderRadius: '50%', 
    border: '2px solid #1e3a8a',
    boxSizing: 'border-box',
    transition: 'background-color 0.2s',
  },
  legend: { 
    display: 'flex', 
    justifyContent: 'center', 
    gap: '2rem', 
    marginTop: '1rem', 
    padding: '0.5rem' 
  },
  legendItem: { display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.875rem', color: '#374151' },
  legendRed: { color: '#dc2626' },
  legendBlue: { color: '#2563eb' },
  legendDotRed: { width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#dc2626', border: '2px solid #991b1b' },
  legendDotBlue: { width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#2563eb', border: '2px solid #1e40af' },
  gameOverActions: { 
    display: 'flex', 
    flexDirection: 'column', 
    gap: '0.5rem', 
    marginTop: '1rem', 
    padding: '1rem', 
    backgroundColor: '#fff', 
    borderRadius: '8px' 
  },
  pauseNotice: {
    marginTop: '1rem',
    padding: '0.75rem 1rem',
    color: '#92400e',
    backgroundColor: '#fef3c7',
    border: '1px solid #fcd34d',
    borderRadius: '8px',
    textAlign: 'center',
    fontWeight: 600,
  },
  rematchButton: { 
    padding: '0.75rem', 
    fontSize: '1rem', 
    fontWeight: 600, 
    color: '#fff', 
    backgroundColor: '#2563eb', 
    border: 'none', 
    borderRadius: '8px', 
    cursor: 'pointer' 
  },
  rematchButtonWaiting: { 
    padding: '0.75rem', 
    fontSize: '1rem', 
    fontWeight: 600, 
    color: '#94a3b8', 
    backgroundColor: '#f1f5f9', 
    border: 'none', 
    borderRadius: '8px', 
    cursor: 'not-allowed' 
  },
  forfeitButton: { 
    padding: '0.75rem', 
    fontSize: '1rem', 
    fontWeight: 600, 
    color: '#dc2626', 
    backgroundColor: '#fef2f2', 
    border: '1px solid #fecaca', 
    borderRadius: '8px', 
    cursor: 'pointer' 
  },
  footer: { padding: '1rem', textAlign: 'center' },
  statusBadge: {
    display: 'inline-block',
    padding: '0.375rem 0.75rem',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#fff',
    borderRadius: '9999px',
  },
}
