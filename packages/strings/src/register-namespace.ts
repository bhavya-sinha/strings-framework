import { i18n, registerLazyResourceLoader } from './i18n'

export type ResourcesByLanguage = Record<string, Record<string, unknown>>

export const registerNamespace = (namespace: string, resourcesByLanguage: ResourcesByLanguage): void => {
  for (const [language, resources] of Object.entries(resourcesByLanguage)) {
    if (!resources || Object.keys(resources).length === 0) continue
    i18n.addResourceBundle(language, namespace, resources, true, true)
  }
}

export const registerLazyNamespace = (
  namespace: string,
  loader: (language: string) => Promise<Record<string, unknown>>
): void => {
  registerLazyResourceLoader(async (language: string, ns: string) => {
    if (ns !== namespace) return {}
    return loader(language)
  })
}
