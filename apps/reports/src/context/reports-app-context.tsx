import { createContext, ReactNode, useContext, useState } from 'react'

interface ReportsAppContextValue {
  appReady: boolean
  setAppReady: (ready: boolean) => void
}

const ReportsAppContext = createContext<ReportsAppContextValue>({
  appReady: false,
  setAppReady: () => {}
})

export const ReportsAppProvider = ({ children }: { children: ReactNode }) => {
  const [appReady, setAppReady] = useState(true)

  return (
    <ReportsAppContext.Provider value={{ appReady, setAppReady }}>{children}</ReportsAppContext.Provider>
  )
}

export const useReportsApp = () => useContext(ReportsAppContext)
