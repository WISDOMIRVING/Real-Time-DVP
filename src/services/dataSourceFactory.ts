import type { RealtimeDataSource } from './types'
import { createMockDataSource } from './mockStream'
import { createWebSocketDataSource } from './websocketStream'
import { appConfig } from '@/config/env'
import { logger } from '@/utils/logger'

export function createDataSource(): RealtimeDataSource {
  const backendUrl = appConfig.stream.backendUrl

  if (backendUrl) {
    logger.info('Creating WebSocket data source', { url: backendUrl })
    return createWebSocketDataSource({ backendUrl })
  }

  logger.info('Creating mock data source')
  return createMockDataSource({
    intervalMs: appConfig.stream.intervalMs,
    simulateErrors: appConfig.stream.simulateErrors,
  })
}
