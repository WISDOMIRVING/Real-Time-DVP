import { MetricSnapshotSchema, ActivityEventSchema, ServerNodeSchema, ServiceMetricSchema } from '@/types'
import type { MetricSnapshot, ActivityEvent, ServerNode, ServiceMetric } from '@/types'
import { logger } from '@/utils/logger'

function validate<T>(
  schema: { safeParse: (data: unknown) => { success: boolean; data?: T; error?: { issues: unknown[] } } },
  data: unknown,
  label: string,
): T | null {
  const result = schema.safeParse(data)
  if (result.success) return result.data as T
  logger.warn(`Invalid ${label} payload`, result.error?.issues)
  return null
}

export function validateMetricSnapshot(data: unknown): MetricSnapshot | null {
  return validate(MetricSnapshotSchema, data, 'metric snapshot')
}

export function validateActivityEvent(data: unknown): ActivityEvent | null {
  return validate(ActivityEventSchema, data, 'activity event')
}

export function validateServerNodes(data: unknown): ServerNode[] | null {
  if (!Array.isArray(data)) {
    logger.warn('Invalid server nodes payload: expected array')
    return null
  }
  const results = data.map(item => validate(ServerNodeSchema, item, 'server node'))
  const valid = results.filter((r): r is ServerNode => r !== null)
  if (valid.length !== data.length) {
    logger.warn(`${data.length - valid.length} server nodes failed validation`)
  }
  return valid
}

export function validateServiceMetrics(data: unknown): ServiceMetric[] | null {
  if (!Array.isArray(data)) {
    logger.warn('Invalid service metrics payload: expected array')
    return null
  }
  const results = data.map(item => validate(ServiceMetricSchema, item, 'service metric'))
  const valid = results.filter((r): r is ServiceMetric => r !== null)
  if (valid.length !== data.length) {
    logger.warn(`${data.length - valid.length} service metrics failed validation`)
  }
  return valid
}

export function sanitizeString(input: string): string {
  const entities: Record<string, string> = {
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '&': '&amp;',
  }
  return input.replace(/[<>"'&]/g, char => entities[char] ?? char)
}
