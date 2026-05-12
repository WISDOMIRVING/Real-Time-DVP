<script setup lang="ts">
import { useMetricsStore } from '@/stores/metrics.store'
import { useRealtimeStream } from '@/composables/useRealtimeStream'
import StatusIndicator from '@/components/ui/StatusIndicator.vue'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'
import { Play, Pause, RefreshCw, Clock, LayoutDashboard, Bell, Menu } from 'lucide-vue-next'
import { TIME_RANGE_LABELS } from '@/utils/constants'
import type { TimeRange } from '@/types'

const metricsStore = useMetricsStore()
const { togglePause } = useRealtimeStream()

const timeRanges: TimeRange[] = ['1m', '5m', '15m', '1h', 'all']
</script>

<template>
  <header class="sticky top-0 z-30 w-full bg-white/80 dark:bg-surface-950/80 backdrop-blur-md border-b border-surface-200/60 dark:border-surface-800/60">
    <div class="px-4 h-16 flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-primary-600 rounded-lg shadow-lg shadow-primary-600/20 overflow-hidden border border-primary-500/20">
          <img src="/logo.png" alt="PulseOps Logo" class="w-full h-full object-cover" />
        </div>
        <div class="hidden sm:block">
          <h1 class="text-lg font-black text-surface-900 dark:text-white tracking-tight">Pulse<span class="text-primary-500">Ops</span></h1>
          <p class="text-[10px] text-surface-500 font-bold uppercase tracking-widest leading-none">Real-Time Analytics</p>
        </div>
      </div>

      <div class="flex items-center gap-2 bg-surface-100 dark:bg-surface-900/50 p-1 rounded-xl border border-surface-200/50 dark:border-surface-800/50">
        <button
          v-for="range in timeRanges"
          :key="range"
          @click="metricsStore.setTimeRange(range)"
          :class="[
            'px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all',
            metricsStore.timeRange === range
              ? 'bg-white dark:bg-surface-700 text-primary-500 dark:text-white shadow-sm'
              : 'text-surface-500 hover:text-surface-900 dark:hover:text-surface-200'
          ]"
        >
          {{ range }}
        </button>

        <div class="w-px h-4 bg-surface-200 dark:bg-surface-700 mx-1"></div>

        <button
          @click="togglePause"
          :class="[
            'p-1.5 rounded-lg transition-all flex items-center gap-2',
            metricsStore.isPaused
              ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20'
              : 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20'
          ]"
        >
          <Pause v-if="!metricsStore.isPaused" :size="16" />
          <Play v-else :size="16" />
          <span class="text-[10px] font-black uppercase pr-1 hidden lg:block">
            {{ metricsStore.isPaused ? 'Paused' : 'Live' }}
          </span>
        </button>
      </div>

      <div class="flex items-center gap-3">
        <div class="hidden md:flex items-center gap-4 mr-2">
          <StatusIndicator :status="metricsStore.connectionStatus" />
          <div class="relative cursor-pointer text-surface-400 hover:text-primary-500 transition-colors">
            <Bell :size="18" />
            <span class="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 border-2 border-white dark:border-surface-950 rounded-full"></span>
          </div>
        </div>

        <div class="h-6 w-px bg-surface-200 dark:bg-surface-800"></div>

        <ThemeToggle />

        <button class="md:hidden p-2 text-surface-500">
          <Menu :size="20" />
        </button>
      </div>
    </div>

    <Transition name="slide-down">
      <div v-if="metricsStore.lastError" class="bg-red-500 text-white px-4 py-1.5 flex items-center justify-center gap-2 text-xs font-bold">
        <RefreshCw :size="14" class="animate-spin" />
        {{ metricsStore.lastError }}
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.slide-down-enter-active, .slide-down-leave-active { transition: all 0.3s ease; }
.slide-down-enter-from, .slide-down-leave-to { transform: translateY(-100%); opacity: 0; }
.no-scrollbar::-webkit-scrollbar { display: none; }
</style>
