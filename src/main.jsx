import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { getPageLanguage, getSavedLanguage, LANG_PATHS } from './utils/localeDetector'

// A visitor who explicitly picked English earlier and opens "/" goes to "/en/".
// Only an explicit saved choice triggers this: never browser language or location,
// so crawlers always get the page of the URL they requested. "/en/" never redirects.
const savedLang = getSavedLanguage()
if (getPageLanguage() === 'ru' && savedLang === 'en') {
  window.location.replace(LANG_PATHS.en + window.location.hash)
} else {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
