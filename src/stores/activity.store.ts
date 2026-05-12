import { defineStore } from 'pinia'
import { shallowRef, computed } from 'vue'
import type { ActivityEvent, Severity } from '@/types'
import { appConfig } from '@/config/env'

export const useActivityStore = defineStore('activity', () => {
  const events = shallowRef<ActivityEvent[]>([])
  const filterSeverity = shallowRef<Severity | 'all'>('all')
  const searchQuery = shallowRef('')
  const maxEvents = appConfig.stream.maxActivityEvents

  const filteredEvents = computed(() => {
    let result = events.value
    if (filterSeverity.value !== 'all') {
      result = result.filter(e => e.type === filterSeverity.value)
    }
    if (searchQuery.value.trim()) {
      const query = searchQuery.value.toLowerCase()
      result = result.filter(e =>
        e.message.toLowerCase().includes(query) ||
        e.source.toLowerCase().includes(query)
      )
    }
    return result
  })

  const eventCounts = computed(() => {
    const counts: Record<string, number> = {
      all: events.value.length,
      info: 0,
      success: 0,
      warning: 0,
      error: 0,
      critical: 0,
    }
    for (const event of events.value) {
      if (counts[event.type] !== undefined) {
        counts[event.type]!++
      }
    }
    return counts
  })

  const criticalCount = computed(() => eventCounts.value.critical ?? 0)
  const errorCount = computed(() => eventCounts.value.error ?? 0)
  const warningCount = computed(() => eventCounts.value.warning ?? 0)

  function addEvent(event: ActivityEvent): void {
    const current = [event, ...events.value]
    if (current.length > maxEvents) {
      events.value = current.slice(0, maxEvents)
    } else {
      events.value = current
    }
  }

  function setFilterSeverity(severity: Severity | 'all'): void {
    filterSeverity.value = severity
  }

  function setSearchQuery(query: string): void {
    searchQuery.value = query
  }

  function clearEvents(): void {
    events.value = []
  }

  return {
    events,
    filterSeverity,
    searchQuery,
    filteredEvents,
    eventCounts,
    criticalCount,
    errorCount,
    warningCount,
    addEvent,
    setFilterSeverity,
    setSearchQuery,
    clearEvents,
  }
})
