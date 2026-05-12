import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useActivityStore } from '@/stores/activity.store'

function createEvent(overrides: Partial<Parameters<ReturnType<typeof useActivityStore>['addEvent']>[0]> = {}) {
  return {
    id: `evt-${Math.random()}`,
    timestamp: Date.now(),
    type: 'info' as const,
    source: 'test',
    message: 'test event',
    ...overrides,
  }
}

describe('activity store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts with no events', () => {
    const store = useActivityStore()
    expect(store.events).toHaveLength(0)
  })

  it('adds events (newest first)', () => {
    const store = useActivityStore()
    store.addEvent(createEvent({ message: 'first' }))
    store.addEvent(createEvent({ message: 'second' }))
    expect(store.events).toHaveLength(2)
    expect(store.events[0]!.message).toBe('second')
  })

  it('filters by severity', () => {
    const store = useActivityStore()
    store.addEvent(createEvent({ type: 'info' }))
    store.addEvent(createEvent({ type: 'error' }))
    store.addEvent(createEvent({ type: 'warning' }))

    store.setFilterSeverity('error')
    expect(store.filteredEvents).toHaveLength(1)
    expect(store.filteredEvents[0]!.type).toBe('error')
  })

  it('filters by search query', () => {
    const store = useActivityStore()
    store.addEvent(createEvent({ message: 'deployment completed', source: 'kubernetes' }))
    store.addEvent(createEvent({ message: 'database backup', source: 'database' }))

    store.setSearchQuery('deploy')
    expect(store.filteredEvents).toHaveLength(1)
  })

  it('tracks event counts by severity', () => {
    const store = useActivityStore()
    store.addEvent(createEvent({ type: 'info' }))
    store.addEvent(createEvent({ type: 'info' }))
    store.addEvent(createEvent({ type: 'error' }))

    expect(store.eventCounts.info).toBe(2)
    expect(store.eventCounts.error).toBe(1)
  })

  it('clears all events', () => {
    const store = useActivityStore()
    store.addEvent(createEvent())
    store.clearEvents()
    expect(store.events).toHaveLength(0)
  })
})
