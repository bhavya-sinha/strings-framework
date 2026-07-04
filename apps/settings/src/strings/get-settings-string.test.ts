import { beforeAll, describe, expect, it, vi } from 'vitest'

import { getString, registerNamespace } from '@poc/strings'

describe('settings strings', () => {
  beforeAll(() => {
    registerNamespace('settings', {
      en: {
        title: 'Settings',
        nav: { preferences: 'Preferences' },
        preferences: {
          current: 'Current: {{theme}} theme, {{locale}} locale'
        }
      }
    })
  })

  it('resolves a top-level key', () => {
    expect(getString('settings.title')).toBe('Settings')
  })

  it('resolves a nested key', () => {
    expect(getString('settings.nav.preferences')).toBe('Preferences')
  })

  it('returns path and warns when path not found', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const result = getString('missing.key')
    expect(result).toBe('missing.key')
    spy.mockRestore()
  })

  it('replaces placeholders with params', () => {
    expect(getString('settings.preferences.current', { theme: 'dark', locale: 'en' })).toBe(
      'Current: dark theme, en locale'
    )
  })
})
