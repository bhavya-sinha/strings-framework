import { createContext, ReactNode, useContext, useState } from 'react'

interface DashboardAppContextValue {
  appReady: boolean
  setAppReady: (ready: boolean) => void
}

const DashboardAppContext = createContext<DashboardAppContextValue>({
  appReady: false,
  setAppReady: () => {}
})

export const DashboardAppProvider = ({ children }: { children: ReactNode }) => {
  const [appReady, setAppReady] = useState(true)

  return (
    <DashboardAppContext.Provider value={{ appReady, setAppReady }}>{children}</DashboardAppContext.Provider>
  )
}

export const useDashboardApp = () => useContext(DashboardAppContext)
