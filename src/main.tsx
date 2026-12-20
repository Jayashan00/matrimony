import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

// Fonts are bundled with the site (no outside font service needed)
import '@fontsource-variable/jost'
import '@fontsource-variable/cormorant-garamond'
import '@fontsource/great-vibes'
import '@fontsource-variable/noto-sans-sinhala'
import '@fontsource-variable/noto-sans-tamil'
import '@fontsource-variable/noto-serif-tamil/wght.css'
import '@fontsource/abhaya-libre/700.css'
import '@fontsource/abhaya-libre/800.css'

import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Filters live in the page address. Updating it straight away keeps tick boxes and sliders in step with the click. */}
    <BrowserRouter useTransitions={false}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
