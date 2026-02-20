import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css' // <-- This is the critical line
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)