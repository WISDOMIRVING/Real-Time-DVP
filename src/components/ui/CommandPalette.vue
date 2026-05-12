<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useMetricsStore } from '@/stores/metrics.store'
import { useThemeStore } from '@/stores/theme.store'
import { useRealtimeStream } from '@/composables/useRealtimeStream'
import { Search, Command, Clock, Moon, Sun, Play, Pause, X } from 'lucide-vue-next'

const isOpen = ref(false)
const searchInput = ref('')
const selectedIndex = ref(0)
const metricsStore = useMetricsStore()
const themeStore = useThemeStore()
const { togglePause } = useRealtimeStream()

const togglePalette = () => {
  isOpen.value = !isOpen.value
  if (isOpen.value) {
    searchInput.value = ''
    selectedIndex.value = 0
  }
}

const handleKeydown = (e: KeyboardEvent) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault()
    togglePalette()
  }
  if (e.key === 'Escape' && isOpen.value) {
    isOpen.value = false
  }
  if (isOpen.value) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      selectedIndex.value = Math.min(selectedIndex.value + 1, filteredCommands.value.length - 1)
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      selectedIndex.value = Math.max(selectedIndex.value - 1, 0)
    }
    if (e.key === 'Enter' && filteredCommands.value[selectedIndex.value]) {
      e.preventDefault()
      execute(filteredCommands.value[selectedIndex.value]!)
    }
  }
}

const commands = [
  { id: '1m', name: 'Range: 1 Minute', keywords: '1m 1 minute time range', icon: Clock, action: () => metricsStore.setTimeRange('1m') },
  { id: '5m', name: 'Range: 5 Minutes', keywords: '5m 5 minute time range', icon: Clock, action: () => metricsStore.setTimeRange('5m') },
  { id: '15m', name: 'Range: 15 Minutes', keywords: '15m 15 minute time range', icon: Clock, action: () => metricsStore.setTimeRange('15m') },
  { id: '1h', name: 'Range: 1 Hour', keywords: '1h 1 hour time range', icon: Clock, action: () => metricsStore.setTimeRange('1h') },
  { id: 'all', name: 'Range: All Data', keywords: 'all full range', icon: Clock, action: () => metricsStore.setTimeRange('all') },
  { id: 'theme', name: 'Toggle Dark/Light Mode', keywords: 'theme dark light mode toggle', icon: Moon, action: () => themeStore.toggleTheme() },
  { id: 'pause', name: 'Pause/Resume Stream', keywords: 'pause resume stream play stop', icon: Play, action: () => togglePause() },
]

const filteredCommands = computed(() => {
  const query = searchInput.value.toLowerCase().trim()
  if (!query) return commands
  return commands.filter(cmd =>
    cmd.name.toLowerCase().includes(query) ||
    cmd.keywords.toLowerCase().includes(query) ||
    cmd.id.includes(query)
  )
})

const execute = (cmd: typeof commands[0]) => {
  cmd.action()
  isOpen.value = false
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <Transition name="fade">
    <div v-if="isOpen" class="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4 bg-surface-950/40 backdrop-blur-sm" @click.self="isOpen = false">
      <div class="w-full max-w-lg bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 rounded-2xl shadow-2xl overflow-hidden animate-scale-in">
        <div class="p-4 border-b border-surface-200 dark:border-surface-700 flex items-center gap-3">
          <Search class="text-surface-400 shrink-0" :size="20" />
          <input
            v-model="searchInput"
            autofocus
            type="text"
            placeholder="Type a command or search..."
            class="flex-1 bg-transparent border-none outline-none text-surface-900 dark:text-white placeholder-surface-500"
          />
          <div class="flex items-center gap-1 px-1.5 py-0.5 rounded border border-surface-200 dark:border-surface-700 text-[10px] text-surface-500 font-mono shrink-0">
            ESC
          </div>
        </div>

        <div class="p-2">
          <p class="px-3 py-2 text-[10px] font-black uppercase tracking-widest text-surface-500">Quick Actions</p>
          <div v-if="filteredCommands.length === 0" class="px-3 py-6 text-center text-surface-500 text-sm">
            No commands found for "{{ searchInput }}"
          </div>
          <div v-else class="space-y-1">
            <button
              v-for="(cmd, index) in filteredCommands"
              :key="cmd.id"
              @click="execute(cmd)"
              :class="[
                'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors group text-left',
                index === selectedIndex
                  ? 'bg-primary-500/10 text-primary-500'
                  : 'hover:bg-primary-500/10 hover:text-primary-500 dark:text-surface-300'
              ]"
            >
              <component :is="cmd.icon" :size="18" class="shrink-0" :class="index === selectedIndex ? 'text-primary-500' : 'text-surface-400 group-hover:text-primary-500'" />
              <span class="text-sm font-medium">{{ cmd.name }}</span>
              <span v-if="index === selectedIndex" class="ml-auto text-[10px] font-bold text-primary-500">↵</span>
            </button>
          </div>
        </div>

        <div class="px-4 py-3 bg-surface-50 dark:bg-surface-950/50 border-t border-surface-200 dark:border-surface-700 flex items-center justify-between">
          <div class="flex items-center gap-4 text-[10px] text-surface-500 font-medium">
            <span class="flex items-center gap-1"><Command :size="10" /> K to search</span>
            <span class="flex items-center gap-1">↑↓ to navigate</span>
            <span class="flex items-center gap-1">ENTER to select</span>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.animate-scale-in {
  animation: scale-in 0.2s ease-out;
}
@keyframes scale-in {
  from { opacity: 0; transform: scale(0.95) translateY(-10px); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}
</style>
