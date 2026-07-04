import { StrictMode } from 'react'
import { render } from 'react-dom'

import { StringsProvider } from '@poc/strings'

import { App } from './App'
import './strings/app-i18n'
import './tailwind.css'

render(
  <StrictMode>
    <StringsProvider>
      <App />
    </StringsProvider>
  </StrictMode>,
  document.getElementById('root')
)
