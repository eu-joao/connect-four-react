import { useEffect, useRef } from 'react'
import { SocketProvider } from './context/SocketContext'
import { useSocket } from './context/useSocket'
import { HomePage } from './pages/HomePage'
import { WaitingRoomPage } from './pages/WaitingRoomPage'
import { GamePage } from './pages/GamePage'

function AppContent() {
  const { roomCode, gameState, opponentConnected, paused, status, reconnectRoom } = useSocket()
  const initialRoomCodeRef = useRef<string | null>(null)
  const initialRoomCodeReadRef = useRef(false)
  const gameHasStarted = gameState?.board.some((row) => row.some((cell) => cell !== null))
  const gameHasEnded = gameState && (gameState.winner !== null || gameState.isDraw)
  const currentPage = gameState && (opponentConnected || paused || gameHasStarted || gameHasEnded)
    ? 'game'
    : roomCode
      ? 'waiting'
      : 'home'

  // Tenta reconectar à sala informada na URL apenas durante a inicialização.
  useEffect(() => {
    if (!initialRoomCodeReadRef.current) {
      initialRoomCodeRef.current = new URLSearchParams(window.location.search).get('room')
      initialRoomCodeReadRef.current = true
    }

    if (roomCode) {
      initialRoomCodeRef.current = null
      return
    }

    if (status === 'connected' && initialRoomCodeRef.current) {
      const roomParam = initialRoomCodeRef.current
      initialRoomCodeRef.current = null
      void reconnectRoom(roomParam.toUpperCase())
    }
  }, [roomCode, status, reconnectRoom])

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
