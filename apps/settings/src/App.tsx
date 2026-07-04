import { AppConfigContext } from '@poc/framework'
import { BrowserRouter as Router, Link, Route, Switch } from 'react-router-dom'

import { AppLayout } from '@components/app-layout'
import { SettingsAppProvider } from '@context/settings-app-context'
import { PreferencesFeature } from '@features/preferences/preferences-feature'
import { getSettingsString } from './strings'

export const App = () => {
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
            title={getSettingsString('title')}
            nav={
              <>
                <Link className="text-sm text-primary hover:underline" to="/">
                  {getSettingsString('nav.home')}
                </Link>
                <Link className="text-sm text-primary hover:underline" to="/preferences">
                  {getSettingsString('nav.preferences')}
                </Link>
              </>
            }
          >
            <Switch>
              <Route exact path="/">
                <p className="text-gray-600">{getSettingsString('home.description')}</p>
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
