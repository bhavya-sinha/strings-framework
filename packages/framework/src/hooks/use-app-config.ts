import { useContext } from 'react'

import { AppConfigContext } from '../contexts/app-config-context'

export const useAppConfig = () => {
  return useContext(AppConfigContext)
}
