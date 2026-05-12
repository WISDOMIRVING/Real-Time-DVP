<script setup lang="ts">
import { ref } from 'vue'
import { useActivityStore } from '@/stores/activity.store'
import { SEVERITY_COLORS } from '@/utils/constants'
import { formatTimePrecise, formatRelativeTime } from '@/utils/formatters'
import { Search, Filter, Trash2, ChevronDown } from 'lucide-vue-next'

const activityStore = useActivityStore()
const isAutoScroll = ref(true)
const feedContainer = ref<HTMLElement | null>(null)

const handleScroll = (e: Event) => {
  const target = e.target as HTMLElement
  const isAtBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 50
  isAutoScroll.value = isAtBottom
}

const clearLogs = () => {
  if (confirm('Clear all activity logs?')) {
    activityStore.clearEvents()
  }
}
</script>

<template>
  <div class="flex flex-col h-full bg-white dark:bg-surface-800/50 border border-surface-200/60 dark:border-surface-700/50 rounded-xl overflow-hidden backdrop-blur-sm shadow-sm">
    <!-- Header -->
    <div class="px-4 py-3 border-b border-surface-200/60 dark:border-surface-700/50 flex items-center justify-between gap-4">
      <div class="flex items-center gap-2">
        <h3 class="font-bold text-surface-900 dark:text-surface-100">Live Activity</h3>
        <span class="px-2 py-0.5 rounded-md bg-primary-500/10 text-primary-400 text-[10px] font-bold uppercase tracking-wider">Real-time</span>
      </div>
      
      <div class="flex items-center gap-2">
        <div class="relative hidden sm:block">
          <Search class="absolute left-2.5 top-1/2 -translate-y-1/2 text-surface-500" :size="14" />
          <input 
            v-model="activityStore.searchQuery"
            type="text" 
            placeholder="Search logs..." 
            class="pl-8 pr-3 py-1.5 bg-surface-100 dark:bg-surface-900/50 border border-surface-200 dark:border-surface-700 rounded-lg text-xs focus:ring-1 focus:ring-primary-500 outline-none transition-all w-48"
          />
        </div>
        
        <button 
          @click="clearLogs"
          class="p-1.5 rounded-lg text-surface-500 hover:text-red-400 hover:bg-red-400/10 transition-colors"
          title="Clear Logs"
        >
          <Trash2 :size="16" />
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="px-4 py-2 border-b border-surface-200/60 dark:border-surface-700/50 flex items-center gap-2 overflow-x-auto no-scrollbar">
      <button 
        v-for="sev in ['all', 'info', 'success', 'warning', 'error', 'critical']" 
        :key="sev"
        @click="activityStore.setFilterSeverity(sev as any)"
        :class="[
          'px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all',
          activityStore.filterSeverity === sev 
            ? 'bg-primary-500 text-white shadow-md shadow-primary-500/20' 
            : 'text-surface-500 hover:text-surface-300 hover:bg-surface-700/50'
        ]"
      >
        {{ sev }}
      </button>
    </div>

    <!-- Feed Content -->
    <div 
      ref="feedContainer"
      @scroll="handleScroll"
      class="flex-1 overflow-y-auto overflow-x-hidden relative"
    >
      <div v-if="activityStore.filteredEvents.length === 0" class="flex flex-col items-center justify-center h-full opacity-40 py-12">
        <Filter :size="32" class="mb-2" />
        <p class="text-sm">No events found</p>
      </div>
      
      <TransitionGroup name="list" tag="div" class="divide-y divide-surface-200/40 dark:divide-surface-700/30">
        <div 
          v-for="event in activityStore.filteredEvents" 
          :key="event.id"
          class="px-4 py-3 hover:bg-surface-50 dark:hover:bg-surface-700/20 transition-colors group"
        >
          <div class="flex items-start gap-3">
            <div :class="['mt-1 w-2 h-2 rounded-full shrink-0 shadow-sm', SEVERITY_COLORS[event.type]?.dot]"></div>
            
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between gap-2 mb-1">
                <span :class="['text-[10px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded', SEVERITY_COLORS[event.type]?.text, SEVERITY_COLORS[event.type]?.bg]">
                  {{ event.type }}
                </span>
                <span class="text-[10px] text-surface-500 font-mono">
                  {{ formatTimePrecise(event.timestamp) }}
                </span>
              </div>
              
              <p class="text-xs text-surface-700 dark:text-surface-200 leading-relaxed break-words">
                <span class="font-bold text-primary-400">[{{ event.source }}]</span> 
                {{ event.message }}
              </p>
              
              <div class="mt-1 flex items-center justify-between">
                <span class="text-[10px] text-surface-500 italic">
                  {{ formatRelativeTime(event.timestamp) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </TransitionGroup>
      
      <!-- Auto-scroll indicator -->
      <div 
        v-if="!isAutoScroll" 
        @click="isAutoScroll = true; feedContainer?.scrollTo({ top: 0, behavior: 'smooth' })"
        class="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-primary-600 text-white text-xs font-bold rounded-full shadow-lg cursor-pointer hover:bg-primary-500 animate-bounce transition-all flex items-center gap-2"
      >
        <ChevronDown :size="14" />
        New events below
      </div>
    </div>
  </div>
</template>

<style scoped>
.list-enter-active,
.list-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.list-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}
.list-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
