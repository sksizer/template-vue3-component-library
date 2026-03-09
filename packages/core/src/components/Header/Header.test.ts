import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Header from './Header.vue'

describe('Header', () => {
  it('shows welcome message with user name when user prop is provided', () => {
    const wrapper = mount(Header, { props: { user: { name: 'Jane' } } })
    expect(wrapper.text()).toContain('Welcome, Jane!')
  })

  it('shows Log in and Sign up buttons when user is null', () => {
    const wrapper = mount(Header, { props: { user: null } })
    expect(wrapper.text()).toContain('Log in')
    expect(wrapper.text()).toContain('Sign up')
    expect(wrapper.text()).not.toContain('Log out')
  })

  it('shows Log out button when user is provided', () => {
    const wrapper = mount(Header, { props: { user: { name: 'Jane' } } })
    expect(wrapper.text()).toContain('Log out')
    expect(wrapper.text()).not.toContain('Log in')
    expect(wrapper.text()).not.toContain('Sign up')
  })

  it('emits login when Log in button is clicked', async () => {
    const wrapper = mount(Header, { props: { user: null } })
    const buttons = wrapper.findAll('button')
    const loginBtn = buttons.find((b) => b.text() === 'Log in')!
    await loginBtn.trigger('click')
    expect(wrapper.emitted('login')).toBeTruthy()
  })

  it('emits logout when Log out button is clicked', async () => {
    const wrapper = mount(Header, { props: { user: { name: 'Jane' } } })
    const logoutBtn = wrapper.findAll('button').find((b) => b.text() === 'Log out')!
    await logoutBtn.trigger('click')
    expect(wrapper.emitted('logout')).toBeTruthy()
  })

  it('emits createAccount when Sign up button is clicked', async () => {
    const wrapper = mount(Header, { props: { user: null } })
    const signupBtn = wrapper.findAll('button').find((b) => b.text() === 'Sign up')!
    await signupBtn.trigger('click')
    expect(wrapper.emitted('createAccount')).toBeTruthy()
  })
})
