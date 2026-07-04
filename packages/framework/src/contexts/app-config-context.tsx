import { createContext } from 'react'

import { AppConfig, RouteDefinitions } from '../types'

export interface AppConfigContextProps {
  appName: string
  renderUrl: string
  config: AppConfig
  routes?: RouteDefinitions
}

export const AppConfigContext = createContext<AppConfigContextProps>({
  appName: '',
  renderUrl: '',
  config: {},
  routes: {}
})
