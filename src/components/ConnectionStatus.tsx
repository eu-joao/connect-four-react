import { Badge } from './ui/badge'
import { cn } from '../lib/utils'
import type { ConnectionStatus as ConnectionStatusType } from '../types/socket'

const statusColors: Record<ConnectionStatusType, string> = {
  connected: 'bg-[#22c55e] hover:bg-[#22c55e]',
  connecting: 'bg-[#f59e0b] hover:bg-[#f59e0b]',
  disconnected: 'bg-[#ef4444] hover:bg-[#ef4444]',
  error: 'bg-[#ef4444] hover:bg-[#ef4444]',
}

const shortLabels: Record<ConnectionStatusType, string> = {
  connected: 'Conectado',
  connecting: 'Conectando...',
  disconnected: 'Desconectado',
  error: 'Erro',
}

const longLabels: Record<ConnectionStatusType, string> = {
  connected: 'Conectado ao servidor',
  connecting: 'Conectando...',
  disconnected: 'Desconectado',
  error: 'Erro de conexão',
}

interface ConnectionStatusProps {
  status: ConnectionStatusType
  labelVariant?: 'short' | 'long'
}

export function ConnectionStatus({ status, labelVariant = 'short' }: ConnectionStatusProps) {
  const labels = labelVariant === 'long' ? longLabels : shortLabels

  return (
    <Badge
      className={cn(
        'h-auto rounded-full px-3 py-1.5 text-xs font-semibold text-white',
        statusColors[status] ?? 'bg-gray-500 hover:bg-gray-500'
      )}
    >
      {labels[status] ?? status}
    </Badge>
  )
}
