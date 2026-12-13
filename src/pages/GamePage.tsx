import { useEffect, useState } from 'react'
import { useSocket } from '../context/useSocket'
import { GamePageView } from '../components/game/GamePageView'
import { COLS, otherPlayer } from '@shared/types'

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
      const otherColor = otherPlayer(color)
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

  const gameEnded = gameState.winner !== null || gameState.isDraw
  const showClaimWin = paused && disconnectedColor !== color
  const showForfeit = !showClaimWin && !gameState.winner && !gameState.isDraw

  const disabledColumns = Array.from({ length: COLS }, (_, col) =>
    Boolean(
      paused ||
        gameState.winner !== null ||
        gameState.isDraw ||
        gameState.currentPlayer !== color ||
        gameState.board[0][col] !== null
    )
  )
  const dimmedColumns = Array.from({ length: COLS }, (_, col) =>
    Boolean(paused || gameState.board[0][col] !== null || gameState.currentPlayer !== color)
  )

  const pauseNotice = paused
    ? disconnectedColor === color
      ? 'A partida está pausada até o adversário entrar.'
      : 'A partida será retomada quando o adversário voltar.'
    : null

  return (
    <GamePageView
      roomCode={roomCode}
      scores={gameState.scores}
      color={color}
      currentPlayer={gameState.currentPlayer}
      message={message}
      board={gameState.board}
      winningLine={gameState.winningLine}
      disabledColumns={disabledColumns}
      dimmedColumns={dimmedColumns}
      onColumnClick={handleCellClick}
      paused={paused}
      pauseNotice={pauseNotice}
      showClaimWin={showClaimWin}
      showForfeit={showForfeit}
      gameEnded={gameEnded}
      rematchPending={rematchPending}
      rematchRequestedByMe={Boolean(gameState.rematchRequested?.[color])}
      onLeave={leaveRoom}
      onRematch={handleRematch}
      onForfeit={handleForfeit}
      onClaimWin={handleClaimWin}
      status={status}
    />
  )
}
