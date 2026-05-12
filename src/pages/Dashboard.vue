<script setup lang="ts">
import { ref, computed, defineAsyncComponent } from 'vue'
import { useMetricsStore } from '@/stores/metrics.store'
import { useChartData } from '@/composables/useChartData'
import DashboardHeader from '@/components/dashboard/DashboardHeader.vue'
import MetricCard from '@/components/metrics/MetricCard.vue'
import ActivityFeed from '@/components/feed/ActivityFeed.vue'
import CommandPalette from '@/components/ui/CommandPalette.vue'
import {
  Cpu,
  Database,
  Activity,
  Zap,
  Globe,
  ShieldAlert,
  BarChart3,
  Clock,
  Server,
} from 'lucide-vue-next'
import type { ChartType } from '@/types'
import ErrorBoundary from '@/components/ui/ErrorBoundary.vue'

const BaseChart = defineAsyncComponent(() => import('@/components/charts/BaseChart.vue'))

const metricsStore = useMetricsStore()
const { chartVersion, buildSystemChartOption, buildNetworkChartOption, buildServiceBarChartOption, buildErrorRpsChartOption } = useChartData()

const activeChartType = ref<ChartType>('area')

const cpuTrend = computed(() => metricsStore.latestMetric && metricsStore.latestMetric.cpu > 80 ? 'up' : 'stable')
</script>

<template>
  <div class="min-h-screen bg-surface-50 dark:bg-surface-950 text-surface-900 dark:text-surface-100 transition-colors duration-300">
    <DashboardHeader />
    <CommandPalette />

    <main class="max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
        <MetricCard
          title="CPU Usage"
          :value="metricsStore.latestMetric?.cpu ?? 0"
          suffix="%"
          :icon="Cpu"
          color="indigo"
          :trend="cpuTrend"
          :trendValue="cpuTrend === 'up' ? '+12%' : 'stable'"
          subtitle="avg across nodes"
        />
        <MetricCard
          title="Memory Load"
          :value="metricsStore.latestMetric?.memory ?? 0"
          suffix="%"
          :icon="Database"
          color="emerald"
          subtitle="optimized"
        />
        <MetricCard
          title="Avg Latency"
          :value="metricsStore.latestMetric?.responseTime ?? 0"
          suffix="ms"
          :icon="Clock"
          color="amber"
          trend="down"
          trendValue="-24ms"
          subtitle="last 5 mins"
        />
        <MetricCard
          title="Network Thruput"
          :value="metricsStore.latestMetric?.network ?? 0"
          suffix="MB/s"
          :icon="Globe"
          color="sky"
          subtitle="outbound traffic"
        />
      </div>

      <div class="grid grid-cols-12 gap-6">
        <div class="col-span-12 xl:col-span-8 space-y-6">
          <div class="bg-white dark:bg-surface-800/50 border border-surface-200/60 dark:border-surface-700/50 rounded-xl p-5 backdrop-blur-sm shadow-sm">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 class="text-lg font-bold flex items-center gap-2">
                  <Activity :size="20" class="text-primary-500" />
                  System Performance
                </h2>
                <p class="text-xs text-surface-500 font-medium">Real-time resource allocation and health</p>
              </div>
              <div class="flex items-center gap-1 bg-surface-100 dark:bg-surface-900/50 p-1 rounded-lg">
                <button
                  v-for="t in (['line', 'area', 'bar'] as ChartType[])"
                  :key="t"
                  @click="activeChartType = t"
                  :class="[
                    'px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-md transition-all',
                    activeChartType === t ? 'bg-white dark:bg-surface-700 text-primary-500 dark:text-white shadow-sm' : 'text-surface-500'
                  ]"
                >
                  {{ t }}
                </button>
              </div>
            </div>
            <ErrorBoundary fallbackMessage="System Performance chart failed to render">
              <BaseChart
                :options="buildSystemChartOption(activeChartType)"
                height="380px"
                :loading="metricsStore.metrics.length === 0"
                :version="chartVersion"
              />
            </ErrorBoundary>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="bg-white dark:bg-surface-800/50 border border-surface-200/60 dark:border-surface-700/50 rounded-xl p-5 backdrop-blur-sm">
              <h3 class="text-sm font-bold flex items-center gap-2 mb-4">
                <Zap :size="16" class="text-sky-400" />
                Network & Latency
              </h3>
              <ErrorBoundary fallbackMessage="Network chart failed to render">
                <BaseChart :options="buildNetworkChartOption()" height="280px" :version="chartVersion" />
              </ErrorBoundary>
            </div>
            <div class="bg-white dark:bg-surface-800/50 border border-surface-200/60 dark:border-surface-700/50 rounded-xl p-5 backdrop-blur-sm">
              <h3 class="text-sm font-bold flex items-center gap-2 mb-4">
                <ShieldAlert :size="16" class="text-red-400" />
                Requests & Errors
              </h3>
              <ErrorBoundary fallbackMessage="Requests/Errors chart failed to render">
                <BaseChart :options="buildErrorRpsChartOption()" height="280px" :version="chartVersion" />
              </ErrorBoundary>
            </div>
          </div>

          <div class="bg-white dark:bg-surface-800/50 border border-surface-200/60 dark:border-surface-700/50 rounded-xl p-5 backdrop-blur-sm">
            <h3 class="text-sm font-bold flex items-center gap-2 mb-4">
              <BarChart3 :size="16" class="text-violet-400" />
              Service Distribution
            </h3>
            <ErrorBoundary fallbackMessage="Service chart failed to render">
              <BaseChart :options="buildServiceBarChartOption()" height="300px" :version="chartVersion" />
            </ErrorBoundary>
          </div>
        </div>

        <div class="col-span-12 xl:col-span-4 space-y-6">
          <div class="bg-white dark:bg-surface-800/50 border border-surface-200/60 dark:border-surface-700/50 rounded-xl p-5 backdrop-blur-sm">
            <h3 class="text-sm font-bold flex items-center gap-2 mb-4">
              <Server :size="16" class="text-emerald-400" />
              Infrastructure Health
            </h3>
            <div v-if="metricsStore.serverNodes.length === 0" class="flex items-center justify-center py-8 text-surface-500 text-sm">
              <div class="flex flex-col items-center gap-2">
                <div class="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
                <span>Loading servers...</span>
              </div>
            </div>
            <div v-else class="space-y-3">
              <div v-for="node in metricsStore.serverNodes" :key="node.id" class="flex items-center justify-between p-2.5 rounded-lg bg-surface-50 dark:bg-surface-900/30 border border-surface-100 dark:border-surface-800/50">
                <div class="flex items-center gap-3">
                  <div :class="['w-2 h-2 rounded-full', node.status === 'healthy' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-red-500']"></div>
                  <div>
                    <p class="text-xs font-bold">{{ node.name }}</p>
                    <p class="text-[10px] text-surface-500">{{ node.region }}</p>
                  </div>
                </div>
                <div class="text-right">
                  <p class="text-xs font-mono font-bold">{{ node.cpu }}% CPU</p>
                  <p class="text-[10px] text-surface-500">{{ node.status }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="h-[600px] xl:h-[calc(100vh-420px)] xl:sticky xl:top-24">
            <ActivityFeed />
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
