import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ConnectionStatus } from './ConnectionStatus'

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
})

describe('ConnectionStatus', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('mostra o texto longo na tela inicial e o curto nas demais telas', async () => {
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)

    await act(async () => {
      root.render(<ConnectionStatus status="connected" labelVariant="long" />)
    })
    expect(container.textContent).toBe('Conectado ao servidor')

    await act(async () => {
      root.render(<ConnectionStatus status="error" />)
    })
    expect(container.textContent).toBe('Erro')

    await act(async () => {
      root.unmount()
    })
  })
})
