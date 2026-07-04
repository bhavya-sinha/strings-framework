import { AppConfigContext } from '@poc/framework'
import { BrowserRouter as Router, Link, Route, Switch } from 'react-router-dom'

import { AppLayout } from '@components/app-layout'
import { DashboardAppProvider } from '@context/dashboard-app-context'
import { TodoFeature } from '@features/todo/todo-feature'
import { getDashboardString } from './strings'

export const App = () => {
  return (
    <AppConfigContext.Provider
      value={{
        appName: 'dashboard',
        renderUrl: '/',
        config: { theme: 'light', locale: 'en' },
        routes: { home: '/', todos: '/todos' }
      }}
    >
      <DashboardAppProvider>
        <Router>
          <AppLayout
            title={getDashboardString('title')}
            nav={
              <>
                <Link className="text-sm text-primary hover:underline" to="/">
                  {getDashboardString('nav.home')}
                </Link>
                <Link className="text-sm text-primary hover:underline" to="/todos">
                  {getDashboardString('nav.todos')}
                </Link>
              </>
            }
          >
            <Switch>
              <Route exact path="/">
                <p className="text-gray-600">{getDashboardString('home.description')}</p>
              </Route>
              <Route path="/todos">
                <TodoFeature />
              </Route>
            </Switch>
          </AppLayout>
        </Router>
      </DashboardAppProvider>
    </AppConfigContext.Provider>
  )
}
