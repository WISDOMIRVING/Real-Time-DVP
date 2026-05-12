<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, shallowRef } from 'vue'
import * as echarts from 'echarts'
import { useResizeObserver } from '@vueuse/core'
import { useThemeStore } from '@/stores/theme.store'

const props = defineProps<{
  options: echarts.EChartsOption
  height?: string
  loading?: boolean
  version?: number
}>()

const chartRef = ref<HTMLElement | null>(null)
const chartInstance = shallowRef<echarts.ECharts | null>(null)
const themeStore = useThemeStore()

function initChart(): void {
  if (!chartRef.value) return
  if (chartInstance.value) {
    chartInstance.value.dispose()
  }
  chartInstance.value = echarts.init(chartRef.value, themeStore.theme === 'dark' ? 'dark' : undefined, {
    renderer: 'canvas',
    useDirtyRect: true,
  })
  chartInstance.value.setOption(props.options)
}

function updateChart(): void {
  if (chartInstance.value) {
    chartInstance.value.setOption(props.options, {
      notMerge: false,
      lazyUpdate: true,
      silent: true,
    })
  }
}

watch(() => props.version, () => {
  updateChart()
})

watch(() => props.options, () => {
  updateChart()
}, { shallow: true })

watch(() => themeStore.theme, () => {
  initChart()
})

useResizeObserver(chartRef, () => {
  chartInstance.value?.resize({
    animation: {
      duration: 300,
      easing: 'cubicOut',
    },
  })
})

onMounted(() => {
  initChart()
})

onUnmounted(() => {
  chartInstance.value?.dispose()
})

defineExpose({
  getInstance: () => chartInstance.value,
})
</script>

<template>
  <div class="relative w-full overflow-hidden">
    <div
      ref="chartRef"
      :style="{ height: height || '350px' }"
      class="w-full"
    ></div>
    <Transition name="fade">
      <div v-if="loading" class="absolute inset-0 flex items-center justify-center bg-surface-900/10 dark:bg-surface-950/20 backdrop-blur-xs z-10">
        <div class="flex flex-col items-center gap-3">
          <div class="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <span class="text-xs font-medium text-surface-400 uppercase tracking-widest">Streaming Data...</span>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
