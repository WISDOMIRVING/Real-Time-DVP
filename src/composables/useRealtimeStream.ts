import { onMounted, onUnmounted, ref, type Ref, type InjectionKey, inject, provide } from 'vue'
import { createDataSource } from '@/services/dataSourceFactory'
import {
  validateMetricSnapshot,
  validateActivityEvent,
  validateServerNodes,
  validateServiceMetrics,
} from '@/services/validators'
import { useMetricsStore } from '@/stores/metrics.store'
import { useActivityStore } from '@/stores/activity.store'
import type { ConnectionStatus } from '@/types'
import type { RealtimeDataSource } from '@/services/types'
import { logger } from '@/utils/logger'
import { appConfig } from '@/config/env'

interface RealtimeStreamContext {
  connectionStatus: Ref<ConnectionStatus>
  errorCount: Ref<number>
  start: () => void
  stop: () => void
  pause: () => void
  resume: () => void
  togglePause: () => void
}

const STREAM_KEY: InjectionKey<RealtimeStreamContext> = Symbol('realtime-stream')

function createStream(): RealtimeStreamContext {
  const metricsStore = useMetricsStore()
  const activityStore = useActivityStore()
  const service = ref<RealtimeDataSource | null>(null)
  const connectionStatus = ref<ConnectionStatus>('disconnected')
  const errorCount = ref(0)

  function start(): void {
    if (service.value?.isRunning) return

    const stream = createDataSource()

    stream.subscribe({
      onMetric: (raw) => {
        const metric = validateMetricSnapshot(raw)
        if (metric) {
          metricsStore.addMetric(metric)
        } else {
          errorCount.value++
          metricsStore.setError('Received invalid metric data')
        }
      },
      onActivity: (raw) => {
        const event = validateActivityEvent(raw)
        if (event) {
          activityStore.addEvent(event)
        } else {
          errorCount.value++
        }
      },
      onServerUpdate: (raw) => {
        const nodes = validateServerNodes(raw)
        if (nodes) {
          metricsStore.setServerNodes(nodes)
        } else {
          errorCount.value++
        }
      },
      onServiceMetrics: (raw) => {
        const metrics = validateServiceMetrics(raw)
        if (metrics) {
          metricsStore.setServiceMetrics(metrics)
        } else {
          errorCount.value++
        }
      },
      onConnectionChange: (status) => {
        const mapped: ConnectionStatus = status === 'reconnecting' ? 'reconnecting' : status
        connectionStatus.value = mapped
        metricsStore.setConnectionStatus(mapped)
        if (status === 'disconnected') {
          metricsStore.setError('Connection lost. Attempting to reconnect...')
        } else if (status === 'connected') {
          metricsStore.setError(null)
          logger.info('Stream connected')
        }
      },
      onError: (error) => {
        errorCount.value++
        metricsStore.setError(error.message)
        logger.error('Stream error', { message: error.message })
      },
    })

    stream.start()
    service.value = stream
    logger.info('Stream started')
  }

  function stop(): void {
    service.value?.stop()
    service.value = null
    logger.info('Stream stopped')
  }

  function pause(): void {
    service.value?.pause()
    metricsStore.setIsPaused(true)
  }

  function resume(): void {
    service.value?.resume()
    metricsStore.setIsPaused(false)
  }

  function togglePause(): void {
    if (metricsStore.isPaused) {
      resume()
    } else {
      pause()
    }
  }

  return { connectionStatus, errorCount, start, stop, pause, resume, togglePause }
}

export function provideRealtimeStream(): RealtimeStreamContext {
  const ctx = createStream()
  provide(STREAM_KEY, ctx)
  return ctx
}

export function useRealtimeStream(): RealtimeStreamContext {
  const injected = inject(STREAM_KEY)
  if (injected) return injected
  logger.warn('useRealtimeStream: no provider found, creating local instance')
  const ctx = createStream()
  onMounted(() => ctx.start())
  onUnmounted(() => ctx.stop())
  return ctx
}

export type { RealtimeStreamContext }
