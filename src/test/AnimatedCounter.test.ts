import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import AnimatedCounter from '@/components/ui/AnimatedCounter.vue'

describe('AnimatedCounter', () => {
  it('renders initial value', () => {
    const wrapper = mount(AnimatedCounter, {
      props: { value: 42, decimals: 1, suffix: '%' },
    })
    expect(wrapper.text()).toContain('%')
  })

  it('renders prefix when provided', () => {
    const wrapper = mount(AnimatedCounter, {
      props: { value: 100, prefix: '$', decimals: 0 },
    })
    expect(wrapper.text()).toContain('$')
  })

  it('has tabular-nums class for monospaced numbers', () => {
    const wrapper = mount(AnimatedCounter, {
      props: { value: 50, decimals: 0 },
    })
    expect(wrapper.find('.tabular-nums').exists()).toBe(true)
  })
})
