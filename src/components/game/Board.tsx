import { cn } from '../../lib/utils'
import type { Board as BoardType, Cell, Position } from '@shared/types'

interface BoardProps {
  board: BoardType
  winningLine: Position[] | null
  disabledColumns: boolean[]
  dimmedColumns: boolean[]
  onColumnClick: (col: number) => void
}

function getCellClass(cell: Cell, cellKey: string, winningCells: Set<string>) {
  if (winningCells.has(cellKey)) return 'bg-yellow-200'
  if (cell === 'red') return 'bg-red-600'
  if (cell === 'blue') return 'bg-blue-600'
  return 'bg-slate-200'
}

function getCellAriaLabel(cell: Cell) {
  if (cell === 'red') return 'ficha vermelha'
  if (cell === 'blue') return 'ficha azul'
  return 'vazio'
}

export function Board({ board, winningLine, disabledColumns, dimmedColumns, onColumnClick }: BoardProps) {
  const winningCells = new Set<string>()
  if (winningLine) {
    winningLine.forEach((pos: Position) => {
      winningCells.add(`${pos.row}-${pos.col}`)
    })
  }

  return (
    <div
      className="mx-auto flex w-full max-w-[432px] gap-1 rounded-[8px] bg-[#1e40af] p-2"
      role="grid"
      aria-label="Tabuleiro Connect Four"
    >
      {Array.from({ length: 7 }).map((_, col) => (
        <button
          key={col}
          type="button"
          onClick={() => onColumnClick(col)}
          disabled={disabledColumns[col]}
          className={cn(
            'relative flex min-w-0 grow-0 shrink basis-14 cursor-pointer flex-col gap-1 border-0 bg-transparent p-0 transition-opacity duration-200',
            dimmedColumns[col] ? 'opacity-50' : 'opacity-100'
          )}
          aria-label={`Coluna ${col + 1}${board[0][col] !== null ? ' (cheia)' : ''}`}
        >
          <div className="absolute inset-0 rounded-[4px] bg-white/10 opacity-0 transition-opacity duration-100" />
          {Array.from({ length: 6 }).map((_, row) => (
            <div
              key={row}
              className={cn(
                'aspect-square w-full rounded-full border-2 border-[#1e3a8a] transition-colors duration-200',
                getCellClass(board[row][col], `${row}-${col}`, winningCells)
              )}
              role="gridcell"
              aria-label={`Linha ${row + 1}, Coluna ${col + 1}: ${getCellAriaLabel(board[row][col])}`}
            />
          ))}
        </button>
      ))}
    </div>
  )
}
