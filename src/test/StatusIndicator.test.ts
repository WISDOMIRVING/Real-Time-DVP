import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import StatusIndicator from '@/components/ui/StatusIndicator.vue'

describe('StatusIndicator', () => {
  it('shows "Connected" for connected status', () => {
    const wrapper = mount(StatusIndicator, {
      props: { status: 'connected' },
    })
    expect(wrapper.text()).toContain('Connected')
  })

  it('shows "Disconnected" for disconnected status', () => {
    const wrapper = mount(StatusIndicator, {
      props: { status: 'disconnected' },
    })
    expect(wrapper.text()).toContain('Disconnected')
  })

  it('shows "Reconnecting" for reconnecting status', () => {
    const wrapper = mount(StatusIndicator, {
      props: { status: 'reconnecting' },
    })
    expect(wrapper.text()).toContain('Reconnecting')
  })

  it('shows "Error" for error status', () => {
    const wrapper = mount(StatusIndicator, {
      props: { status: 'error' },
    })
    expect(wrapper.text()).toContain('Error')
  })

  it('shows "Connecting" for connecting status', () => {
    const wrapper = mount(StatusIndicator, {
      props: { status: 'connecting' },
    })
    expect(wrapper.text()).toContain('Connecting')
  })

  it('does not show ping animation for disconnected', () => {
    const wrapper = mount(StatusIndicator, {
      props: { status: 'disconnected' },
    })
    expect(wrapper.find('.animate-ping').exists()).toBe(false)
  })

  it('shows ping animation for connected', () => {
    const wrapper = mount(StatusIndicator, {
      props: { status: 'connected' },
    })
    expect(wrapper.find('.animate-ping').exists()).toBe(true)
  })
})
