import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import resourcesToBackend from 'i18next-resources-to-backend'
import { initReactI18next } from 'react-i18next'

type LazyResourceLoader = (language: string, namespace: string) => Promise<Record<string, unknown>>

const lazyLoaders: LazyResourceLoader[] = []

export const registerLazyResourceLoader = (loader: LazyResourceLoader): void => {
  lazyLoaders.push(loader)
}

const formatValue = (value: unknown, format?: string, lng?: string): string => {
  if (value == null) return ''
  const locale = lng ?? i18n.language ?? 'en'

  switch (format) {
    case 'number':
      return new Intl.NumberFormat(locale).format(Number(value))
    case 'date':
      return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(new Date(String(value)))
    case 'datetime':
      return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(
        new Date(String(value))
      )
    default:
      return String(value)
  }
}

const isDev =
  typeof import.meta !== 'undefined' && Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV)

void i18n
  .use(LanguageDetector)
  .use(
    resourcesToBackend(async (language: string, namespace: string) => {
      for (const loader of lazyLoaders) {
        const resources = await loader(language, namespace)
        if (resources && Object.keys(resources).length > 0) {
          return resources
        }
      }
      return {}
    })
  )
  .use(initReactI18next)
  .init({
    fallbackLng: ['en'],
    interpolation: {
      escapeValue: false,
      format: formatValue
    },
    partialBundledLanguages: true,
    returnNull: false,
    saveMissing: Boolean(isDev),
    react: {
      useSuspense: false,
      bindI18n: 'languageChanged',
      bindI18nStore: 'added'
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng'
    },
    load: 'currentOnly'
  })

export { i18n }
