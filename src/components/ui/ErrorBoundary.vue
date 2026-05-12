<script setup lang="ts">
import { ref, onErrorCaptured } from 'vue'
import { AlertTriangle, RefreshCw } from 'lucide-vue-next'
import { logger } from '@/utils/logger'

const props = defineProps<{
  fallbackMessage?: string
}>()

const hasError = ref(false)
const errorMessage = ref('')

onErrorCaptured((err) => {
  hasError.value = true
  errorMessage.value = err instanceof Error ? err.message : String(err)
  logger.error('ErrorBoundary caught error', { message: errorMessage.value })
  return false
})

function reset(): void {
  hasError.value = false
  errorMessage.value = ''
}
</script>

<template>
  <div v-if="hasError" class="flex flex-col items-center justify-center p-8 text-surface-500">
    <AlertTriangle :size="32" class="text-red-400 mb-3" />
    <p class="text-sm font-medium mb-1">{{ fallbackMessage || 'Something went wrong' }}</p>
    <p class="text-xs mb-4 max-w-md text-center">{{ errorMessage }}</p>
    <button
      @click="reset"
      class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-primary-500/10 text-primary-500 hover:bg-primary-500/20 transition-colors"
    >
      <RefreshCw :size="14" />
      Retry
    </button>
  </div>
  <slot v-else />
</template>
