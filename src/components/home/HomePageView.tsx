import type { FormEvent } from 'react'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { Input } from '../ui/input'
import { ConnectionStatus } from '../ConnectionStatus'
import { cn } from '../../lib/utils'
import type { ConnectionStatus as ConnectionStatusType } from '../../types/socket'

interface HomePageViewProps {
  joinCode: string
  onJoinCodeChange: (value: string) => void
  onCreateRoom: (event: FormEvent) => void
  onJoinRoom: (event: FormEvent) => void
  isCreating: boolean
  isJoining: boolean
  isConnecting: boolean
  joinError: string | null
  error: string | null
  status: ConnectionStatusType
}

const primaryButtonClass =
  'h-auto w-full rounded-[8px] bg-blue-600 px-6 py-3.5 text-base font-semibold text-white hover:bg-blue-600/90 focus-visible:ring-blue-600/50 disabled:opacity-100'

export function HomePageView({
  joinCode,
  onJoinCodeChange,
  onCreateRoom,
  onJoinRoom,
  isCreating,
  isJoining,
  isConnecting,
  joinError,
  error,
  status,
}: HomePageViewProps) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans">
      <header className="border-b border-slate-200 bg-white px-4 py-8 text-center">
        <h1 className="m-0 text-[2.5rem] leading-tight font-bold text-slate-800">Connect Four</h1>
        <p className="mt-2 mb-0 text-[1.1rem] text-slate-500">Jogue Lig 4 com um amigo na rede local</p>
      </header>

      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col items-center justify-center gap-6 px-4 py-8">
        {/* Criar Sala */}
        <Card className="w-full gap-0 rounded-[12px] bg-white p-6 py-6 shadow-[0_1px_3px_rgba(0,0,0,0.1)] ring-0">
          <h2 className="mt-0 mb-2 text-xl font-semibold text-slate-800">Criar nova sala</h2>
          <p className="mt-0 mb-4 text-[0.95rem] leading-relaxed text-slate-500">
            Você será o anfitrião (fichas <strong className="text-red-600">vermelhas</strong>) e começa jogando.
          </p>
          <form onSubmit={onCreateRoom} className="flex flex-col gap-4">
            <Button
              type="submit"
              disabled={isCreating || isJoining || isConnecting}
              className={cn(primaryButtonClass, isCreating && 'bg-blue-300 hover:bg-blue-300')}
            >
              {isCreating ? 'Criando...' : 'Criar sala'}
            </Button>
          </form>
        </Card>

        <div className="my-2 text-center font-medium text-slate-400">ou</div>

        {/* Entrar na Sala */}
        <Card className="w-full gap-0 rounded-[12px] bg-white p-6 py-6 shadow-[0_1px_3px_rgba(0,0,0,0.1)] ring-0">
          <h2 className="mt-0 mb-2 text-xl font-semibold text-slate-800">Entrar em uma sala</h2>
          <p className="mt-0 mb-4 text-[0.95rem] leading-relaxed text-slate-500">
            Peça o código de 4 caracteres para o anfitrião. Você jogará com fichas{' '}
            <strong className="text-blue-600">azuis</strong>.
          </p>
          <form onSubmit={onJoinRoom} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="join-code" className="text-sm font-medium text-gray-700">
                Código da sala
              </label>
              <Input
                id="join-code"
                type="text"
                value={joinCode.toUpperCase()}
                onChange={(e) => onJoinCodeChange(e.target.value)}
                maxLength={4}
                placeholder="ABCD"
                disabled={isCreating || isJoining}
                autoComplete="off"
                autoFocus
                className="h-auto rounded-[8px] border-2 border-slate-200 px-4 py-3 text-center text-2xl tracking-[0.25em] text-foreground uppercase shadow-none transition-colors outline-none focus-visible:border-blue-500 focus-visible:ring-0 disabled:opacity-100 md:text-2xl"
              />
            </div>
            {joinError && <p className="m-0 text-sm text-red-600">{joinError}</p>}
            {error && <p className="m-0 text-sm text-red-600">{error}</p>}
            <Button
              type="submit"
              disabled={isCreating || isJoining || isConnecting || !joinCode.trim()}
              className={cn(primaryButtonClass, isJoining && 'bg-blue-300 hover:bg-blue-300')}
            >
              {isJoining ? 'Entrando...' : 'Entrar na sala'}
            </Button>
          </form>
        </Card>
      </main>

      <footer className="p-4 text-center">
        <ConnectionStatus status={status} labelVariant="long" />
      </footer>
    </div>
  )
}
