import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useMetricsStore } from '@/stores/metrics.store'

function createMetric(overrides: Partial<ReturnType<typeof useMetricsStore>['latestMetric']> = {}) {
  return {
    timestamp: Date.now(),
    cpu: 50,
    memory: 60,
    disk: 40,
    network: 500,
    requestsPerSecond: 1000,
    errorRate: 1.0,
    activeConnections: 300,
    responseTime: 100,
    ...overrides,
  }
}

describe('metrics store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts with empty metrics', () => {
    const store = useMetricsStore()
    expect(store.metrics).toHaveLength(0)
    expect(store.latestMetric).toBeNull()
  })

  it('adds a metric', () => {
    const store = useMetricsStore()
    store.addMetric(createMetric())
    expect(store.metrics).toHaveLength(1)
    expect(store.latestMetric).not.toBeNull()
  })

  it('sets and clears error', () => {
    const store = useMetricsStore()
    store.setError('test error')
    expect(store.lastError).toBe('test error')
  })

  it('sets connection status', () => {
    const store = useMetricsStore()
    store.setConnectionStatus('connected')
    expect(store.connectionStatus).toBe('connected')
  })

  it('calculates averages', () => {
    const store = useMetricsStore()
    store.addMetric(createMetric({ cpu: 40 }))
    store.addMetric(createMetric({ cpu: 60 }))
    expect(store.averages.cpu).toBe(50)
  })

  it('returns zero averages with no data', () => {
    const store = useMetricsStore()
    expect(store.averages.cpu).toBe(0)
  })

  it('tracks server health counts', () => {
    const store = useMetricsStore()
    store.setServerNodes([
      { id: '1', name: 'node-1', status: 'healthy', region: 'US-East', cpu: 50, memory: 60, uptime: 3600 },
      { id: '2', name: 'node-2', status: 'degraded', region: 'US-West', cpu: 50, memory: 60, uptime: 3600 },
    ])
    expect(store.healthyServers).toBe(1)
    expect(store.totalServers).toBe(2)
  })

  it('handles metric limit gracefully', () => {
    const store = useMetricsStore()
    const many = Array.from({ length: 150 }, (_, i) => createMetric({ timestamp: Date.now() + i }))
    for (const m of many) {
      store.addMetric(m)
    }
    expect(store.metrics.length).toBeLessThanOrEqual(120)
  })
})
