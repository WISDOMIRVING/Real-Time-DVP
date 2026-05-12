import { computed, ref, watch } from 'vue'
import * as echarts from 'echarts'
import { useMetricsStore } from '@/stores/metrics.store'
import { formatTime } from '@/utils/formatters'
import { CHART_COLORS, CHART_COLORS_LIGHT } from '@/utils/constants'
import { useThemeStore } from '@/stores/theme.store'
import type { ChartType } from '@/types'
import { appConfig } from '@/config/env'

export function useChartData() {
  const metricsStore = useMetricsStore()
  const themeStore = useThemeStore()
  const chartVersion = ref(0)

  watch(() => metricsStore.lastUpdated, () => {
    chartVersion.value++
  })

  const colors = computed(() =>
    themeStore.theme === 'dark' ? CHART_COLORS : CHART_COLORS_LIGHT
  )

  const timestamps = computed(() =>
    metricsStore.filteredMetrics.map(m => formatTime(m.timestamp))
  )

  function buildSystemChartOption(chartType: ChartType = 'line'): echarts.EChartsOption {
    const isDark = themeStore.theme === 'dark'
    const textColor = isDark ? '#94a3b8' : '#475569'
    const gridLineColor = isDark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(71, 85, 105, 0.08)'
    const isArea = chartType === 'area'
    const isBar = chartType === 'bar'

    const commonSeriesConfig = {
      type: isBar ? 'bar' : 'line',
      smooth: !isBar,
      symbol: 'none',
      lineWidth: 2,
      animationDuration: appConfig.charts.animationDuration,
      animationEasing: 'cubicOut' as const,
      ...(isArea ? { areaStyle: { opacity: 0.15 } } : {}),
    }

    return {
      animation: true,
      animationDuration: appConfig.charts.animationDuration,
      animationEasing: 'cubicOut',
      tooltip: {
        trigger: 'axis' as const,
        backgroundColor: isDark ? '#1e293b' : '#ffffff',
        borderColor: isDark ? '#334155' : '#e2e8f0',
        textStyle: { color: textColor, fontSize: 12 },
        axisPointer: { type: 'cross' as const, crossStyle: { color: textColor } },
      },
      legend: {
        data: ['CPU', 'Memory', 'Disk'],
        textStyle: { color: textColor, fontSize: 12 },
        top: 0,
        itemGap: 20,
      },
      grid: { left: '3%', right: '4%', bottom: '3%', top: 40, containLabel: true },
      xAxis: {
        type: 'category' as const,
        data: timestamps.value,
        axisLine: { lineStyle: { color: gridLineColor } },
        axisLabel: {
          color: textColor,
          fontSize: 10,
          interval: Math.max(0, Math.floor(timestamps.value.length / 8) - 1),
        },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value' as const,
        min: 0,
        max: 100,
        axisLine: { show: false },
        axisLabel: { color: textColor, fontSize: 10, formatter: '{value}%' },
        splitLine: { lineStyle: { color: gridLineColor } },
      },
      series: [
        { name: 'CPU', data: metricsStore.filteredMetrics.map(m => m.cpu), color: colors.value.cpu, ...commonSeriesConfig },
        { name: 'Memory', data: metricsStore.filteredMetrics.map(m => m.memory), color: colors.value.memory, ...commonSeriesConfig },
        { name: 'Disk', data: metricsStore.filteredMetrics.map(m => m.disk), color: colors.value.disk, ...commonSeriesConfig },
      ],
    }
  }

  function buildNetworkChartOption(): echarts.EChartsOption {
    const isDark = themeStore.theme === 'dark'
    const textColor = isDark ? '#94a3b8' : '#475569'
    const gridLineColor = isDark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(71, 85, 105, 0.08)'

    return {
      animation: true,
      animationDuration: appConfig.charts.animationDuration,
      animationEasing: 'cubicOut',
      tooltip: {
        trigger: 'axis' as const,
        backgroundColor: isDark ? '#1e293b' : '#ffffff',
        borderColor: isDark ? '#334155' : '#e2e8f0',
        textStyle: { color: textColor, fontSize: 12 },
      },
      legend: {
        data: ['Network (MB/s)', 'Response Time (ms)'],
        textStyle: { color: textColor, fontSize: 12 },
        top: 0,
      },
      grid: { left: '3%', right: '4%', bottom: '3%', top: 40, containLabel: true },
      xAxis: {
        type: 'category' as const,
        data: timestamps.value,
        axisLine: { lineStyle: { color: gridLineColor } },
        axisLabel: { color: textColor, fontSize: 10, interval: Math.max(0, Math.floor(timestamps.value.length / 8) - 1) },
        axisTick: { show: false },
      },
      yAxis: [
        { type: 'value' as const, name: 'MB/s', nameTextStyle: { color: textColor, fontSize: 10 }, axisLine: { show: false }, axisLabel: { color: textColor, fontSize: 10 }, splitLine: { lineStyle: { color: gridLineColor } } },
        { type: 'value' as const, name: 'ms', nameTextStyle: { color: textColor, fontSize: 10 }, axisLine: { show: false }, axisLabel: { color: textColor, fontSize: 10 }, splitLine: { show: false } },
      ],
      series: [
        { name: 'Network (MB/s)', type: 'line', smooth: true, symbol: 'none', data: metricsStore.filteredMetrics.map(m => m.network), color: colors.value.network, areaStyle: { opacity: 0.2 }, lineWidth: 2, yAxisIndex: 0 },
        { name: 'Response Time (ms)', type: 'line', smooth: true, symbol: 'none', data: metricsStore.filteredMetrics.map(m => m.responseTime), color: colors.value.responseTime, lineWidth: 2, yAxisIndex: 1 },
      ],
    }
  }

  function buildServiceBarChartOption(): echarts.EChartsOption {
    const isDark = themeStore.theme === 'dark'
    const textColor = isDark ? '#94a3b8' : '#475569'
    const gridLineColor = isDark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(71, 85, 105, 0.08)'
    const services = metricsStore.serviceMetrics

    return {
      animation: true,
      animationDuration: 500,
      tooltip: {
        trigger: 'axis' as const,
        backgroundColor: isDark ? '#1e293b' : '#ffffff',
        borderColor: isDark ? '#334155' : '#e2e8f0',
        textStyle: { color: textColor, fontSize: 12 },
      },
      legend: {
        data: ['Requests', 'Errors'],
        textStyle: { color: textColor, fontSize: 12 },
        top: 0,
      },
      grid: { left: '3%', right: '4%', bottom: '15%', top: 40, containLabel: true },
      xAxis: {
        type: 'category' as const,
        data: services.map(s => s.name),
        axisLine: { lineStyle: { color: gridLineColor } },
        axisLabel: { color: textColor, fontSize: 10, rotate: 30, interval: 0 },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value' as const,
        axisLine: { show: false },
        axisLabel: { color: textColor, fontSize: 10 },
        splitLine: { lineStyle: { color: gridLineColor } },
      },
      series: [
        { name: 'Requests', type: 'bar', data: services.map(s => s.requests), color: colors.value.requests, barMaxWidth: 30, itemStyle: { borderRadius: [4, 4, 0, 0] } },
        { name: 'Errors', type: 'bar', data: services.map(s => s.errors), color: colors.value.errors, barMaxWidth: 30, itemStyle: { borderRadius: [4, 4, 0, 0] } },
      ],
    }
  }

  function buildErrorRpsChartOption(): echarts.EChartsOption {
    const isDark = themeStore.theme === 'dark'
    const textColor = isDark ? '#94a3b8' : '#475569'
    const gridLineColor = isDark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(71, 85, 105, 0.08)'

    return {
      animation: true,
      animationDuration: appConfig.charts.animationDuration,
      animationEasing: 'cubicOut',
      tooltip: {
        trigger: 'axis' as const,
        backgroundColor: isDark ? '#1e293b' : '#ffffff',
        borderColor: isDark ? '#334155' : '#e2e8f0',
        textStyle: { color: textColor, fontSize: 12 },
      },
      legend: {
        data: ['Requests/s', 'Error Rate (%)'],
        textStyle: { color: textColor, fontSize: 12 },
        top: 0,
      },
      grid: { left: '3%', right: '4%', bottom: '3%', top: 40, containLabel: true },
      xAxis: {
        type: 'category' as const,
        data: timestamps.value,
        axisLine: { lineStyle: { color: gridLineColor } },
        axisLabel: { color: textColor, fontSize: 10, interval: Math.max(0, Math.floor(timestamps.value.length / 8) - 1) },
        axisTick: { show: false },
      },
      yAxis: [
        { type: 'value' as const, name: 'req/s', nameTextStyle: { color: textColor, fontSize: 10 }, axisLine: { show: false }, axisLabel: { color: textColor, fontSize: 10 }, splitLine: { lineStyle: { color: gridLineColor } } },
        { type: 'value' as const, name: '%', nameTextStyle: { color: textColor, fontSize: 10 }, axisLine: { show: false }, axisLabel: { color: textColor, fontSize: 10 }, splitLine: { show: false }, min: 0, max: 20 },
      ],
      series: [
        { name: 'Requests/s', type: 'bar', data: metricsStore.filteredMetrics.map(m => m.requestsPerSecond), color: colors.value.requests, barMaxWidth: 8, yAxisIndex: 0, itemStyle: { borderRadius: [2, 2, 0, 0] } },
        { name: 'Error Rate (%)', type: 'line', smooth: true, symbol: 'none', data: metricsStore.filteredMetrics.map(m => m.errorRate), color: colors.value.errors, lineWidth: 2, yAxisIndex: 1, areaStyle: { opacity: 0.1, color: colors.value.errors } },
      ],
    }
  }

  return {
    chartVersion,
    timestamps,
    colors,
    buildSystemChartOption,
    buildNetworkChartOption,
    buildServiceBarChartOption,
    buildErrorRpsChartOption,
  }
}
