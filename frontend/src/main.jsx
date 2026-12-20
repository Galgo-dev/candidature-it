import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Thème choisi avec le bouton de l'en-tête ; sans choix, le CSS suit le système.
document.documentElement.style.colorScheme = localStorage.getItem('theme') ?? ''

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
