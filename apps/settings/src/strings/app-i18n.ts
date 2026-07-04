import { registerNamespace, registerLazyNamespace } from '@poc/strings'

import commonEn from './generated/en/common.json'
import settingsEn from './generated/en/settings.json'

const lazyModules = import.meta.glob(['./generated/fr/*.json', './generated/es/*.json'], { import: 'default' })

registerNamespace('common', { en: commonEn as Record<string, unknown> })
registerNamespace('settings', { en: settingsEn as Record<string, unknown> })

registerLazyNamespace('common', async (language: string) => {
  if (language === 'en') return {}
  const loader = lazyModules[`./generated/${language}/common.json`]
  if (!loader) return {}
  return (await loader()) as Record<string, unknown>
})

registerLazyNamespace('settings', async (language: string) => {
  if (language === 'en') return {}
  const loader = lazyModules[`./generated/${language}/settings.json`]
  if (!loader) return {}
  return (await loader()) as Record<string, unknown>
})
