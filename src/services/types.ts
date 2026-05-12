import type { MetricSnapshot, ActivityEvent, ServerNode, ServiceMetric } from '@/types'

export type ConnectionChangeStatus = 'connected' | 'disconnected' | 'reconnecting'

export type StreamCallback = {
  onMetric?: (metric: MetricSnapshot) => void
  onActivity?: (event: ActivityEvent) => void
  onServerUpdate?: (nodes: ServerNode[]) => void
  onServiceMetrics?: (metrics: ServiceMetric[]) => void
  onConnectionChange?: (status: ConnectionChangeStatus) => void
  onError?: (error: Error) => void
}

export interface RealtimeDataSource {
  readonly isRunning: boolean
  readonly isPaused: boolean
  subscribe(callbacks: StreamCallback): void
  start(): void
  pause(): void
  resume(): void
  stop(): void
  destroy(): void
}

export type DataSourceFactory = (config: {
  intervalMs?: number
  simulateErrors?: boolean
  backendUrl?: string
}) => RealtimeDataSource
