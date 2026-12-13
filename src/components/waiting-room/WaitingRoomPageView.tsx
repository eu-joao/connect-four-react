import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { ConnectionStatus } from '../ConnectionStatus'
import { LinkDisplay } from '../LinkDisplay'
import { cn } from '../../lib/utils'
import type { Player } from '@shared/types'
import type { ConnectionStatus as ConnectionStatusType } from '../../types/socket'

interface WaitingRoomPageViewProps {
  roomCode: string
  localAddresses: string[]
  color: Player | null
  isHost: boolean
  opponentConnected: boolean
  status: ConnectionStatusType
  error: string | null
  onLeave: () => void
}

export function WaitingRoomPageView({
  roomCode,
  localAddresses,
  color,
  isHost,
  opponentConnected,
  status,
  error,
  onLeave,
}: WaitingRoomPageViewProps) {
  const isRed = color === 'red'
  const playerColor = isRed ? 'vermelhas' : 'azuis'
  const playerColorClass = isRed ? 'text-red-600' : 'text-blue-600'

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white p-4">
        <h1 className="m-0 text-2xl font-bold text-slate-800">Connect Four</h1>
        <Button
          type="button"
          variant="outline"
          onClick={onLeave}
          className="h-auto rounded-md border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 hover:text-red-600"
        >
          Sair
        </Button>
      </header>

      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col items-center justify-center px-4 py-8">
        <Card className="w-full gap-0 rounded-[12px] bg-white p-6 py-6 shadow-[0_1px_3px_rgba(0,0,0,0.1)] ring-0">
          <div className="mb-6 text-center">
            <h2 className="mt-0 mb-2 text-xl font-semibold text-slate-800">
              Sala{' '}
              <code className="rounded-md bg-slate-100 px-2 py-1 text-2xl font-bold tracking-[0.2em]">
                {roomCode}
              </code>
            </h2>
            <p className="mt-2 mb-0 text-slate-500">
              Você joga com fichas <strong className={playerColorClass}>{playerColor}</strong>
              {isHost && (
                <Badge className="ml-2 h-auto rounded-full bg-blue-100 px-2 py-0.5 text-[0.7rem] font-semibold text-blue-600 uppercase hover:bg-blue-100">
                  Anfitrião
                </Badge>
              )}
            </p>
          </div>

          <LinkDisplay code={roomCode} localAddresses={localAddresses} />

          <div className="mt-6 rounded-lg bg-slate-50 p-4 text-center">
            {isHost ? (
              <>
                {opponentConnected ? (
                  <div className="flex flex-col items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
                    <strong>Adversário conectado!</strong>
                    <p className="m-0 text-sm text-slate-400">A partida vai começar em instantes...</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-amber-500" />
                    <strong>Aguardando adversário...</strong>
                    <p className="m-0 text-sm text-slate-400">Compartilhe o link ou código acima</p>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
                <strong>Conectado à sala!</strong>
                <p className="m-0 text-sm text-slate-400">
                  A partida começa quando o anfitrião fizer a primeira jogada.
                </p>
              </div>
            )}
          </div>

          {error && (
            <div className={cn('mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600')}>
              {error}
            </div>
          )}
        </Card>
      </main>

      <footer className="p-4 text-center">
        <ConnectionStatus status={status} />
      </footer>
    </div>
  )
}
