import { useState, FormEvent } from 'react'
import { useSocket } from '../context/SocketContext'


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

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Connect Four</h1>
        <p style={styles.subtitle}>Jogue Lig 4 com um amigo na rede local</p>
      </header>

      <main style={styles.main}>
        {/* Criar Sala */}
        <section style={styles.card}>
          <h2 style={styles.cardTitle}>Criar nova sala</h2>
          <p style={styles.cardText}>
            Você será o anfitrião (fichas <strong style={styles.redText}>vermelhas</strong>) e começa jogando.
          </p>
          <form onSubmit={handleCreateRoom} style={styles.form}>
            <button 
              type="submit" 
              disabled={isCreating || isJoining || status === 'connecting'}
              style={{ ...styles.button, ...(isCreating ? styles.buttonLoading : {}) }}
            >
              {isCreating ? 'Criando...' : 'Criar sala'}
            </button>
          </form>
        </section>

        <div style={styles.divider}>ou</div>

        {/* Entrar na Sala */}
        <section style={styles.card}>
          <h2 style={styles.cardTitle}>Entrar em uma sala</h2>
          <p style={styles.cardText}>
            Peça o código de 4 caracteres para o anfitrião. Você jogará com fichas <strong style={styles.blueText}>azuis</strong>.
          </p>
          <form onSubmit={handleJoinRoom} style={styles.form}>
            <div style={styles.inputGroup}>
              <label htmlFor="join-code" style={styles.label}>Código da sala</label>
              <input
                id="join-code"
                type="text"
                value={joinCode.toUpperCase()}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                maxLength={4}
                placeholder="ABCD"
                style={styles.input}
                disabled={isCreating || isJoining}
                autoComplete="off"
                autoFocus
              />
            </div>
            {joinError && <p style={styles.error}>{joinError}</p>}
            {error && <p style={styles.error}>{error}</p>}
            <button 
              type="submit" 
              disabled={isCreating || isJoining || status === 'connecting' || !joinCode.trim()}
              style={{ ...styles.button, ...(isJoining ? styles.buttonLoading : {}) }}
            >
              {isJoining ? 'Entrando...' : 'Entrar na sala'}
            </button>
          </form>
        </section>
      </main>

      {/* Status da conexão */}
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
    connected: 'Conectado ao servidor',
    connecting: 'Conectando...',
    disconnected: 'Desconectado',
    error: 'Erro de conexão',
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
    padding: '2rem 1rem',
    textAlign: 'center',
    backgroundColor: '#fff',
    borderBottom: '1px solid #e2e8f0',
  },
  title: {
    margin: 0,
    fontSize: '2.5rem',
    fontWeight: 700,
    color: '#1e293b',
  },
  subtitle: {
    margin: '0.5rem 0 0',
    color: '#64748b',
    fontSize: '1.1rem',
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
    gap: '1.5rem',
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '1.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  cardTitle: {
    margin: '0 0 0.5rem',
    fontSize: '1.25rem',
    fontWeight: 600,
    color: '#1e293b',
  },
  cardText: {
    margin: '0 0 1rem',
    color: '#64748b',
    fontSize: '0.95rem',
    lineHeight: 1.5,
  },
  redText: { color: '#dc2626' },
  blueText: { color: '#2563eb' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '0.375rem' },
  label: { fontSize: '0.875rem', fontWeight: 500, color: '#374151' },
  input: {
    padding: '0.75rem 1rem',
    fontSize: '1.5rem',
    letterSpacing: '0.25em',
    textAlign: 'center',
    textTransform: 'uppercase',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  button: {
    padding: '0.875rem 1.5rem',
    fontSize: '1rem',
    fontWeight: 600,
    color: '#fff',
    backgroundColor: '#2563eb',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  buttonLoading: {
    backgroundColor: '#93c5fd',
    cursor: 'not-allowed',
  },
  divider: {
    textAlign: 'center',
    color: '#94a3b8',
    fontWeight: 500,
    margin: '0.5rem 0',
  },
  error: {
    margin: 0,
    color: '#dc2626',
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
