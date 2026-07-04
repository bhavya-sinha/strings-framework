import { createContext, ReactNode, useContext, useState } from 'react'

interface SettingsAppContextValue {
  appReady: boolean
  setAppReady: (ready: boolean) => void
}

const SettingsAppContext = createContext<SettingsAppContextValue>({
  appReady: false,
  setAppReady: () => {}
})

export const SettingsAppProvider = ({ children }: { children: ReactNode }) => {
  const [appReady, setAppReady] = useState(true)

  return (
    <SettingsAppContext.Provider value={{ appReady, setAppReady }}>{children}</SettingsAppContext.Provider>
  )
}

export const useSettingsApp = () => useContext(SettingsAppContext)
