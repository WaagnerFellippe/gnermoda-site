import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist/wght.css'
import '@fontsource-variable/geist/wght-italic.css'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/inter/wght-italic.css'
import './styles/global.css'
import App from './App'
import { startFitText } from './lib/fitText'
import { startSiteData } from './lib/siteData'
import { startReveal } from './lib/reveal'

// o navegador não devolve a posição antiga ao recarregar: o site sempre abre no topo
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.scrollTo(0, 0)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

startSiteData()
startFitText()
startReveal()
