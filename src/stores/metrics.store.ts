import { defineStore } from 'pinia'
import { shallowRef, computed } from 'vue'
import type { MetricSnapshot, TimeRange, ServiceMetric, ServerNode, ConnectionStatus } from '@/types'
import { TIME_RANGE_MS } from '@/utils/constants'
import { appConfig } from '@/config/env'

export const useMetricsStore = defineStore('metrics', () => {
  const metrics = shallowRef<MetricSnapshot[]>([])
  const serverNodes = shallowRef<ServerNode[]>([])
  const serviceMetrics = shallowRef<ServiceMetric[]>([])
  const connectionStatus = shallowRef<ConnectionStatus>('disconnected')
  const timeRange = shallowRef<TimeRange>('5m')
  const isPaused = shallowRef(false)
  const lastError = shallowRef<string | null>(null)
  const lastUpdated = shallowRef<number>(Date.now())

  const maxDataPoints = appConfig.stream.maxDataPoints

  const filteredMetrics = computed(() => {
    const range = TIME_RANGE_MS[timeRange.value]
    if (range === undefined || range === Infinity) return metrics.value
    const cutoff = Date.now() - range
    return metrics.value.filter(m => m.timestamp >= cutoff)
  })

  const latestMetric = computed<MetricSnapshot | null>(() => {
    const arr = metrics.value
    return arr.length > 0 ? arr[arr.length - 1]! : null
  })

  const averages = computed(() => {
    const data = filteredMetrics.value
    if (data.length === 0) {
      return { cpu: 0, memory: 0, disk: 0, network: 0, rps: 0, errorRate: 0, connections: 0, responseTime: 0 }
    }
    const sum = data.reduce((acc, m) => ({
      cpu: acc.cpu + m.cpu,
      memory: acc.memory + m.memory,
      disk: acc.disk + m.disk,
      network: acc.network + m.network,
      rps: acc.rps + m.requestsPerSecond,
      errorRate: acc.errorRate + m.errorRate,
      connections: acc.connections + m.activeConnections,
      responseTime: acc.responseTime + m.responseTime,
    }), { cpu: 0, memory: 0, disk: 0, network: 0, rps: 0, errorRate: 0, connections: 0, responseTime: 0 })
    const len = data.length
    return {
      cpu: Number((sum.cpu / len).toFixed(1)),
      memory: Number((sum.memory / len).toFixed(1)),
      disk: Number((sum.disk / len).toFixed(1)),
      network: Number((sum.network / len).toFixed(0)),
      rps: Number((sum.rps / len).toFixed(0)),
      errorRate: Number((sum.errorRate / len).toFixed(2)),
      connections: Number((sum.connections / len).toFixed(0)),
      responseTime: Number((sum.responseTime / len).toFixed(0)),
    }
  })

  const healthyServers = computed(() => serverNodes.value.filter(n => n.status === 'healthy').length)
  const totalServers = computed(() => serverNodes.value.length)

  function addMetric(metric: MetricSnapshot): void {
    const current = [...metrics.value, metric]
    if (current.length > maxDataPoints) {
      metrics.value = current.slice(current.length - maxDataPoints)
    } else {
      metrics.value = current
    }
    lastUpdated.value = Date.now()
  }

  function setServerNodes(nodes: ServerNode[]): void {
    serverNodes.value = nodes
  }

  function setServiceMetrics(data: ServiceMetric[]): void {
    serviceMetrics.value = data
  }

  function setConnectionStatus(status: ConnectionStatus): void {
    connectionStatus.value = status
  }

  function setTimeRange(range: TimeRange): void {
    timeRange.value = range
  }

  function setIsPaused(paused: boolean): void {
    isPaused.value = paused
  }

  function setError(error: string | null): void {
    lastError.value = error
    if (error) {
      setTimeout(() => {
        if (lastError.value === error) {
          lastError.value = null
        }
      }, 5000)
    }
  }

  function clearMetrics(): void {
    metrics.value = []
  }

  return {
    metrics,
    serverNodes,
    serviceMetrics,
    connectionStatus,
    timeRange,
    isPaused,
    lastError,
    lastUpdated,
    filteredMetrics,
    latestMetric,
    averages,
    healthyServers,
    totalServers,
    addMetric,
    setServerNodes,
    setServiceMetrics,
    setConnectionStatus,
    setTimeRange,
    setIsPaused,
    setError,
    clearMetrics,
  }
})
