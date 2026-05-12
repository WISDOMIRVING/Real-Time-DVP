import type { MetricSnapshot, ActivityEvent, ServerNode, Severity, ServiceMetric } from '@/types'
import { EVENT_SOURCES, SERVER_REGIONS, SERVICE_NAMES } from '@/utils/constants'
import { clamp } from '@/utils/formatters'
import type { RealtimeDataSource, StreamCallback, ConnectionChangeStatus } from './types'
import { logger } from '@/utils/logger'

function rand(min: number, max: number): number {
  return Math.random() * (max - min) + min
}

function randInt(min: number, max: number): number {
  return Math.floor(rand(min, max + 1))
}

function pick<T>(arr: readonly T[]): T {
  return arr[randInt(0, arr.length - 1)]!
}

function uuid(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

let prevCpu = 45
let prevMemory = 62
let prevDisk = 38
let prevNetwork = 450
let prevRps = 1200
let prevErrorRate = 1.2
let prevConnections = 340
let prevResponseTime = 120

function drift(current: number, min: number, max: number, maxDelta: number): number {
  const delta = rand(-maxDelta, maxDelta)
  return clamp(current + delta, min, max)
}

function maybeSpike(baseValue: number, spikeChance: number, spikeMultiplier: number): number {
  return Math.random() < spikeChance ? baseValue * spikeMultiplier : baseValue
}

export function generateMetricSnapshot(): MetricSnapshot {
  prevCpu = drift(prevCpu, 5, 98, 4)
  prevMemory = drift(prevMemory, 20, 95, 2)
  prevDisk = drift(prevDisk, 15, 90, 0.5)
  prevNetwork = Math.max(0, drift(prevNetwork, 50, 2000, 100))
  prevRps = Math.max(0, drift(prevRps, 200, 5000, 150))
  prevErrorRate = Math.max(0, drift(prevErrorRate, 0, 15, 0.8))
  prevConnections = Math.max(0, Math.round(drift(prevConnections, 50, 2000, 40)))
  prevResponseTime = Math.max(10, drift(prevResponseTime, 30, 800, 25))
  const cpu = maybeSpike(prevCpu, 0.05, 1.4)
  const errorRate = maybeSpike(prevErrorRate, 0.03, 3)
  return {
    timestamp: Date.now(),
    cpu: clamp(Number(cpu.toFixed(1)), 0, 100),
    memory: clamp(Number(prevMemory.toFixed(1)), 0, 100),
    disk: clamp(Number(prevDisk.toFixed(1)), 0, 100),
    network: Number(prevNetwork.toFixed(0)),
    requestsPerSecond: Number(prevRps.toFixed(0)),
    errorRate: clamp(Number(errorRate.toFixed(2)), 0, 100),
    activeConnections: prevConnections,
    responseTime: Number(prevResponseTime.toFixed(0)),
  }
}

const EVENT_TEMPLATES: Record<Severity, string[]> = {
  info: [
    'Deployment completed successfully for service {service}',
    'Auto-scaling triggered: {n} new instances added',
    'SSL certificate renewed for {domain}',
    'Database backup completed ({size} GB)',
    'Cache cleared for {service}',
    'Health check passed for all endpoints',
    'New API version v{version} deployed to staging',
    'CDN cache invalidation completed',
    'Log rotation completed for {service}',
    'DNS propagation complete for {domain}',
  ],
  success: [
    'All services healthy in {region}',
    'Zero-downtime migration completed',
    'Performance optimization reduced latency by {n}%',
    'Incident #{id} resolved - all systems nominal',
    'Database replication lag recovered to <1ms',
    'Rate limiting rules updated successfully',
    'Load balancer health restored in {region}',
  ],
  warning: [
    'High CPU usage detected on {node} ({n}%)',
    'Memory usage approaching threshold ({n}%)',
    'API latency spike detected: {n}ms avg',
    'Disk usage at {n}% on {node}',
    'Connection pool nearing capacity ({n}%)',
    'Slow query detected: {n}ms on {service}',
    'Certificate expiring in {n} days for {domain}',
    'Request queue depth increasing: {n} pending',
  ],
  error: [
    'Service {service} returned 503 errors ({n} occurrences)',
    'Database connection pool exhausted on {node}',
    'Failed health check for {service} endpoint',
    'API rate limit exceeded for client {id}',
    'Authentication service timeout ({n}ms)',
    'Webhook delivery failed for {n} events',
    'Redis cluster node unreachable: {node}',
  ],
  critical: [
    'CRITICAL: {service} is DOWN in {region}',
    'CRITICAL: Database primary failover initiated',
    'CRITICAL: DDoS attack detected - {n} req/s from suspicious IPs',
    'CRITICAL: Data replication failure - split brain detected',
    'CRITICAL: Storage cluster at {n}% capacity',
    'CRITICAL: Unauthorized access attempt detected on {service}',
  ],
}

function fillTemplate(template: string): string {
  return template
    .replace('{service}', pick(SERVICE_NAMES))
    .replace('{node}', `node-${randInt(1, 12)}`)
    .replace('{region}', pick(SERVER_REGIONS))
    .replace('{domain}', pick(['api.pulseops.io', 'dashboard.pulseops.io', 'ws.pulseops.io', 'cdn.pulseops.io']))
    .replace('{n}', String(randInt(2, 98)))
    .replace('{id}', String(randInt(1000, 9999)))
    .replace('{size}', String(randInt(5, 200)))
    .replace('{version}', `${randInt(2, 5)}.${randInt(0, 15)}.${randInt(0, 30)}`)
}

export function generateActivityEvent(): ActivityEvent {
  const roll = Math.random()
  let severity: Severity
  if (roll < 0.35) severity = 'info'
  else if (roll < 0.60) severity = 'success'
  else if (roll < 0.80) severity = 'warning'
  else if (roll < 0.95) severity = 'error'
  else severity = 'critical'
  const templates = EVENT_TEMPLATES[severity]!
  const message = fillTemplate(pick(templates))
  return {
    id: uuid(),
    timestamp: Date.now(),
    type: severity,
    source: pick(EVENT_SOURCES),
    message,
    metadata: { severity, source: pick(EVENT_SOURCES), generatedAt: Date.now() },
  }
}

export function generateServerNodes(): ServerNode[] {
  return SERVER_REGIONS.map((region, i) => {
    const roll = Math.random()
    let status: ServerNode['status']
    if (roll < 0.80) status = 'healthy'
    else if (roll < 0.92) status = 'degraded'
    else if (roll < 0.97) status = 'maintenance'
    else status = 'down'
    return {
      id: `srv-${i + 1}`,
      name: `${region}-primary`,
      status,
      region,
      cpu: clamp(Number(rand(10, 90).toFixed(1)), 0, 100),
      memory: clamp(Number(rand(25, 85).toFixed(1)), 0, 100),
      uptime: randInt(3600, 2_592_000),
    }
  })
}

export function generateServiceMetrics(): ServiceMetric[] {
  return SERVICE_NAMES.map(name => ({
    name,
    requests: randInt(500, 5000),
    errors: randInt(0, 50),
    avgResponseTime: randInt(20, 500),
  }))
}

export class MockRealtimeService implements RealtimeDataSource {
  private metricInterval: ReturnType<typeof setInterval> | null = null
  private activityInterval: ReturnType<typeof setInterval> | null = null
  private serverInterval: ReturnType<typeof setInterval> | null = null
  private serviceInterval: ReturnType<typeof setInterval> | null = null
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null
  private callbacks: StreamCallback = {}
  private _isRunning = false
  private _isPaused = false
  private intervalMs: number
  private simulateErrors: boolean

  constructor(intervalMs = 1000, simulateErrors = true) {
    this.intervalMs = intervalMs
    this.simulateErrors = simulateErrors
  }

  get isRunning(): boolean { return this._isRunning }
  get isPaused(): boolean { return this._isPaused }

  subscribe(callbacks: StreamCallback): void {
    this.callbacks = { ...this.callbacks, ...callbacks }
  }

  start(): void {
    if (this._isRunning) return
    this._isRunning = true
    this._isPaused = false
    this.callbacks.onConnectionChange?.('connected')

    this.metricInterval = setInterval(() => {
      if (this._isPaused) return
      if (this.simulateErrors && Math.random() < 0.01) {
        this.callbacks.onError?.(new Error('Malformed metric payload received'))
        return
      }
      try {
        this.callbacks.onMetric?.(generateMetricSnapshot())
      } catch (err) {
        this.callbacks.onError?.(err instanceof Error ? err : new Error('Unknown metric error'))
      }
    }, this.intervalMs)

    this.activityInterval = setInterval(() => {
      if (this._isPaused) return
      try {
        this.callbacks.onActivity?.(generateActivityEvent())
      } catch (err) {
        this.callbacks.onError?.(err instanceof Error ? err : new Error('Unknown activity error'))
      }
    }, randInt(2000, 4000))

    this.serverInterval = setInterval(() => {
      if (this._isPaused) return
      try {
        this.callbacks.onServerUpdate?.(generateServerNodes())
      } catch (err) {
        this.callbacks.onError?.(err instanceof Error ? err : new Error('Unknown server error'))
      }
    }, 5000)

    this.serviceInterval = setInterval(() => {
      if (this._isPaused) return
      try {
        this.callbacks.onServiceMetrics?.(generateServiceMetrics())
      } catch (err) {
        this.callbacks.onError?.(err instanceof Error ? err : new Error('Unknown service error'))
      }
    }, 3000)

    if (this.simulateErrors) {
      this.scheduleSimulatedDisconnect()
    }
  }

  private scheduleSimulatedDisconnect(): void {
    const disconnectDelay = randInt(45_000, 90_000)
    this.reconnectTimeout = setTimeout(() => {
      if (!this._isRunning || this._isPaused) return
      this.callbacks.onConnectionChange?.('disconnected')
      setTimeout(() => {
        if (this._isRunning) {
          this.callbacks.onConnectionChange?.('reconnecting')
          setTimeout(() => {
            if (this._isRunning) {
              this.callbacks.onConnectionChange?.('connected')
              this.scheduleSimulatedDisconnect()
            }
          }, randInt(1000, 2000))
        }
      }, randInt(2000, 4000))
    }, disconnectDelay)
  }

  pause(): void { this._isPaused = true }
  resume(): void { this._isPaused = false }

  stop(): void {
    this._isRunning = false
    this._isPaused = false
    if (this.metricInterval) clearInterval(this.metricInterval)
    if (this.activityInterval) clearInterval(this.activityInterval)
    if (this.serverInterval) clearInterval(this.serverInterval)
    if (this.serviceInterval) clearInterval(this.serviceInterval)
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout)
    this.metricInterval = null
    this.activityInterval = null
    this.serverInterval = null
    this.serviceInterval = null
    this.reconnectTimeout = null
    this.callbacks.onConnectionChange?.('disconnected')
  }

  destroy(): void {
    this.stop()
    this.callbacks = {}
  }
}

export function createMockDataSource(config: { intervalMs?: number; simulateErrors?: boolean }): RealtimeDataSource {
  return new MockRealtimeService(config.intervalMs, config.simulateErrors)
}
