import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseChart from '@/components/charts/BaseChart.vue'
import { setActivePinia, createPinia } from 'pinia'

describe('BaseChart', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('renders chart container with default height', () => {
    const wrapper = mount(BaseChart, {
      props: {
        options: {},
        loading: false,
      },
    })
    const chartEl = wrapper.find('.w-full.overflow-hidden')
    expect(chartEl.exists()).toBe(true)
  })

  it('renders loading overlay when loading is true', () => {
    const wrapper = mount(BaseChart, {
      props: {
        options: {},
        loading: true,
      },
    })
    expect(wrapper.text()).toContain('Streaming Data')
  })

  it('does not show loading overlay when loading is false', () => {
    const wrapper = mount(BaseChart, {
      props: {
        options: {},
        loading: false,
      },
    })
    expect(wrapper.text()).not.toContain('Streaming Data')
  })

  it('accepts custom height', () => {
    const wrapper = mount(BaseChart, {
      props: {
        options: {},
        height: '500px',
        loading: false,
      },
    })
    const html = wrapper.html()
    expect(html).toContain('500px')
  })
})
