import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/geist-mono/latin-400.css'
import '@fontsource/geist-mono/latin-500.css'
import '@fontsource-variable/plus-jakarta-sans/wght.css'
import './index.css'
import './workspace.css'
import './dashboard.css'
import './theme.css'
import App from './App.tsx'
import { startSync } from './sync'
import { registerPwa } from './pwa'

startSync()
registerPwa()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
