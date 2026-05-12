/**
 * Application-wide constants
 */

// Chart colors palette (dark mode optimized)
export const CHART_COLORS = {
  cpu: '#818cf8',       // indigo-400
  memory: '#34d399',    // emerald-400
  disk: '#fbbf24',      // amber-400
  network: '#38bdf8',   // sky-400
  requests: '#a78bfa',  // violet-400
  errors: '#f87171',    // red-400
  responseTime: '#fb923c', // orange-400
  connections: '#2dd4bf',  // teal-400
} as const

// Chart colors for light mode
export const CHART_COLORS_LIGHT = {
  cpu: '#4f46e5',       // indigo-600
  memory: '#059669',    // emerald-600
  disk: '#d97706',      // amber-600
  network: '#0284c7',   // sky-600
  requests: '#7c3aed',  // violet-600
  errors: '#dc2626',    // red-600
  responseTime: '#ea580c', // orange-600
  connections: '#0d9488',  // teal-600
} as const

// Severity color map
export const SEVERITY_COLORS: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  info: {
    bg: 'bg-blue-500/10',
    text: 'text-blue-400',
    border: 'border-blue-500/20',
    dot: 'bg-blue-400',
  },
  success: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-400',
    border: 'border-emerald-500/20',
    dot: 'bg-emerald-400',
  },
  warning: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-400',
    border: 'border-amber-500/20',
    dot: 'bg-amber-400',
  },
  error: {
    bg: 'bg-red-500/10',
    text: 'text-red-400',
    border: 'border-red-500/20',
    dot: 'bg-red-400',
  },
  critical: {
    bg: 'bg-rose-500/15',
    text: 'text-rose-400',
    border: 'border-rose-500/30',
    dot: 'bg-rose-400',
  },
}

// Server regions
export const SERVER_REGIONS = ['US-East', 'US-West', 'EU-West', 'EU-Central', 'AP-Southeast', 'AP-Northeast'] as const

// Services for bar chart
export const SERVICE_NAMES = ['API Gateway', 'Auth Service', 'User Service', 'Payment API', 'Notification', 'Analytics', 'CDN', 'Database'] as const

// Activity event sources
export const EVENT_SOURCES = ['api-gateway', 'load-balancer', 'auth-service', 'database', 'cdn', 'kubernetes', 'monitoring', 'ci-cd'] as const

// Time range labels
export const TIME_RANGE_LABELS: Record<string, string> = {
  '1m': 'Last 1 min',
  '5m': 'Last 5 min',
  '15m': 'Last 15 min',
  '1h': 'Last 1 hour',
  'all': 'All data',
}

// Max time range in milliseconds
export const TIME_RANGE_MS: Record<string, number> = {
  '1m': 60_000,
  '5m': 300_000,
  '15m': 900_000,
  '1h': 3_600_000,
  'all': Infinity,
}
