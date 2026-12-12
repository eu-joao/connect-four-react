import { describe, expect, it } from 'vitest'

describe('ambiente de testes do cliente', () => {
  it('disponibiliza DOM e jest-dom', () => {
    const element = document.createElement('div')
    element.textContent = 'ok'
    document.body.appendChild(element)

    expect(element).toBeInTheDocument()
    expect(element).toHaveTextContent('ok')

    element.remove()
  })
})
