import { describe, expect, it, vi } from 'vitest'

import { registerNamespace } from './register-namespace'
import { getString } from './use-strings'
import { escapeHtml } from './utils'

describe('getString', () => {
  it('resolves namespaced keys with interpolation', () => {
    registerNamespace('test', {
      en: {
        greeting: 'Hello {{name}}'
      }
    })

    expect(getString('test.greeting', { name: 'World' })).toBe('Hello World')
  })

  it('resolves plural keys', () => {
    registerNamespace('testplural', {
      en: {
        items: {
          count_one: '{{count}} item',
          count_other: '{{count}} items'
        }
      }
    })

    expect(getString('testplural.items.count', { count: 1 })).toBe('1 item')
    expect(getString('testplural.items.count', { count: 3 })).toBe('3 items')
  })

  it('warns once and returns key when missing', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(getString('missing.key.path')).toBe('missing.key.path')
    expect(getString('missing.key.path')).toBe('missing.key.path')
    expect(spy).toHaveBeenCalledTimes(1)
    spy.mockRestore()
  })
})

describe('escapeHtml', () => {
  it('escapes html characters', () => {
    expect(escapeHtml('<script>"x"</script>')).toBe('&lt;script&gt;&quot;x&quot;&lt;/script&gt;')
  })
})
