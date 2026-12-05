import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/boogaloo'
import '@fontsource/capriola'
import '@fontsource/spline-sans-mono/500.css'
import '@fontsource/spline-sans-mono/600.css'
import '@fontsource/spline-sans-mono/700.css'
import { App } from './components/app.jsx'

createRoot(document.getElementById('app')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
