import { registerNamespace, registerLazyNamespace } from '@poc/strings'

import commonEn from '@poc/strings-common/strings/en/common.yaml'
import dashboardEn from './en/dashboard.yaml'

// Lazy (non-English) namespaces load on demand via dynamic import of YAML,
// which the yaml-loader turns into JSON modules (separate chunks per language).
const LAZY_LANGUAGES = ['fr', 'es']

const loadLazyNamespace = async (language: string, namespace: string): Promise<Record<string, unknown>> => {
  if (!LAZY_LANGUAGES.includes(language)) return {}
  try {
    switch (namespace) {
    case 'common': {
      const mod = await import(
        /* webpackChunkName: "strings-common-[request]" */
        `@poc/strings-common/strings/${language}/common.yaml`
      )
      return ((mod as { default?: Record<string, unknown> }).default ?? mod) as Record<string, unknown>
    }
    case 'dashboard': {
      const mod = await import(
        /* webpackChunkName: "strings-dashboard-[request]" */
        `./${language}/dashboard.yaml`
      )
      return ((mod as { default?: Record<string, unknown> }).default ?? mod) as Record<string, unknown>
    }
      default:
        return {}
    }
  } catch {
    return {}
  }
}

registerNamespace('common', { en: commonEn as Record<string, unknown> })
registerNamespace('dashboard', { en: dashboardEn as Record<string, unknown> })

registerLazyNamespace('common', async (language: string) => {
  if (language === 'en') return {}
  return loadLazyNamespace(language, 'common')
})

registerLazyNamespace('dashboard', async (language: string) => {
  if (language === 'en') return {}
  return loadLazyNamespace(language, 'dashboard')
})
