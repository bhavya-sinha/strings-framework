import { describe, expect, it, vi } from 'vitest'

import { getDashboardString } from './index'

describe('getDashboardString', () => {
  it('resolves a top-level key', () => {
    expect(getDashboardString('title')).toBe('Dashboard')
  })

  it('resolves a nested key', () => {
    expect(getDashboardString('nav.home')).toBe('Home')
  })

  it('returns path and warns when path not found', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const result = getDashboardString('nonexistent.path' as never)
    expect(result).toBe('nonexistent.path')
    expect(spy).toHaveBeenCalledWith('String path not found: nonexistent.path')
    spy.mockRestore()
  })

  it('replaces placeholders with params', () => {
    expect(getDashboardString('todos.count', { count: 3 })).toBe('3 items')
  })
})
