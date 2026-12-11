import { useEffect, useState } from 'react'
import { useSocket } from '../context/SocketContext'
import { LinkDisplay } from '../components/LinkDisplay'

export function WaitingRoomPage() {
  const { 
    roomCode, 
    color, 
    isHost, 
    gameState, 
    status, 
    error, 
    disconnect 
  } = useSocket()
  const [opponentConnected, setOpponentConnected] = useState(false)

  // Detecta se o adversário entrou
  useEffect(() => {
    if (isHost && gameState) {
      setOpponentConnected(true)
    } else if (!isHost && gameState) {
      setOpponentConnected(true)
    }
  }, [isHost, gameState])

  if (!roomCode) return null

  const isRed = color === 'red'
  const playerColor = isRed ? 'vermelhas' : 'azuis'
  const playerColorStyle = isRed ? styles.redText : styles.blueText

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Connect Four</h1>
        <button onClick={disconnect} style={styles.leaveButton}>
          Sair
        </button>
      </header>

      <main style={styles.main}>
        <div style={styles.card}>
          <div style={styles.roomInfo}>
            <h2 style={styles.roomTitle}>Sala <code style={styles.code}>{roomCode}</code></h2>
            <p style={styles.playerInfo}>
              Você joga com fichas <strong style={playerColorStyle}>{playerColor}</strong>
              {isHost && <span style={styles.hostBadge}>Anfitrião</span>}
            </p>
          </div>

          <LinkDisplay code={roomCode} onCopy={() => {}} />

          <div style={styles.statusSection}>
            {isHost ? (
              <>
                {opponentConnected ? (
                  <div style={styles.waiting}>
                    <span style={styles.statusDotConnected} />
                    <strong>Adversário conectado!</strong>
                    <p style={styles.hint}>A partida vai começar em instantes...</p>
                  </div>
                ) : (
                  <div style={styles.waiting}>
                    <span style={styles.statusDotWaiting} />
                    <strong>Aguardando adversário...</strong>
                    <p style={styles.hint}>Compartilhe o link ou código acima</p>
                  </div>
                )}
              </>
            ) : (
              <div style={styles.waiting}>
                <span style={styles.statusDotConnected} />
                <strong>Conectado à sala!</strong>
                <p style={styles.hint}>Aguardando o anfitrião iniciar...</p>
              </div>
            )}
          </div>

          {error && <div style={styles.error}>{error}</div>}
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
  },
  title: {
    margin: 0,
    fontSize: '1.5rem',
    fontWeight: 700,
    color: '#1e293b',
  },
  leaveButton: {
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
    fontWeight: 500,
    color: '#dc2626',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem 1rem',
    maxWidth: '480px',
    width: '100%',
    margin: '0 auto',
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '1.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  roomInfo: {
    textAlign: 'center',
    marginBottom: '1.5rem',
  },
  roomTitle: {
    margin: '0 0 0.5rem',
    fontSize: '1.25rem',
    fontWeight: 600,
    color: '#1e293b',
  },
  code: {
    fontSize: '1.5rem',
    fontWeight: 700,
    letterSpacing: '0.2em',
    backgroundColor: '#f1f5f9',
    padding: '0.25rem 0.5rem',
    borderRadius: '6px',
  },
  playerInfo: {
    margin: '0.5rem 0 0',
    color: '#64748b',
  },
  hostBadge: {
    display: 'inline-block',
    marginLeft: '0.5rem',
    padding: '0.125rem 0.5rem',
    fontSize: '0.7rem',
    fontWeight: 600,
    color: '#2563eb',
    backgroundColor: '#dbeafe',
    borderRadius: '9999px',
    textTransform: 'uppercase',
  },
  redText: { color: '#dc2626' },
  blueText: { color: '#2563eb' },
  statusSection: {
    marginTop: '1.5rem',
    padding: '1rem',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    textAlign: 'center',
  },
  waiting: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
  },
  statusDotConnected: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    backgroundColor: '#22c55e',
  },
  statusDotWaiting: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    backgroundColor: '#f59e0b',
    animation: 'pulse 1.5s infinite',
  },
  hint: {
    margin: 0,
    fontSize: '0.875rem',
    color: '#94a3b8',
  },
  error: {
    marginTop: '1rem',
    padding: '0.75rem',
    color: '#dc2626',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '6px',
    fontSize: '0.875rem',
  },
  footer: {
    padding: '1rem',
    textAlign: 'center',
  },
  statusBadge: {
    display: 'inline-block',
    padding: '0.375rem 0.75rem',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#fff',
    borderRadius: '9999px',
  },
}
