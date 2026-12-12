import { useEffect } from 'react'
import { SocketProvider, useSocket } from './context/SocketContext'
import { HomePage } from './pages/HomePage'
import { WaitingRoomPage } from './pages/WaitingRoomPage'
import { GamePage } from './pages/GamePage'

function AppContent() {
  const { roomCode, gameState, opponentConnected, reconnectRoom } = useSocket()
  const gameHasStarted = gameState?.board.some((row) => row.some((cell) => cell !== null))
  const gameHasEnded = gameState && (gameState.winner !== null || gameState.isDraw)
  const currentPage = gameState && (opponentConnected || gameHasStarted || gameHasEnded)
    ? 'game'
    : roomCode
      ? 'waiting'
      : 'home'

  // Tenta reconectar se há roomCode na URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const roomParam = params.get('room')
    if (roomParam && !roomCode) {
      reconnectRoom(roomParam.toUpperCase())
    }
  }, [roomCode, reconnectRoom])

  // Atualiza URL quando entra na sala
  useEffect(() => {
    if (roomCode) {
      const url = new URL(window.location.href)
      url.searchParams.set('room', roomCode)
      window.history.replaceState({}, '', url)
    } else {
      const url = new URL(window.location.href)
      url.searchParams.delete('room')
      window.history.replaceState({}, '', url)
    }
  }, [roomCode])

  switch (currentPage) {
    case 'waiting':
      return <WaitingRoomPage />
    case 'game':
      return <GamePage />
    default:
      return <HomePage />
  }
}

function App() {
  return (
    <SocketProvider>
      <AppContent />
    </SocketProvider>
  )
}

export default App
