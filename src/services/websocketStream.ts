import type { RealtimeDataSource, StreamCallback, ConnectionChangeStatus } from './types'
import { logger } from '@/utils/logger'

export class WebSocketRealtimeService implements RealtimeDataSource {
  private ws: WebSocket | null = null
  private url: string
  private _isRunning = false
  private _isPaused = false
  private callbacks: StreamCallback = {}
  private reconnectAttempts = 0
  private maxReconnectAttempts = 10
  private reconnectDelay = 1000
  private intentionalClose = false

  constructor(url: string) {
    this.url = url
  }

  get isRunning(): boolean { return this._isRunning }
  get isPaused(): boolean { return this._isPaused }

  subscribe(callbacks: StreamCallback): void {
    this.callbacks = { ...this.callbacks, ...callbacks }
  }

  start(): void {
    if (this._isRunning) return
    this._isRunning = true
    this.intentionalClose = false
    this.connect()
  }

  private connect(): void {
    if (!this._isRunning) return
    try {
      this.ws = new WebSocket(this.url)
      this.callbacks.onConnectionChange?.('reconnecting')
    } catch (err) {
      logger.error('WebSocket connection failed', err)
      this.callbacks.onError?.(err instanceof Error ? err : new Error('WebSocket connection failed'))
      this.scheduleReconnect()
      return
    }

    this.ws.onopen = () => {
      this._isPaused = false
      this.reconnectAttempts = 0
      this.reconnectDelay = 1000
      this.callbacks.onConnectionChange?.('connected')
      logger.info('WebSocket connected', { url: this.url })
    }

    this.ws.onmessage = (event: MessageEvent) => {
      if (this._isPaused) return
      try {
        const payload = JSON.parse(event.data)
        this.dispatchPayload(payload)
      } catch (err) {
        logger.warn('Failed to parse WebSocket message', event.data)
        this.callbacks.onError?.(new Error('Failed to parse server message'))
      }
    }

    this.ws.onerror = () => {
      logger.warn('WebSocket error')
      this.callbacks.onError?.(new Error('WebSocket connection error'))
    }

    this.ws.onclose = () => {
      if (this.intentionalClose) return
      this.callbacks.onConnectionChange?.('disconnected')
      if (this._isRunning) {
        this.scheduleReconnect()
      }
    }
  }

  private dispatchPayload(payload: Record<string, unknown>): void {
    const { type, data } = payload
    switch (type) {
      case 'metric':
        this.callbacks.onMetric?.(data as any)
        break
      case 'activity':
        this.callbacks.onActivity?.(data as any)
        break
      case 'servers':
        this.callbacks.onServerUpdate?.(data as any)
        break
      case 'service_metrics':
        this.callbacks.onServiceMetrics?.(data as any)
        break
      default:
        logger.debug('Unknown message type', { type })
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      logger.error('Max reconnect attempts reached')
      this.callbacks.onError?.(new Error('Max reconnect attempts reached'))
      this.stop()
      return
    }
    this.reconnectAttempts++
    const delay = Math.min(this.reconnectDelay, 30_000)
    this.reconnectDelay *= 2
    logger.info(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`)
    setTimeout(() => this.connect(), delay)
  }

  pause(): void {
    this._isPaused = true
  }

  resume(): void {
    this._isPaused = false
  }

  stop(): void {
    this._isRunning = false
    this.intentionalClose = true
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.callbacks.onConnectionChange?.('disconnected')
  }

  destroy(): void {
    this.stop()
    this.callbacks = {}
  }
}

export function createWebSocketDataSource(config: { backendUrl: string }): RealtimeDataSource {
  return new WebSocketRealtimeService(config.backendUrl)
}
