import { ReactElement, ReactNode } from 'react'
import { render } from 'react-dom'
import { I18nextProvider } from 'react-i18next'

import { i18n } from './i18n'
import { registerNamespace } from './register-namespace'
import { StringsProvider } from './strings-provider'

export interface RenderWithStringsOptions {
  ns?: string
  resources?: Record<string, Record<string, unknown>>
  language?: string
}

export const renderWithStrings = (
  ui: ReactElement,
  options: RenderWithStringsOptions = {}
): ReturnType<typeof render> => {
  const { ns = 'common', resources = {}, language = 'en' } = options

  for (const [namespace, bundle] of Object.entries(resources)) {
    registerNamespace(namespace, { [language]: bundle })
  }

  if (Object.keys(resources).length === 0 && ns) {
    registerNamespace(ns, { [language]: {} })
  }

  void i18n.changeLanguage(language)

  const Wrapper = ({ children }: { children: ReactNode }) => (
    <I18nextProvider i18n={i18n}>
      <StringsProvider>{children}</StringsProvider>
    </I18nextProvider>
  )

  const container = document.createElement('div')
  return render(<Wrapper>{ui}</Wrapper>, container)
}
