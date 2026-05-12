export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

const LOG_LEVELS: LogLevel[] = ['debug', 'info', 'warn', 'error']
const LOG_LEVEL_MAP: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
}

export type LogTransport = (level: LogLevel, message: string, meta?: unknown) => void

class Logger {
  private level: LogLevel = 'info'
  private prefix: string
  private transports: LogTransport[] = []

  constructor(prefix = 'PulseOps') {
    this.prefix = prefix
  }

  addTransport(transport: LogTransport): void {
    this.transports.push(transport)
  }

  setLevel(level: LogLevel): void {
    this.level = level
  }

  private shouldLog(level: LogLevel): boolean {
    const currentEnvLevel =
      (import.meta.env.VITE_LOG_LEVEL as LogLevel | undefined) ?? this.level
    return LOG_LEVEL_MAP[level] >= LOG_LEVEL_MAP[currentEnvLevel]
  }

  private emit(level: LogLevel, message: string, meta?: unknown): void {
    if (!this.shouldLog(level)) return
    const ts = new Date().toISOString()
    const formatted = `[${ts}] [${this.prefix}] [${level.toUpperCase()}] ${message}`
    for (const transport of this.transports) {
      try {
        transport(level, formatted, meta)
      } catch {
        // Silently fail — logger should never throw
      }
    }
  }

  debug(message: string, meta?: unknown): void {
    this.emit('debug', message, meta)
  }

  info(message: string, meta?: unknown): void {
    this.emit('info', message, meta)
  }

  warn(message: string, meta?: unknown): void {
    this.emit('warn', message, meta)
  }

  error(message: string, meta?: unknown): void {
    this.emit('error', message, meta)
  }
}

const logger = new Logger()

logger.addTransport((level, formatted) => {
  switch (level) {
    case 'debug': console.debug(formatted); break
    case 'info': console.info(formatted); break
    case 'warn': console.warn(formatted); break
    case 'error': console.error(formatted); break
  }
})

export { logger }
export { Logger }
