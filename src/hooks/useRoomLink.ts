import { useRef, useState } from 'react'
import { createRoomUrl } from '../lib/room-url'

export function useRoomLink(code: string, localAddresses: string[]) {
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

  return { url, copied, copyError, handleCopy, inputRef }
}
