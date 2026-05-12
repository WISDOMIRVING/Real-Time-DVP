<script setup lang="ts">
import { computed } from 'vue'
import AnimatedCounter from '@/components/ui/AnimatedCounter.vue'

const props = defineProps<{
  title: string
  value: number
  suffix?: string
  prefix?: string
  decimals?: number
  icon: any
  color: 'indigo' | 'emerald' | 'amber' | 'sky' | 'violet' | 'red' | 'orange' | 'teal'
  trend?: 'up' | 'down' | 'stable'
  trendValue?: string
  subtitle?: string
}>()

const colorClasses = computed(() => {
  const map: Record<string, { bg: string; text: string; ring: string; icon: string; gradient: string }> = {
    indigo: {
      bg: 'bg-indigo-500/10',
      text: 'text-indigo-400',
      ring: 'ring-indigo-500/20',
      icon: 'text-indigo-400',
      gradient: 'from-indigo-500/20 to-transparent',
    },
    emerald: {
      bg: 'bg-emerald-500/10',
      text: 'text-emerald-400',
      ring: 'ring-emerald-500/20',
      icon: 'text-emerald-400',
      gradient: 'from-emerald-500/20 to-transparent',
    },
    amber: {
      bg: 'bg-amber-500/10',
      text: 'text-amber-400',
      ring: 'ring-amber-500/20',
      icon: 'text-amber-400',
      gradient: 'from-amber-500/20 to-transparent',
    },
    sky: {
      bg: 'bg-sky-500/10',
      text: 'text-sky-400',
      ring: 'ring-sky-500/20',
      icon: 'text-sky-400',
      gradient: 'from-sky-500/20 to-transparent',
    },
    violet: {
      bg: 'bg-violet-500/10',
      text: 'text-violet-400',
      ring: 'ring-violet-500/20',
      icon: 'text-violet-400',
      gradient: 'from-violet-500/20 to-transparent',
    },
    red: {
      bg: 'bg-red-500/10',
      text: 'text-red-400',
      ring: 'ring-red-500/20',
      icon: 'text-red-400',
      gradient: 'from-red-500/20 to-transparent',
    },
    orange: {
      bg: 'bg-orange-500/10',
      text: 'text-orange-400',
      ring: 'ring-orange-500/20',
      icon: 'text-orange-400',
      gradient: 'from-orange-500/20 to-transparent',
    },
    teal: {
      bg: 'bg-teal-500/10',
      text: 'text-teal-400',
      ring: 'ring-teal-500/20',
      icon: 'text-teal-400',
      gradient: 'from-teal-500/20 to-transparent',
    },
  }
  return map[props.color] ?? map['indigo']!
})

const trendIcon = computed(() => {
  if (props.trend === 'up') return '↑'
  if (props.trend === 'down') return '↓'
  return '→'
})

const trendColor = computed(() => {
  if (props.trend === 'up') return 'text-emerald-400'
  if (props.trend === 'down') return 'text-red-400'
  return 'text-surface-400'
})
</script>

<template>
  <div
    class="relative overflow-hidden rounded-xl border border-surface-200/60 dark:border-surface-700/50 bg-white dark:bg-surface-800/50 p-4 sm:p-5 transition-all duration-300 hover:border-surface-300 dark:hover:border-surface-600/60 hover:shadow-lg dark:hover:shadow-2xl group backdrop-blur-sm"
  >
    <!-- Subtle gradient glow -->
    <div
      :class="['absolute top-0 right-0 w-32 h-32 bg-gradient-radial opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none', colorClasses.gradient]"
      style="background: radial-gradient(circle at top right, var(--tw-gradient-from) 0%, transparent 70%);"
    />

    <div class="relative flex items-start justify-between">
      <div class="flex-1 min-w-0">
        <p class="text-xs font-medium text-surface-500 dark:text-surface-400 uppercase tracking-wider truncate">
          {{ title }}
        </p>
        <div class="mt-2 flex items-baseline gap-1">
          <span class="text-2xl sm:text-3xl font-bold text-surface-900 dark:text-surface-50 tabular-nums">
            <AnimatedCounter
              :value="value"
              :decimals="decimals ?? 1"
              :prefix="prefix"
              :suffix="suffix"
            />
          </span>
        </div>
        <div v-if="trendValue" class="mt-1.5 flex items-center gap-1">
          <span :class="[trendColor, 'text-xs font-medium']">
            {{ trendIcon }} {{ trendValue }}
          </span>
          <span v-if="subtitle" class="text-xs text-surface-500 dark:text-surface-500">
            {{ subtitle }}
          </span>
        </div>
      </div>
      <div :class="[colorClasses.bg, 'rounded-lg p-2.5 ring-1', colorClasses.ring]">
        <component :is="icon" :size="20" :class="colorClasses.icon" />
      </div>
    </div>
  </div>
</template>
