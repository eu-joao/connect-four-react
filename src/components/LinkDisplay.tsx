import QRCode from 'react-qr-code'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { useRoomLink } from '../hooks/useRoomLink'

interface LinkDisplayProps {
  code: string
  localAddresses: string[]
}

export function LinkDisplay({ code, localAddresses }: LinkDisplayProps) {
  const { url, copied, copyError, handleCopy, inputRef } = useRoomLink(code, localAddresses)

  const formatCode = (c: string) => c.split('').join(' ')

  return (
    <div className="mt-4 rounded-lg border border-sky-200 bg-sky-50 p-4">
      <label className="mb-2 block text-xs font-semibold tracking-wider text-sky-700 uppercase">
        Link da sala:
      </label>
      <div className="flex gap-2">
        <Input
          ref={inputRef}
          type="text"
          value={url}
          readOnly
          aria-label="Link para compartilhar a sala"
          className="h-auto flex-1 rounded border-sky-200 bg-white px-2 py-2 font-mono text-sm text-foreground shadow-none md:text-sm"
        />
        <Button
          type="button"
          variant="outline"
          onClick={handleCopy}
          aria-label={copied ? 'Copiado!' : 'Copiar link'}
          className="h-auto rounded border-sky-200 bg-sky-100 px-4 py-2 text-sm font-medium whitespace-nowrap text-sky-700 hover:bg-sky-200 hover:text-sky-700"
        >
          {copied ? 'Copiado!' : 'Copiar'}
        </Button>
      </div>
      {copyError && (
        <p className="mt-2 mb-0 text-[0.8rem] text-red-700" role="alert">
          {copyError}. Selecione o link acima para copiá-lo manualmente.
        </p>
      )}
      <div
        className="mt-4 flex justify-center rounded-lg border border-sky-200 bg-white p-4"
        role="img"
        aria-label={`Código QR do link da sala ${formatCode(code)}`}
      >
        <QRCode value={url} size={160} bgColor="#ffffff" fgColor="#000000" />
      </div>
      <p className="mt-2 mb-0 text-center text-[0.8rem] text-sky-700">
        Aponte a câmera de outro dispositivo para entrar na sala.
      </p>
      <p className="mt-2 mb-0 text-sm text-sky-700">
        Código: <strong>{formatCode(code)}</strong>
      </p>
    </div>
  )
}
