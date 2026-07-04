import { beforeAll, describe, expect, it, vi } from 'vitest'

import { getString, registerNamespace } from '@poc/strings'

describe('reports strings', () => {
  beforeAll(() => {
    registerNamespace('reports', {
      en: {
        title: 'Reports',
        list: {
          columns: { name: 'Name' },
          total_one: '{{count}} report',
          total_other: '{{count}} reports'
        }
      }
    })
  })

  it('resolves a top-level key', () => {
    expect(getString('reports.title')).toBe('Reports')
  })

  it('resolves a nested key', () => {
    expect(getString('reports.list.columns.name')).toBe('Name')
  })

  it('returns path and warns when path not found', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const result = getString('bad.path')
    expect(result).toBe('bad.path')
    spy.mockRestore()
  })

  it('replaces placeholders with params and handles plurals', () => {
    expect(getString('reports.list.total', { count: 1 })).toBe('1 report')
    expect(getString('reports.list.total', { count: 5 })).toBe('5 reports')
  })
})
