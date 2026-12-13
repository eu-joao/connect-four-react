import { useState, FormEvent } from 'react'
import { useSocket } from '../context/useSocket'
import { HomePageView } from '../components/home/HomePageView'

export function HomePage() {
  const { createRoom, joinRoom, status, error } = useSocket()
  const [joinCode, setJoinCode] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [isJoining, setIsJoining] = useState(false)
  const [joinError, setJoinError] = useState<string | null>(null)

  const handleCreateRoom = async (e: FormEvent) => {
    e.preventDefault()
    setIsCreating(true)
    setJoinError(null)
    const response = await createRoom()
    if (!response.success) {
      setJoinError(response.error ?? 'Erro ao criar sala')
    }
    setIsCreating(false)
  }

  const handleJoinRoom = async (e: FormEvent) => {
    e.preventDefault()
    if (!joinCode.trim()) {
      setJoinError('Digite o código da sala')
      return
    }
    setIsJoining(true)
    setJoinError(null)
    const response = await joinRoom(joinCode.toUpperCase())
    if (!response.success) {
      setJoinError(response.error ?? 'Erro ao entrar na sala')
    }
    setIsJoining(false)
  }

  const handleJoinCodeChange = (value: string) => {
    setJoinCode(value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
  }

  return (
    <HomePageView
      joinCode={joinCode}
      onJoinCodeChange={handleJoinCodeChange}
      onCreateRoom={handleCreateRoom}
      onJoinRoom={handleJoinRoom}
      isCreating={isCreating}
      isJoining={isJoining}
      isConnecting={status === 'connecting'}
      joinError={joinError}
      error={error}
      status={status}
    />
  )
}
