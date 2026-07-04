import { AppConfigContext } from '@poc/framework'
import { useStrings } from '@poc/strings'
import { BrowserRouter as Router, Link, Route, Switch } from 'react-router-dom'

import { AppLayout } from '@components/app-layout'
import { SettingsAppProvider } from '@context/settings-app-context'
import { PreferencesFeature } from '@features/preferences/preferences-feature'

export const App = () => {
  const { getString } = useStrings()

  return (
    <AppConfigContext.Provider
      value={{
        appName: 'settings',
        renderUrl: '/',
        config: { theme: 'light', locale: 'en' },
        routes: { home: '/', preferences: '/preferences' }
      }}
    >
      <SettingsAppProvider>
        <Router>
          <AppLayout
            title={getString('settings.title')}
            nav={
              <>
                <Link className="text-sm text-primary hover:underline" to="/">
                  {getString('common.nav.home')}
                </Link>
                <Link className="text-sm text-primary hover:underline" to="/preferences">
                  {getString('settings.nav.preferences')}
                </Link>
              </>
            }
          >
            <Switch>
              <Route exact path="/">
                <p className="text-gray-600">{getString('settings.home.description')}</p>
              </Route>
              <Route path="/preferences">
                <PreferencesFeature />
              </Route>
            </Switch>
          </AppLayout>
        </Router>
      </SettingsAppProvider>
    </AppConfigContext.Provider>
  )
}
