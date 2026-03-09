import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Page from './Page.vue'

describe('Page', () => {
  it('renders the page content with storybook-page class', () => {
    const wrapper = mount(Page)
    expect(wrapper.find('section.storybook-page').exists()).toBe(true)
  })

  it('contains the "Pages in Storybook" heading', () => {
    const wrapper = mount(Page)
    expect(wrapper.find('h2').text()).toBe('Pages in Storybook')
  })

  it('initially shows Log in and Sign up (no user logged in)', () => {
    const wrapper = mount(Page)
    expect(wrapper.text()).toContain('Log in')
    expect(wrapper.text()).toContain('Sign up')
    expect(wrapper.text()).not.toContain('Welcome')
  })

  it('clicking login on header sets user and shows welcome message', async () => {
    const wrapper = mount(Page)
    const loginBtn = wrapper.findAll('button').find((b) => b.text() === 'Log in')!
    await loginBtn.trigger('click')
    expect(wrapper.text()).toContain('Welcome, Jane Doe!')
    expect(wrapper.text()).toContain('Log out')
  })

  it('clicking logout after login returns to logged-out state', async () => {
    const wrapper = mount(Page)
    // Login first
    const loginBtn = wrapper.findAll('button').find((b) => b.text() === 'Log in')!
    await loginBtn.trigger('click')
    expect(wrapper.text()).toContain('Welcome, Jane Doe!')

    // Now logout
    const logoutBtn = wrapper.findAll('button').find((b) => b.text() === 'Log out')!
    await logoutBtn.trigger('click')
    expect(wrapper.text()).toContain('Log in')
    expect(wrapper.text()).not.toContain('Welcome')
  })
})
