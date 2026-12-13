import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LinkDisplay } from './LinkDisplay'

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
})

describe('LinkDisplay', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('uses a LAN address instead of localhost in the share link', async () => {
    window.history.replaceState({}, '', '/?old=value')
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)

    await act(async () => {
      root.render(<LinkDisplay code="ABCD" localAddresses={['192.168.1.25']} />)
    })

    expect(container.querySelector<HTMLInputElement>('input')?.value).toBe(
      `http://192.168.1.25${window.location.port ? `:${window.location.port}` : ''}/?room=ABCD`
    )

    const qrContainer = container.querySelector('[role="img"]')
    expect(qrContainer?.getAttribute('aria-label')).toContain('A B C D')
    expect(qrContainer?.querySelector('svg')).not.toBeNull()
    expect(container.textContent).toContain('Aponte a câmera de outro dispositivo para entrar na sala.')

    await act(async () => {
      root.unmount()
    })
  })

  it('copies the link with the selection fallback when Clipboard API is unavailable', async () => {
    window.history.replaceState({}, '', '/')
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined })
    const execCommand = vi.fn(() => true)
    Object.defineProperty(document, 'execCommand', { configurable: true, value: execCommand })
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)

    await act(async () => {
      root.render(<LinkDisplay code="ABCD" localAddresses={['192.168.1.25']} />)
    })

    await act(async () => {
      container.querySelector('button')?.click()
    })

    expect(execCommand).toHaveBeenCalledWith('copy')
    expect(container.querySelector('button')).toHaveTextContent('Copiado!')

    await act(async () => {
      root.unmount()
    })
  })
})
