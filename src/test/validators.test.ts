import { describe, it, expect } from 'vitest'
import {
  validateMetricSnapshot,
  validateActivityEvent,
  validateServerNodes,
  validateServiceMetrics,
  sanitizeString,
} from '@/services/validators'

describe('validateMetricSnapshot', () => {
  const validMetric = {
    timestamp: Date.now(),
    cpu: 45.5,
    memory: 62.1,
    disk: 38.0,
    network: 450,
    requestsPerSecond: 1200,
    errorRate: 1.2,
    activeConnections: 340,
    responseTime: 120,
  }

  it('returns data for valid metric snapshot', () => {
    const result = validateMetricSnapshot(validMetric)
    expect(result).not.toBeNull()
    expect(result!.cpu).toBe(45.5)
  })

  it('returns null for invalid cpu (over 100)', () => {
    const result = validateMetricSnapshot({ ...validMetric, cpu: 150 })
    expect(result).toBeNull()
  })

  it('returns null for missing fields', () => {
    const result = validateMetricSnapshot({ timestamp: Date.now() })
    expect(result).toBeNull()
  })

  it('returns null for negative values', () => {
    const result = validateMetricSnapshot({ ...validMetric, network: -1 })
    expect(result).toBeNull()
  })
})

describe('validateActivityEvent', () => {
  const validEvent = {
    id: 'test-123',
    timestamp: Date.now(),
    type: 'info' as const,
    source: 'api-gateway',
    message: 'Test event',
  }

  it('returns data for valid activity event', () => {
    const result = validateActivityEvent(validEvent)
    expect(result).not.toBeNull()
    expect(result!.id).toBe('test-123')
  })

  it('accepts all valid severity types', () => {
    for (const type of ['info', 'warning', 'error', 'success', 'critical']) {
      const result = validateActivityEvent({ ...validEvent, type })
      expect(result).not.toBeNull()
    }
  })

  it('rejects invalid severity type', () => {
    const result = validateActivityEvent({ ...validEvent, type: 'invalid' })
    expect(result).toBeNull()
  })

  it('accepts event with optional metadata', () => {
    const withMeta = { ...validEvent, metadata: { key: 'value' } }
    const result = validateActivityEvent(withMeta)
    expect(result).not.toBeNull()
    expect(result!.metadata).toEqual({ key: 'value' })
  })
})

describe('validateServerNodes', () => {
  const validNode = {
    id: 'srv-1',
    name: 'US-East-primary',
    status: 'healthy' as const,
    region: 'US-East',
    cpu: 45.0,
    memory: 60.0,
    uptime: 3600,
  }

  it('returns nodes for valid array', () => {
    const result = validateServerNodes([validNode])
    expect(result).not.toBeNull()
    expect(result).toHaveLength(1)
  })

  it('returns null for non-array input', () => {
    const result = validateServerNodes(validNode)
    expect(result).toBeNull()
  })

  it('filters out invalid nodes and warns', () => {
    const result = validateServerNodes([validNode, { ...validNode, cpu: 200 }])
    expect(result).not.toBeNull()
    expect(result).toHaveLength(1)
  })
})

describe('validateServiceMetrics', () => {
  const validMetric = {
    name: 'API Gateway',
    requests: 1000,
    errors: 5,
    avgResponseTime: 120,
  }

  it('returns metrics for valid array', () => {
    const result = validateServiceMetrics([validMetric])
    expect(result).not.toBeNull()
    expect(result).toHaveLength(1)
  })

  it('rejects with empty name', () => {
    const result = validateServiceMetrics([{ ...validMetric, name: '' }])
    expect(result).not.toBeNull()
    expect(result).toHaveLength(0)
  })

  it('rejects negative requests', () => {
    const result = validateServiceMetrics([{ ...validMetric, requests: -1 }])
    expect(result).not.toBeNull()
    expect(result).toHaveLength(0)
  })
})

describe('sanitizeString', () => {
  it('strips HTML tags', () => {
    expect(sanitizeString('<script>alert("xss")</script>')).not.toContain('<script>')
  })

  it('encodes dangerous characters', () => {
    expect(sanitizeString('<>&"\'')).toBe('&lt;&gt;&amp;&quot;&#x27;')
  })

  it('returns safe strings unchanged', () => {
    expect(sanitizeString('hello world')).toBe('hello world')
  })
})
