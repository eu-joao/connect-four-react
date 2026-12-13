import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Board } from './Board'
import type { Board as BoardType, Position } from '@shared/types'

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
})

function emptyBoard(): BoardType {
  return Array.from({ length: 6 }, () => Array<null>(7).fill(null))
}

describe('Board', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('destaca a linha vencedora e avisa a coluna clicada', async () => {
    const board = emptyBoard()
    board[5][0] = 'red'
    board[5][1] = 'red'
    board[5][2] = 'red'
    board[4][2] = 'blue'
    const winningLine: Position[] = [
      { row: 5, col: 0 },
      { row: 5, col: 1 },
      { row: 5, col: 2 },
    ]
    const onColumnClick = vi.fn()
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)

    await act(async () => {
      root.render(
        <Board
          board={board}
          winningLine={winningLine}
          disabledColumns={[false, false, false, false, false, false, true]}
          dimmedColumns={[false, false, false, false, false, false, false]}
          onColumnClick={onColumnClick}
        />
      )
    })

    const winningCell = container.querySelector('[aria-label="Linha 6, Coluna 1: ficha vermelha"]')
    expect(winningCell?.className).toContain('bg-yellow-200')
    const blueCell = container.querySelector('[aria-label="Linha 5, Coluna 3: ficha azul"]')
    expect(blueCell?.className).toContain('bg-blue-600')

    const columnButton = container.querySelectorAll('button')[2]
    await act(async () => {
      columnButton.click()
    })
    expect(onColumnClick).toHaveBeenCalledWith(2)
    expect(container.querySelectorAll('button')[6].hasAttribute('disabled')).toBe(true)

    await act(async () => {
      root.unmount()
    })
  })
})
