import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// The Burmese font is served from our own site, not from Google Fonts,
// because we have no evidence that Google Fonts loads reliably in Myanmar.
import '@fontsource/noto-sans-myanmar/myanmar-400.css'
import '@fontsource/noto-sans-myanmar/myanmar-700.css'
import './index.css'
import App from './App.jsx'
import LangProvider from './lib/LangProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LangProvider>
      <App />
    </LangProvider>
  </StrictMode>,
)
