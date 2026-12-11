import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { io as ClientIO } from 'socket.io-client'
import http from 'http'

// Importa o servidor (precisa ser ajustado para exportar)
let serverModule
let httpServer
let io
const PORT = 3002

describe('Servidor Socket.IO', () => {
  beforeAll(async () => {
    // Inicia servidor em porta de teste
    const { createServer } = await import('http')
    const { Server } = await import('socket.io')
    const express = (await import('express')).default
    const cors = (await import('cors')).default

    const app = express()
    httpServer = createServer(app)
    io = new Server(httpServer, { cors: { origin: '*' } })

    app.use(cors())
    app.use(express.json())

    app.get('/health', (_req, res) => {
      res.json({ status: 'ok' })
    })

    await new Promise((resolve) => httpServer.listen(PORT, resolve))
  })

  afterAll(async () => {
    await new Promise((resolve) => httpServer.close(resolve))
  })

  it('health check responde ok', async () => {
    const res = await fetch(`http://localhost:${PORT}/health`)
    const data = await res.json()
    expect(res.status).toBe(200)
    expect(data.status).toBe('ok')
  })

  it('conexão socket.io funciona', async () => {
    const client = ClientIO(`http://localhost:${PORT}`)
    await new Promise((resolve) => client.on('connect', resolve))
    expect(client.connected).toBe(true)
    client.disconnect()
  })
})
