import { AppConfigContext } from '@poc/framework'
import { useStrings } from '@poc/strings'
import { BrowserRouter as Router, Link, Route, Switch } from 'react-router-dom'

import { AppLayout } from '@components/app-layout'
import { ReportsAppProvider } from '@context/reports-app-context'
import { ReportsListFeature } from '@features/reports-list/reports-list-feature'

export const App = () => {
  const { getString } = useStrings()

  return (
    <AppConfigContext.Provider
      value={{
        appName: 'reports',
        renderUrl: '/',
        config: { theme: 'light', locale: 'en' },
        routes: { home: '/', list: '/list' }
      }}
    >
      <ReportsAppProvider>
        <Router>
          <AppLayout
            title={getString('reports.title')}
            nav={
              <>
                <Link className="text-sm text-primary hover:underline" to="/">
                  {getString('common.nav.home')}
                </Link>
                <Link className="text-sm text-primary hover:underline" to="/list">
                  {getString('reports.nav.list')}
                </Link>
              </>
            }
          >
            <Switch>
              <Route exact path="/">
                <p className="text-gray-600">{getString('reports.home.description')}</p>
              </Route>
              <Route path="/list">
                <ReportsListFeature />
              </Route>
            </Switch>
          </AppLayout>
        </Router>
      </ReportsAppProvider>
    </AppConfigContext.Provider>
  )
}
