import { ReactNode, useEffect } from 'react'
import { I18nextProvider } from 'react-i18next'

import { i18n } from './i18n'

export interface StringsProviderProps {
  children: ReactNode
}

export const StringsProvider = ({ children }: StringsProviderProps) => {
  useEffect(() => {
    const handleLanguageChanged = () => {
      // Re-render consumers when language changes.
    }

    i18n.on('languageChanged', handleLanguageChanged)

    const hot = (import.meta as ImportMeta & { hot?: { accept: (cb: () => void) => void } }).hot
    if (hot) {
      hot.accept(() => {
        void i18n.reloadResources()
      })
    }

    return () => {
      i18n.off('languageChanged', handleLanguageChanged)
    }
  }, [])

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}

export { i18n }
