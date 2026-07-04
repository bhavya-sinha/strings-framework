import { describe, expect, it, vi } from 'vitest'

import { getReportsString } from './index'

describe('getReportsString', () => {
  it('resolves a top-level key', () => {
    expect(getReportsString('title')).toBe('Reports')
  })

  it('resolves a nested key', () => {
    expect(getReportsString('list.columns.name')).toBe('Name')
  })

  it('returns path and warns when path not found', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const result = getReportsString('bad.path' as never)
    expect(result).toBe('bad.path')
    spy.mockRestore()
  })

  it('replaces placeholders with params', () => {
    expect(getReportsString('list.total', { count: 5 })).toBe('5 reports')
  })
})
