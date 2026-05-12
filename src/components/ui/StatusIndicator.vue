<script setup lang="ts">
import { computed } from 'vue'
import type { ConnectionStatus } from '@/types'

const props = defineProps<{
  status: ConnectionStatus
}>()

const statusConfig = computed(() => {
  const configs: Record<ConnectionStatus, { label: string; color: string; pulse: boolean }> = {
    connected: { label: 'Connected', color: 'bg-emerald-400', pulse: true },
    connecting: { label: 'Connecting', color: 'bg-amber-400', pulse: true },
    disconnected: { label: 'Disconnected', color: 'bg-red-400', pulse: false },
    reconnecting: { label: 'Reconnecting', color: 'bg-amber-400', pulse: true },
    error: { label: 'Error', color: 'bg-red-400', pulse: false },
  }
  return configs[props.status]
})
</script>

<template>
  <div class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-800/50 dark:bg-surface-800/50 border border-surface-700/30 dark:border-surface-700/30 backdrop-blur-sm">
    <span class="relative flex h-2.5 w-2.5">
      <span
        v-if="statusConfig.pulse"
        :class="[statusConfig.color, 'absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping']"
      />
      <span
        :class="[statusConfig.color, 'relative inline-flex rounded-full h-2.5 w-2.5']"
      />
    </span>
    <span class="text-xs font-medium text-surface-300 dark:text-surface-300">
      {{ statusConfig.label }}
    </span>
  </div>
</template>
