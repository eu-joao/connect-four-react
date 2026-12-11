import { useState } from 'react'

export function LinkDisplay({ code, onCopy }: { code: string; onCopy: () => void }) {
  const [copied, setCopied] = useState(false)
  const url = typeof window !== 'undefined' ? `${window.location.origin}?room=${code}` : ''

  const handleCopy = () => {
    onCopy()
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const formatCode = (c: string) => c.split('').join(' ')

  return (
    <div style={styles.container}>
      <label style={styles.label}>Link da sala:</label>
      <div style={styles.row}>
        <input 
          type="text" 
          value={url} 
          readOnly 
          style={styles.input} 
          aria-label="Link para compartilhar a sala"
        />
        <button 
          onClick={handleCopy} 
          style={styles.button}
          aria-label={copied ? 'Copiado!' : 'Copiar link'}
        >
          {copied ? 'Copiado!' : 'Copiar'}
        </button>
      </div>
      <p style={styles.hint}>Código: <strong>{formatCode(code)}</strong></p>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    marginTop: '1rem',
    padding: '1rem',
    backgroundColor: '#f0f9ff',
    borderRadius: '8px',
    border: '1px solid #bae6fd',
  },
  label: {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#0369a1',
    marginBottom: '0.5rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  row: {
    display: 'flex',
    gap: '0.5rem',
  },
  input: {
    flex: 1,
    padding: '0.5rem',
    fontSize: '0.875rem',
    fontFamily: 'monospace',
    border: '1px solid #bae6fd',
    borderRadius: '4px',
    backgroundColor: '#fff',
  },
  button: {
    padding: '0.5rem 1rem',
    fontSize: '0.875rem',
    fontWeight: 500,
    color: '#0369a1',
    backgroundColor: '#e0f2fe',
    border: '1px solid #bae6fd',
    borderRadius: '4px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'background-color 0.2s',
  },
  hint: {
    margin: '0.5rem 0 0',
    fontSize: '0.875rem',
    color: '#0369a1',
  },
}
