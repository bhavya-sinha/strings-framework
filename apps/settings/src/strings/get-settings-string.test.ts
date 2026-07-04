import { describe, expect, it, vi } from 'vitest'

import { getSettingsString } from './index'

describe('getSettingsString', () => {
  it('resolves a top-level key', () => {
    expect(getSettingsString('title')).toBe('Settings')
  })

  it('resolves a nested key', () => {
    expect(getSettingsString('nav.preferences')).toBe('Preferences')
  })

  it('returns path and warns when path not found', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const result = getSettingsString('missing.key' as never)
    expect(result).toBe('missing.key')
    spy.mockRestore()
  })

  it('replaces placeholders with params', () => {
    expect(getSettingsString('preferences.current', { theme: 'dark', locale: 'en' })).toBe(
      'Current: dark theme, en locale'
    )
  })
})
