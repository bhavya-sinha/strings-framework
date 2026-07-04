import { registerNamespace, registerLazyNamespace } from '@poc/strings'

import commonEn from './generated/en/common.json'
import reportsEn from './generated/en/reports.json'

const lazyModules = import.meta.glob(['./generated/fr/*.json', './generated/es/*.json'], { import: 'default' })

registerNamespace('common', { en: commonEn as Record<string, unknown> })
registerNamespace('reports', { en: reportsEn as Record<string, unknown> })

registerLazyNamespace('common', async (language: string) => {
  if (language === 'en') return {}
  const loader = lazyModules[`./generated/${language}/common.json`]
  if (!loader) return {}
  return (await loader()) as Record<string, unknown>
})

registerLazyNamespace('reports', async (language: string) => {
  if (language === 'en') return {}
  const loader = lazyModules[`./generated/${language}/reports.json`]
  if (!loader) return {}
  return (await loader()) as Record<string, unknown>
})
