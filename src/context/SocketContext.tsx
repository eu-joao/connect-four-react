import { 
  createContext, 
  useContext, 
  useEffect, 
  useRef, 
  useState, 
  useCallback,
  ReactNode 
} from 'react'
import { io, Socket } from 'socket.io-client'
import type { 
  ClientToServerEvents, 
  ServerToClientEvents,
  CreateRoomResponse,
  JoinRoomResponse,
  MakeMoveResponse,
  RequestRematchResponse,
  ForfeitResponse,
  ReconnectRoomResponse,
  StateUpdateEvent,
  PlayerJoinedEvent,
  PlayerDisconnectedEvent,
  RematchRequestedEvent,
  RematchStartedEvent,
  ColorChangedEvent,
  GameEndedEvent
} from '@shared/protocol'
import type { GameState } from '@shared/types'

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error'

interface SocketContextValue {
  socket: TypedSocket | null
  status: ConnectionStatus
  error: string | null
  roomCode: string | null
  color: 'red' | 'blue' | null
  isHost: boolean
  gameState: GameState | null
  opponentConnected: boolean
  createRoom: () => Promise<CreateRoomResponse>
  joinRoom: (code: string) => Promise<JoinRoomResponse>
  makeMove: (col: number) => Promise<MakeMoveResponse>
  requestRematch: () => Promise<RequestRematchResponse>
  forfeit: () => Promise<ForfeitResponse>
  reconnectRoom: (code: string) => Promise<ReconnectRoomResponse>
  disconnect: () => void
}

const SocketContext = createContext<SocketContextValue | null>(null)

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001'

export function SocketProvider({ children }: { children: ReactNode }) {
  const [socket, setSocket] = useState<TypedSocket | null>(null)
  const [status, setStatus] = useState<ConnectionStatus>('disconnected')
  const [error, setError] = useState<string | null>(null)
  const [roomCode, setRoomCode] = useState<string | null>(null)
  const [color, setColor] = useState<'red' | 'blue' | null>(null)
  const [isHost, setIsHost] = useState(false)
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [opponentConnected, setOpponentConnected] = useState(false)
  
  const socketRef = useRef<TypedSocket | null>(null)
  const reconnectCodeRef = useRef<string | null>(null)

  // Inicializa conexão
  useEffect(() => {
    const newSocket = io(SERVER_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    }) as TypedSocket

    socketRef.current = newSocket
    setSocket(newSocket)
    setStatus('connecting')

    newSocket.on('connect', () => {
      console.log('Socket conectado:', newSocket.id)
      setStatus('connected')
      setError(null)
      
      // Se tinha código de sala salvo, tenta reconectar
      if (reconnectCodeRef.current) {
        const code = reconnectCodeRef.current
        newSocket.emit('reconnect-room', { type: 'reconnect-room', code }, (response: ReconnectRoomResponse) => {
          if (response.success) {
            setRoomCode(response.code ?? null)
            setColor(response.color ?? null)
            setIsHost(response.color === 'red')
            setGameState(response.state ?? null)
            setOpponentConnected(response.opponentConnected ?? false)
          } else {
            reconnectCodeRef.current = null
          }
        })
      }
    })

    newSocket.on('disconnect', (reason) => {
      console.log('Socket desconectado:', reason)
      setStatus('disconnected')
      if (reason === 'io server disconnect') {
        newSocket.connect()
      }
    })

    newSocket.on('connect_error', (err) => {
      console.error('Erro de conexão:', err)
      setStatus('error')
      setError('Não foi possível conectar ao servidor. Verifique se o servidor está rodando.')
    })

    // Eventos de broadcast do jogo
    newSocket.on('state-update', ({ state }: StateUpdateEvent) => {
      setGameState(state)
    })

    newSocket.on('player-joined', ({ color: playerColor }: PlayerJoinedEvent) => {
      console.log('Jogador entrou:', playerColor)
      setOpponentConnected(true)
    })

    newSocket.on('player-disconnected', ({ color: playerColor }: PlayerDisconnectedEvent) => {
      console.log('Jogador desconectou:', playerColor)
      setOpponentConnected(false)
      setError(`O jogador ${playerColor === 'red' ? 'vermelho' : 'azul'} desconectou. Aguardando reconexão...`)
    })

    newSocket.on('rematch-requested', ({ from }: RematchRequestedEvent) => {
      console.log('Revanche pedida por:', from)
    })

    newSocket.on('rematch-started', ({ state }: RematchStartedEvent) => {
      console.log('Revanche iniciada')
      setGameState(state)
      setError(null)
    })

    newSocket.on('color-changed', ({ color: newColor }: ColorChangedEvent) => {
      console.log('Cor alterada para:', newColor)
      setColor(newColor)
      setIsHost(newColor === 'red')
    })

    newSocket.on('game-ended', ({ reason, winner }: GameEndedEvent) => {
      console.log('Jogo terminou:', reason, winner)
    })

    return () => {
      newSocket.off('connect')
      newSocket.off('disconnect')
      newSocket.off('connect_error')
      newSocket.off('state-update')
      newSocket.off('player-joined')
      newSocket.off('player-disconnected')
      newSocket.off('rematch-requested')
      newSocket.off('rematch-started')
      newSocket.off('color-changed')
      newSocket.off('game-ended')
      newSocket.disconnect()
    }
  }, [])

  // Ações do jogador - usando callbacks diretos
  const createRoom = useCallback((): Promise<CreateRoomResponse> => {
    return new Promise((resolve) => {
      if (!socketRef.current) {
        resolve({ success: false, error: 'Não conectado', type: 'create-room-response' })
        return
      }
      socketRef.current.emit('create-room', (response: CreateRoomResponse) => {
        if (response.success) {
          setRoomCode(response.code ?? null)
          setColor(response.color ?? null)
          setIsHost(true)
          setGameState(response.state ?? null)
          setOpponentConnected(response.opponentConnected ?? false)
          reconnectCodeRef.current = response.code ?? null
        } else {
          setError(response.error ?? 'Erro ao criar sala')
        }
        resolve(response)
      })
    })
  }, [])

  const joinRoom = useCallback((code: string): Promise<JoinRoomResponse> => {
    return new Promise((resolve) => {
      if (!socketRef.current) {
        resolve({ success: false, error: 'Não conectado', type: 'join-room-response' })
        return
      }
      socketRef.current.emit('join-room', { type: 'join-room', code: code.toUpperCase() }, (response: JoinRoomResponse) => {
        if (response.success) {
          setRoomCode(response.code ?? null)
          setColor(response.color ?? null)
          setIsHost(false)
          setGameState(response.state ?? null)
          setOpponentConnected(response.opponentConnected ?? false)
          reconnectCodeRef.current = response.code ?? null
        } else {
          setError(response.error ?? 'Erro ao entrar na sala')
        }
        resolve(response)
      })
    })
  }, [])

  const makeMove = useCallback((col: number): Promise<MakeMoveResponse> => {
    return new Promise((resolve) => {
      if (!socketRef.current) {
        resolve({ success: false, error: 'Não conectado', type: 'make-move-response' })
        return
      }
      socketRef.current.emit('make-move', { type: 'make-move', col }, (response: MakeMoveResponse) => {
        resolve(response)
      })
    })
  }, [])

  const requestRematch = useCallback((): Promise<RequestRematchResponse> => {
    return new Promise((resolve) => {
      if (!socketRef.current) {
        resolve({ success: false, error: 'Não conectado', type: 'request-rematch-response' })
        return
      }
      socketRef.current.emit('request-rematch', (response: RequestRematchResponse) => {
        resolve(response)
      })
    })
  }, [])

  const forfeit = useCallback((): Promise<ForfeitResponse> => {
    return new Promise((resolve) => {
      if (!socketRef.current) {
        resolve({ success: false, error: 'Não conectado', type: 'forfeit-response' })
        return
      }
      socketRef.current.emit('forfeit', (response: ForfeitResponse) => {
        resolve(response)
      })
    })
  }, [])

  const reconnectRoom = useCallback((code: string): Promise<ReconnectRoomResponse> => {
    return new Promise((resolve) => {
      if (!socketRef.current) {
        resolve({ success: false, error: 'Não conectado', type: 'reconnect-room-response' })
        return
      }
      socketRef.current.emit('reconnect-room', { type: 'reconnect-room', code: code.toUpperCase() }, (response: ReconnectRoomResponse) => {
        if (response.success) {
          setRoomCode(response.code ?? null)
          setColor(response.color ?? null)
          setIsHost(response.color === 'red')
          setGameState(response.state ?? null)
          setOpponentConnected(response.opponentConnected ?? false)
          reconnectCodeRef.current = response.code ?? null
        } else {
          setError(response.error ?? 'Erro ao reconectar')
        }
        resolve(response)
      })
    })
  }, [])

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect()
      socketRef.current = null
    }
    setSocket(null)
    setStatus('disconnected')
    setRoomCode(null)
    setColor(null)
    setIsHost(false)
    setGameState(null)
    setOpponentConnected(false)
    reconnectCodeRef.current = null
    setError(null)
  }, [])

  const value: SocketContextValue = {
    socket,
    status,
    error,
    roomCode,
    color,
    isHost,
    gameState,
    opponentConnected,
    createRoom,
    joinRoom,
    makeMove,
    requestRematch,
    forfeit,
    reconnectRoom,
    disconnect,
  }

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}

export function useSocket() {
  const context = useContext(SocketContext)
  if (!context) {
    throw new Error('useSocket deve ser usado dentro de SocketProvider')
  }
  return context
}
