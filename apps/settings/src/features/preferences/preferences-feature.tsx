import { useState } from 'react'

import { useAppConfig } from '@poc/framework'
import { Button, Card } from '@poc/ui-kit'

import { getSettingsString } from '../../strings'

export const PreferencesFeature = () => {
  const { config } = useAppConfig()
  const [theme, setTheme] = useState(config.theme ?? 'light')
  const [locale, setLocale] = useState(config.locale ?? 'en')

  return (
    <Card title={getSettingsString('preferences.title')}>
      <div className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium">{getSettingsString('preferences.theme')}</span>
          <select
            className="w-full rounded-md border border-border px-3 py-2 text-sm"
            value={theme}
            onChange={event => setTheme(event.target.value as 'light' | 'dark')}
          >
            <option value="light">{getSettingsString('preferences.themeLight')}</option>
            <option value="dark">{getSettingsString('preferences.themeDark')}</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">{getSettingsString('preferences.locale')}</span>
          <select
            className="w-full rounded-md border border-border px-3 py-2 text-sm"
            value={locale}
            onChange={event => setLocale(event.target.value)}
          >
            <option value="en">English</option>
            <option value="es">Español</option>
            <option value="fr">Français</option>
          </select>
        </label>
        <Button variant="secondary">{getSettingsString('preferences.save')}</Button>
        <p className="text-sm text-gray-500">
          {getSettingsString('preferences.current', { theme, locale })}
        </p>
      </div>
    </Card>
  )
}
