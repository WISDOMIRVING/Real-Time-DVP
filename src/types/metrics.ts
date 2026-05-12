import { z } from 'zod'

// ─── Zod Schemas for payload validation ───────────────────────────
export const MetricSnapshotSchema = z.object({
  timestamp: z.number(),
  cpu: z.number().min(0).max(100),
  memory: z.number().min(0).max(100),
  disk: z.number().min(0).max(100),
  network: z.number().min(0),
  requestsPerSecond: z.number().min(0),
  errorRate: z.number().min(0).max(100),
  activeConnections: z.number().min(0),
  responseTime: z.number().min(0),
})

export const ActivityEventSchema = z.object({
  id: z.string(),
  timestamp: z.number(),
  type: z.enum(['info', 'warning', 'error', 'success', 'critical']),
  source: z.string(),
  message: z.string(),
  metadata: z.record(z.unknown()).optional(),
})

export const ServerNodeSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.enum(['healthy', 'degraded', 'down', 'maintenance']),
  region: z.string(),
  cpu: z.number().min(0).max(100),
  memory: z.number().min(0).max(100),
  uptime: z.number().min(0),
})

// ─── TypeScript types inferred from Zod ───────────────────────────
export type MetricSnapshot = z.infer<typeof MetricSnapshotSchema>
export type ActivityEvent = z.infer<typeof ActivityEventSchema>
export type ServerNode = z.infer<typeof ServerNodeSchema>

// ─── Severity type ────────────────────────────────────────────────
export type Severity = 'info' | 'warning' | 'error' | 'success' | 'critical'

// ─── Time range for filtering ─────────────────────────────────────
export type TimeRange = '1m' | '5m' | '15m' | '1h' | 'all'

// ─── Chart type switching ─────────────────────────────────────────
export type ChartType = 'line' | 'area' | 'bar'

// ─── Connection status ────────────────────────────────────────────
export type ConnectionStatus = 'connected' | 'connecting' | 'disconnected' | 'reconnecting' | 'error'

// ─── Dashboard theme ──────────────────────────────────────────────
export type Theme = 'dark' | 'light'

export const ServiceMetricSchema = z.object({
  name: z.string().min(1),
  requests: z.number().int().min(0),
  errors: z.number().int().min(0),
  avgResponseTime: z.number().min(0),
})

// ─── Service metrics for bar chart ────────────────────────────────
export type ServiceMetric = z.infer<typeof ServiceMetricSchema>

// ─── Stream configuration ─────────────────────────────────────────
export interface StreamConfig {
  intervalMs: number
  maxDataPoints: number
  maxActivityEvents: number
}

export const DEFAULT_STREAM_CONFIG: StreamConfig = {
  intervalMs: 1000,
  maxDataPoints: 120,
  maxActivityEvents: 200,
}
