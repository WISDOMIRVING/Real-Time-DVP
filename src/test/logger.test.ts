import { describe, it, expect, vi } from 'vitest'
import { logger } from '@/utils/logger'

describe('logger', () => {
  beforeEach(() => {
    vi.spyOn(console, 'debug').mockImplementation(() => {})
    vi.spyOn(console, 'info').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('logs info messages', () => {
    logger.info('test message')
    expect(console.info).toHaveBeenCalledWith(
      expect.stringContaining('[PulseOps]')
    )
  })

  it('logs error messages', () => {
    logger.error('error message')
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining('[PulseOps]')
    )
  })

  it('includes message in log output', () => {
    logger.info('hello')
    expect(console.info).toHaveBeenCalledWith(
      expect.stringContaining('hello')
    )
  })
})
