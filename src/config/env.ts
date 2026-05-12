interface AppConfig {
  stream: {
    intervalMs: number
    maxDataPoints: number
    maxActivityEvents: number
    simulateErrors: boolean
    backendUrl: string | undefined
  }
  charts: {
    animationDuration: number
    maxTimestamps: number
  }
  theme: {
    default: 'dark' | 'light'
  }
  app: {
    env: string
    version: string
    sentryDsn: string | undefined
    logLevel: string
  }
}

export type { AppConfig }

function getEnvVar(key: string, fallback: string): string {
  return (import.meta.env[key] as string | undefined) ?? fallback
}

function getEnvInt(key: string, fallback: number): number {
  const val = import.meta.env[key]
  if (val === undefined || val === '') return fallback
  const parsed = parseInt(val as string, 10)
  return Number.isFinite(parsed) ? parsed : fallback
}

function getEnvBool(key: string, fallback: boolean): boolean {
  const val = import.meta.env[key]
  if (val === undefined || val === '') return fallback
  return val === 'true' || val === '1'
}

export const appConfig: AppConfig = {
  stream: {
    intervalMs: getEnvInt('VITE_STREAM_INTERVAL_MS', 1000),
    maxDataPoints: getEnvInt('VITE_MAX_DATA_POINTS', 120),
    maxActivityEvents: getEnvInt('VITE_MAX_ACTIVITY_EVENTS', 200),
    simulateErrors: getEnvBool('VITE_SIMULATE_ERRORS', true),
    backendUrl: getEnvVar('VITE_WS_URL', '') || undefined,
  },
  charts: {
    animationDuration: getEnvInt('VITE_CHART_ANIMATION_DURATION', 300),
    maxTimestamps: getEnvInt('VITE_CHART_MAX_TIMESTAMPS', 60),
  },
  theme: {
    default: getEnvVar('VITE_DEFAULT_THEME') === 'light' ? 'light' : 'dark',
  },
  app: {
    env: getEnvVar('VITE_APP_ENV', 'development'),
    version: getEnvVar('VITE_APP_VERSION', '0.0.0'),
    sentryDsn: getEnvVar('VITE_SENTRY_DSN', '') || undefined,
    logLevel: getEnvVar('VITE_LOG_LEVEL', 'info'),
  },
}
