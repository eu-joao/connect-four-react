import { Button } from '../ui/button'
import { ConnectionStatus } from '../ConnectionStatus'
import { Board } from './Board'
import { cn } from '../../lib/utils'
import type { Board as BoardType, Player, Position } from '@shared/types'
import type { ConnectionStatus as ConnectionStatusType } from '../../types/socket'

interface GamePageViewProps {
  roomCode: string
  scores: Record<Player, number>
  color: Player
  currentPlayer: Player
  message: string | null
  board: BoardType
  winningLine: Position[] | null
  disabledColumns: boolean[]
  dimmedColumns: boolean[]
  onColumnClick: (col: number) => void
  paused: boolean
  pauseNotice: string | null
  showClaimWin: boolean
  showForfeit: boolean
  gameEnded: boolean
  rematchPending: boolean
  rematchRequestedByMe: boolean
  onLeave: () => void
  onRematch: () => void
  onForfeit: () => void
  onClaimWin: () => void
  status: ConnectionStatusType
}

const dangerButtonClass =
  'h-auto rounded-md border-red-200 bg-red-50 px-3 py-3 text-base font-semibold text-red-600 hover:bg-red-100 hover:text-red-600'

export function GamePageView({
  roomCode,
  scores,
  color,
  currentPlayer,
  message,
  board,
  winningLine,
  disabledColumns,
  dimmedColumns,
  onColumnClick,
  paused,
  pauseNotice,
  showClaimWin,
  showForfeit,
  gameEnded,
  rematchPending,
  rematchRequestedByMe,
  onLeave,
  onRematch,
  onForfeit,
  onClaimWin,
  status,
}: GamePageViewProps) {
  const isRed = color === 'red'

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white p-4">
        <div className="flex flex-col gap-1">
          <h1 className="m-0 text-xl font-bold text-slate-800">Connect Four</h1>
          <span className="font-mono text-xs text-slate-500">Sala: {roomCode}</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-base font-semibold text-red-600">
              {scores.red} {isRed ? ' (você)' : ''}
            </span>
            <span className="font-medium text-slate-400">×</span>
            <span className="text-base font-semibold text-blue-600">
              {scores.blue} {!isRed ? ' (você)' : ''}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={onLeave}
            className="h-auto rounded-md border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100 hover:text-red-600"
          >
            Sair
          </Button>
        </div>
      </header>

      <main className="flex flex-1 justify-center p-4">
        <div className="w-full min-w-0 max-w-[500px]">
          {/* Status da partida */}
          <div className="mb-4 rounded-lg bg-white px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
            <div className="flex items-center gap-2 font-semibold text-slate-800">
              <span
                className={cn(
                  'h-2.5 w-2.5 rounded-full',
                  currentPlayer === 'red' ? 'bg-red-600' : 'bg-blue-600'
                )}
              />
              {message}
            </div>
          </div>

          <Board
            board={board}
            winningLine={winningLine}
            disabledColumns={disabledColumns}
            dimmedColumns={dimmedColumns}
            onColumnClick={onColumnClick}
          />

          {/* Legenda */}
          <div className="mt-4 flex justify-center gap-8 p-2">
            <div className="flex items-center gap-1.5 text-sm text-red-600">
              <span className="h-3 w-3 rounded-full border-2 border-red-800 bg-red-600" /> Vermelho{' '}
              {isRed ? '(você)' : ''}
            </div>
            <div className="flex items-center gap-1.5 text-sm text-blue-600">
              <span className="h-3 w-3 rounded-full border-2 border-blue-800 bg-blue-600" /> Azul{' '}
              {!isRed ? '(você)' : ''}
            </div>
          </div>

          {paused && pauseNotice && (
            <div className="mt-4 rounded-lg border border-amber-300 bg-amber-100 px-4 py-3 text-center font-semibold text-amber-800">
              {pauseNotice}
            </div>
          )}

          {showClaimWin ? (
            <Button
              type="button"
              variant="outline"
              onClick={onClaimWin}
              className={cn('mt-4', dangerButtonClass)}
            >
              Encerrar partida e receber vitória
            </Button>
          ) : showForfeit ? (
            <Button
              type="button"
              variant="outline"
              onClick={onForfeit}
              className={cn('mt-4', dangerButtonClass)}
            >
              Desistir
            </Button>
          ) : null}

          {/* Ações de fim de jogo */}
          {gameEnded && (
            <div className="mt-4 flex flex-col gap-2 rounded-lg bg-white p-4">
              {rematchPending && (
                <Button
                  type="button"
                  onClick={onRematch}
                  className="h-auto w-full rounded-[8px] bg-blue-600 px-3 py-3 text-base font-semibold text-white hover:bg-blue-600/90"
                >
                  Confirmar revanche
                </Button>
              )}
              {!rematchRequestedByMe && !rematchPending && (
                <Button
                  type="button"
                  onClick={onRematch}
                  className="h-auto w-full rounded-[8px] bg-blue-600 px-3 py-3 text-base font-semibold text-white hover:bg-blue-600/90"
                >
                  Pedir revanche
                </Button>
              )}
              {rematchRequestedByMe && !rematchPending && (
                <Button
                  type="button"
                  disabled
                  className="h-auto w-full cursor-not-allowed rounded-[8px] bg-slate-100 px-3 py-3 text-base font-semibold text-slate-400 hover:bg-slate-100 disabled:opacity-100"
                >
                  Revanche pedida - aguardando adversário
                </Button>
              )}
            </div>
          )}
        </div>
      </main>

      <footer className="p-4 text-center">
        <ConnectionStatus status={status} />
      </footer>
    </div>
  )
}
