import { supabase } from './supabase'

supabase.auth.getSession().then(({ data }) => {
  console.log('Supabase connected ✅', data)
})

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
