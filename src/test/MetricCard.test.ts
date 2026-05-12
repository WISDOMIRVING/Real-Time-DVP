import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { Cpu } from 'lucide-vue-next'
import MetricCard from '@/components/metrics/MetricCard.vue'

describe('MetricCard', () => {
  it('renders title and value', () => {
    const wrapper = mount(MetricCard, {
      props: {
        title: 'CPU Usage',
        value: 45.5,
        suffix: '%',
        icon: Cpu,
        color: 'indigo',
      },
    })
    expect(wrapper.text()).toContain('CPU Usage')
    expect(wrapper.text()).toContain('%')
  })

  it('renders trend indicator when provided', () => {
    const wrapper = mount(MetricCard, {
      props: {
        title: 'CPU Usage',
        value: 45.5,
        suffix: '%',
        icon: Cpu,
        color: 'indigo',
        trend: 'up',
        trendValue: '+12%',
      },
    })
    expect(wrapper.text()).toContain('+12%')
    expect(wrapper.find('span.text-emerald-400').exists()).toBe(true)
  })

  it('renders subtitle when provided with trendValue', () => {
    const wrapper = mount(MetricCard, {
      props: {
        title: 'CPU Usage',
        value: 45.5,
        suffix: '%',
        icon: Cpu,
        color: 'indigo',
        subtitle: 'avg across nodes',
        trendValue: '+5%',
      },
    })
    expect(wrapper.text()).toContain('avg across nodes')
    expect(wrapper.text()).toContain('+5%')
  })

  it('formats value with suffix', () => {
    const wrapper = mount(MetricCard, {
      props: {
        title: 'Latency',
        value: 120,
        suffix: 'ms',
        icon: Cpu,
        color: 'amber',
      },
    })
    expect(wrapper.text()).toContain('ms')
  })
})
