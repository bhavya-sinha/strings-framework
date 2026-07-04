import { beforeAll, describe, expect, it, vi } from 'vitest'

import { getString, registerNamespace } from '@poc/strings'

describe('dashboard strings', () => {
  beforeAll(() => {
    registerNamespace('dashboard', {
      en: {
        title: 'Dashboard',
        nav: { todos: 'Todos' },
        todos: {
          count_one: '{{count}} item',
          count_other: '{{count}} items'
        }
      }
    })
    registerNamespace('common', {
      en: {
        nav: { home: 'Home' },
        buttons: { add: 'Add' }
      }
    })
  })

  it('resolves a top-level key', () => {
    expect(getString('dashboard.title')).toBe('Dashboard')
  })

  it('resolves a nested key', () => {
    expect(getString('common.nav.home')).toBe('Home')
  })

  it('returns path and warns when path not found', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const result = getString('nonexistent.path')
    expect(result).toBe('nonexistent.path')
    expect(spy).toHaveBeenCalledWith('String key not found: nonexistent.path')
    spy.mockRestore()
  })

  it('replaces placeholders with params and handles plurals', () => {
    expect(getString('dashboard.todos.count', { count: 1 })).toBe('1 item')
    expect(getString('dashboard.todos.count', { count: 3 })).toBe('3 items')
  })
})
