import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/index.css'
import '@/locales'
import App from '@/app/App'

console.info(
  '%c🀄 Mahjong Cheki  ·  halcyon_zi',
  'color: #be895c; font-style: italic',
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
