import { useState } from 'react'

import { useAppConfig } from '@poc/framework'
import { i18n, useStrings } from '@poc/strings'
import { Button, Card } from '@poc/ui-kit'

export const PreferencesFeature = () => {
  const { config } = useAppConfig()
  const { getString } = useStrings()
  const [theme, setTheme] = useState(config.theme ?? 'light')
  const [locale, setLocale] = useState(i18n.language ?? config.locale ?? 'en')

  const handleLocaleChange = (nextLocale: string) => {
    setLocale(nextLocale)
    void i18n.changeLanguage(nextLocale)
  }

  return (
    <Card title={getString('settings.preferences.title')}>
      <div className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">{getString('settings.preferences.theme')}</span>
          <select
            className="w-full rounded-md border border-border px-3 py-2 text-sm"
            value={theme}
            onChange={event => setTheme(event.target.value as 'light' | 'dark')}
          >
            <option value="light">{getString('settings.preferences.themeLight')}</option>
            <option value="dark">{getString('settings.preferences.themeDark')}</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">{getString('settings.preferences.locale')}</span>
          <select
            className="w-full rounded-md border border-border px-3 py-2 text-sm"
            value={locale}
            onChange={event => handleLocaleChange(event.target.value)}
          >
            <option value="en">English</option>
            <option value="es">Español</option>
            <option value="fr">Français</option>
          </select>
        </label>
        <Button variant="secondary">{getString('common.buttons.save')}</Button>
        <p className="text-sm text-gray-500">
          {getString('settings.preferences.current', { theme, locale })}
        </p>
      </div>
    </Card>
  )
}
