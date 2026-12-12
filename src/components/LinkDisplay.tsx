import { useRef, useState } from 'react'
import QRCode from 'react-qr-code'

interface LinkDisplayProps {
  code: string
  localAddresses: string[]
}

const loopbackHosts = new Set(['localhost', '127.0.0.1', '::1'])

function createRoomUrl(code: string, localAddresses: string[]) {
  const url = new URL(window.location.href)
  if (loopbackHosts.has(url.hostname) && localAddresses.length > 0) {
    url.hostname = localAddresses[0]
  }
  url.search = ''
  url.hash = ''
  url.searchParams.set('room', code)
  return url.toString()
}

export function LinkDisplay({ code, localAddresses }: LinkDisplayProps) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const url = typeof window !== 'undefined' ? createRoomUrl(code, localAddresses) : ''

  const handleCopy = async () => {
    setCopyError(null)
    try {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(url)
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
          return
        } catch {
          // Use the selection-based fallback when clipboard access is denied.
        }
      }

      const input = inputRef.current
      if (!input) {
        throw new Error('O link da sala não está disponível para cópia')
      }
      input.focus()
      input.select()
      if (typeof document.execCommand !== 'function' || !document.execCommand('copy')) {
        throw new Error('A cópia automática não está disponível')
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      setCopied(false)
      setCopyError(error instanceof Error ? error.message : 'Não foi possível copiar o link')
    }
  }

  const formatCode = (c: string) => c.split('').join(' ')

  return (
    <div style={styles.container}>
      <label style={styles.label}>Link da sala:</label>
      <div style={styles.row}>
        <input 
          ref={inputRef}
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
      {copyError && (
        <p style={styles.error} role="alert">
          {copyError}. Selecione o link acima para copiá-lo manualmente.
        </p>
      )}
      <div style={styles.qrContainer} role="img" aria-label={`Código QR do link da sala ${formatCode(code)}`}>
        <QRCode value={url} size={160} bgColor="#ffffff" fgColor="#000000" />
      </div>
      <p style={styles.qrHint}>Aponte a câmera de outro dispositivo para entrar na sala.</p>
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
  qrContainer: {
    marginTop: '1rem',
    padding: '1rem',
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    border: '1px solid #bae6fd',
    display: 'flex',
    justifyContent: 'center',
  },
  qrHint: {
    margin: '0.5rem 0 0',
    fontSize: '0.8rem',
    color: '#0369a1',
    textAlign: 'center',
  },
  hint: {
    margin: '0.5rem 0 0',
    fontSize: '0.875rem',
    color: '#0369a1',
  },
  error: {
    margin: '0.5rem 0 0',
    fontSize: '0.8rem',
    color: '#b91c1c',
  },
}
