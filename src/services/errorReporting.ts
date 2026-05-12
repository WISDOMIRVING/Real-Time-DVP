import { logger, type LogLevel } from '@/utils/logger'
import { appConfig } from '@/config/env'

type ErrorReporter = {
  captureMessage: (message: string, level: LogLevel) => void
  captureException: (error: Error) => void
}

let reporter: ErrorReporter | null = null

function loadSentryScript(dsn: string): Promise<boolean> {
  return new Promise((resolve) => {
    const publicKey = dsn.replace(/^https:\/\//, '').split('@')[0]
    if (!publicKey) {
      resolve(false)
      return
    }
    const script = document.createElement('script')
    script.src = `https://js.sentry-cdn.com/${publicKey}.min.js`
    script.crossOrigin = 'anonymous'
    script.setAttribute('data-lazy', 'no')
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.head.appendChild(script)
  })
}

async function initSentry(): Promise<ErrorReporter | null> {
  const dsn = appConfig.app.sentryDsn
  if (!dsn || appConfig.app.env === 'development') return null

  const loaded = await loadSentryScript(dsn)
  if (!loaded) {
    logger.warn('Failed to load Sentry SDK')
    return null
  }

  const Sentry = (window as any).Sentry
  if (!Sentry) {
    logger.warn('Sentry SDK loaded but global not found')
    return null
  }

  Sentry.init({
    dsn,
    environment: appConfig.app.env,
    release: appConfig.app.version,
    tracesSampleRate: 0.1,
  })

  logger.info('Sentry initialized')
  return {
    captureMessage: (msg, level) => Sentry.captureMessage(msg, level),
    captureException: (err) => Sentry.captureException(err),
  }
}

export async function initErrorReporting(): Promise<void> {
  reporter = await initSentry()
  if (!reporter) {
    logger.info('Running without remote error tracking')
  }
}

export function captureError(error: Error): void {
  logger.error(error.message)
  reporter?.captureException(error)
}

export function captureMessage(message: string, level: LogLevel = 'info'): void {
  reporter?.captureMessage(message, level)
}
