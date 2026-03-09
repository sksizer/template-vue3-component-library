import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Button from './Button.vue'

describe('Button', () => {
  it('renders the label text from props', () => {
    const wrapper = mount(Button, { props: { label: 'Click me' } })
    expect(wrapper.text()).toBe('Click me')
  })

  it('applies storybook-button--primary class when primary=true', () => {
    const wrapper = mount(Button, { props: { label: 'Primary', primary: true } })
    expect(wrapper.classes()).toContain('storybook-button--primary')
    expect(wrapper.classes()).not.toContain('storybook-button--secondary')
  })

  it('applies storybook-button--secondary class when primary is false/default', () => {
    const wrapper = mount(Button, { props: { label: 'Secondary' } })
    expect(wrapper.classes()).toContain('storybook-button--secondary')
    expect(wrapper.classes()).not.toContain('storybook-button--primary')
  })

  it('applies size class for small', () => {
    const wrapper = mount(Button, { props: { label: 'Small', size: 'small' } })
    expect(wrapper.classes()).toContain('storybook-button--small')
  })

  it('applies size class for large', () => {
    const wrapper = mount(Button, { props: { label: 'Large', size: 'large' } })
    expect(wrapper.classes()).toContain('storybook-button--large')
  })

  it('defaults to medium size when no size prop', () => {
    const wrapper = mount(Button, { props: { label: 'Default' } })
    expect(wrapper.classes()).toContain('storybook-button--medium')
  })

  it('emits click event when button is clicked', async () => {
    const wrapper = mount(Button, { props: { label: 'Clickable' } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()
    expect(wrapper.emitted('click')!.length).toBe(1)
  })

  it('applies backgroundColor as inline style when prop provided', () => {
    const wrapper = mount(Button, {
      props: { label: 'Styled', backgroundColor: '#ff0000' },
    })
    expect(wrapper.attributes('style')).toContain('background-color: #ff0000')
  })
})
