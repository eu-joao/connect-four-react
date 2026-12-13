import { useSocket } from '../context/useSocket'
import { WaitingRoomPageView } from '../components/waiting-room/WaitingRoomPageView'

export function WaitingRoomPage() {
  const {
    roomCode,
    localAddresses,
    color,
    isHost,
    opponentConnected,
    status,
    error,
    leaveRoom,
  } = useSocket()

  if (!roomCode) return null

  return (
    <WaitingRoomPageView
      roomCode={roomCode}
      localAddresses={localAddresses}
      color={color}
      isHost={isHost}
      opponentConnected={opponentConnected}
      status={status}
      error={error}
      onLeave={leaveRoom}
    />
  )
}
